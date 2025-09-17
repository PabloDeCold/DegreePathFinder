import { randomUUID } from 'crypto';
import { FerpaAuditService } from './audit';

// Configuration types
export interface AIServiceConfig {
  name: string;
  timeout: number;
  maxRetries: number;
  retryDelayMs: number;
  circuitBreakerThreshold: number;
  circuitBreakerResetTimeMs: number;
  enableFallbacks: boolean;
}

export interface RetryConfig {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
  retryOnErrorCodes?: string[];
}

export interface CircuitBreakerState {
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  failures: number;
  lastFailureTime: number;
  consecutiveFailures: number;
  successCount: number;
}

export interface ServiceHealthMetrics {
  serviceName: string;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  lastError?: string;
  lastErrorTime?: number;
  uptime: number;
  circuitBreakerState: CircuitBreakerState['state'];
}

export interface AIServiceCall<T> {
  operation: () => Promise<T>;
  fallback?: () => Promise<T> | T;
  context?: {
    tenantId: string;
    userId: string;
    studentId?: string;
    operation: string;
  };
}

export interface AIServiceResult<T> {
  success: boolean;
  data?: T;
  error?: Error;
  usedFallback: boolean;
  responseTime: number;
  retryCount: number;
  requestId: string;
}

// Default configurations for AI services
export const AI_SERVICE_CONFIGS: Record<string, AIServiceConfig> = {
  perplexity: {
    name: 'Perplexity',
    timeout: 45000, // 45 seconds
    maxRetries: 3,
    retryDelayMs: 1000,
    circuitBreakerThreshold: 5, // Open circuit after 5 consecutive failures
    circuitBreakerResetTimeMs: 60000, // Try to reset after 1 minute
    enableFallbacks: true,
  },
  gemini: {
    name: 'Gemini',
    timeout: 60000, // 60 seconds for document processing
    maxRetries: 2,
    retryDelayMs: 2000,
    circuitBreakerThreshold: 3,
    circuitBreakerResetTimeMs: 120000, // Try to reset after 2 minutes
    enableFallbacks: true,
  },
};

// Service health monitoring
class ServiceHealthMonitor {
  private static instance: ServiceHealthMonitor;
  private metrics: Map<string, ServiceHealthMetrics> = new Map();
  private circuitBreakers: Map<string, CircuitBreakerState> = new Map();

  public static getInstance(): ServiceHealthMonitor {
    if (!ServiceHealthMonitor.instance) {
      ServiceHealthMonitor.instance = new ServiceHealthMonitor();
    }
    return ServiceHealthMonitor.instance;
  }

  public initializeService(serviceName: string): void {
    if (!this.metrics.has(serviceName)) {
      this.metrics.set(serviceName, {
        serviceName,
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        averageResponseTime: 0,
        uptime: Date.now(),
        circuitBreakerState: 'CLOSED',
      });
    }

    if (!this.circuitBreakers.has(serviceName)) {
      this.circuitBreakers.set(serviceName, {
        state: 'CLOSED',
        failures: 0,
        lastFailureTime: 0,
        consecutiveFailures: 0,
        successCount: 0,
      });
    }
  }

  public recordSuccess(serviceName: string, responseTime: number): void {
    const metrics = this.metrics.get(serviceName);
    const circuitBreaker = this.circuitBreakers.get(serviceName);

    if (metrics) {
      metrics.totalRequests++;
      metrics.successfulRequests++;
      metrics.averageResponseTime = 
        (metrics.averageResponseTime * (metrics.totalRequests - 1) + responseTime) / metrics.totalRequests;
    }

    if (circuitBreaker) {
      circuitBreaker.consecutiveFailures = 0;
      circuitBreaker.successCount++;

      // Reset circuit breaker if enough successes in HALF_OPEN state
      if (circuitBreaker.state === 'HALF_OPEN' && circuitBreaker.successCount >= 2) {
        circuitBreaker.state = 'CLOSED';
        circuitBreaker.failures = 0;
        circuitBreaker.successCount = 0;
      }
    }

    this.updateCircuitBreakerState(serviceName);
  }

  public recordFailure(serviceName: string, error: Error): void {
    const metrics = this.metrics.get(serviceName);
    const circuitBreaker = this.circuitBreakers.get(serviceName);

    if (metrics) {
      metrics.totalRequests++;
      metrics.failedRequests++;
      metrics.lastError = error.message;
      metrics.lastErrorTime = Date.now();
    }

    if (circuitBreaker) {
      circuitBreaker.failures++;
      circuitBreaker.consecutiveFailures++;
      circuitBreaker.lastFailureTime = Date.now();
      circuitBreaker.successCount = 0;
    }

    this.updateCircuitBreakerState(serviceName);
  }

  private updateCircuitBreakerState(serviceName: string): void {
    const config = AI_SERVICE_CONFIGS[serviceName];
    const circuitBreaker = this.circuitBreakers.get(serviceName);
    const metrics = this.metrics.get(serviceName);

    if (!config || !circuitBreaker || !metrics) return;

    const now = Date.now();

    // Open circuit if too many consecutive failures
    if (circuitBreaker.state === 'CLOSED' && 
        circuitBreaker.consecutiveFailures >= config.circuitBreakerThreshold) {
      circuitBreaker.state = 'OPEN';
      console.warn(`🔴 Circuit breaker OPENED for ${serviceName} - ${circuitBreaker.consecutiveFailures} consecutive failures`);
    }

    // Try half-open after reset time
    if (circuitBreaker.state === 'OPEN' && 
        now - circuitBreaker.lastFailureTime > config.circuitBreakerResetTimeMs) {
      circuitBreaker.state = 'HALF_OPEN';
      circuitBreaker.successCount = 0;
      console.log(`🟡 Circuit breaker HALF_OPEN for ${serviceName} - attempting to reset`);
    }

    metrics.circuitBreakerState = circuitBreaker.state;
  }

  public isCircuitOpen(serviceName: string): boolean {
    const circuitBreaker = this.circuitBreakers.get(serviceName);
    return circuitBreaker?.state === 'OPEN';
  }

  public getServiceMetrics(serviceName: string): ServiceHealthMetrics | undefined {
    return this.metrics.get(serviceName);
  }

  public getAllMetrics(): ServiceHealthMetrics[] {
    return Array.from(this.metrics.values());
  }
}

// Error handling utilities
export class AIServiceError extends Error {
  public readonly serviceName: string;
  public readonly originalError?: Error;
  public readonly isRetryable: boolean;
  public readonly errorCode?: string;

  constructor(
    serviceName: string,
    message: string,
    originalError?: Error,
    isRetryable: boolean = true,
    errorCode?: string
  ) {
    super(message);
    this.name = 'AIServiceError';
    this.serviceName = serviceName;
    this.originalError = originalError;
    this.isRetryable = isRetryable;
    this.errorCode = errorCode;
  }
}

// Main resilience wrapper class
export class AIServiceResilience {
  private healthMonitor: ServiceHealthMonitor;

  constructor() {
    this.healthMonitor = ServiceHealthMonitor.getInstance();
  }

  /**
   * Execute an AI service call with full resilience features
   */
  public async executeWithResilience<T>(
    serviceName: string,
    serviceCall: AIServiceCall<T>
  ): Promise<AIServiceResult<T>> {
    const requestId = randomUUID();
    const startTime = Date.now();
    const config = AI_SERVICE_CONFIGS[serviceName];

    if (!config) {
      throw new Error(`Unknown AI service: ${serviceName}`);
    }

    // Initialize service monitoring
    this.healthMonitor.initializeService(serviceName);

    // Check circuit breaker
    if (this.healthMonitor.isCircuitOpen(serviceName)) {
      console.warn(`⚡ Circuit breaker OPEN for ${serviceName} - using fallback immediately`);
      return this.handleFallback(serviceCall, requestId, startTime, 'Circuit breaker is open');
    }

    let lastError: Error | undefined;
    let retryCount = 0;

    // Retry loop with exponential backoff
    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      try {
        // Execute with timeout
        const result = await this.executeWithTimeout(
          serviceCall.operation,
          config.timeout,
          serviceName
        );

        const responseTime = Date.now() - startTime;
        this.healthMonitor.recordSuccess(serviceName, responseTime);

        // Log successful AI operation
        if (serviceCall.context) {
          await this.logAIOperation(serviceCall.context, serviceName, requestId, {
            success: true,
            responseTime,
            retryCount: attempt,
          });
        }

        return {
          success: true,
          data: result,
          usedFallback: false,
          responseTime,
          retryCount: attempt,
          requestId,
        };

      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        retryCount = attempt;

        this.healthMonitor.recordFailure(serviceName, lastError);

        // Log AI operation failure
        if (serviceCall.context) {
          await this.logAIOperation(serviceCall.context, serviceName, requestId, {
            success: false,
            error: lastError,
            responseTime: Date.now() - startTime,
            retryCount: attempt,
          });
        }

        console.warn(`🔄 AI service ${serviceName} attempt ${attempt + 1} failed:`, lastError.message);

        // Don't retry on final attempt or non-retryable errors
        if (attempt === config.maxRetries || !this.isRetryableError(lastError, serviceName)) {
          break;
        }

        // Wait before retry with exponential backoff
        const delay = Math.min(
          config.retryDelayMs * Math.pow(2, attempt),
          30000 // Max 30 seconds delay
        );
        await this.sleep(delay);
      }
    }

    // All retries failed - use fallback if available
    console.error(`❌ AI service ${serviceName} failed after ${retryCount + 1} attempts:`, lastError?.message);
    return this.handleFallback(serviceCall, requestId, startTime, lastError?.message || 'Unknown error');
  }

  /**
   * Execute operation with timeout
   */
  private async executeWithTimeout<T>(
    operation: () => Promise<T>,
    timeoutMs: number,
    serviceName: string
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new AIServiceError(
          serviceName,
          `Operation timed out after ${timeoutMs}ms`,
          undefined,
          true,
          'TIMEOUT'
        ));
      }, timeoutMs);

      operation()
        .then((result) => {
          clearTimeout(timeoutId);
          resolve(result);
        })
        .catch((error) => {
          clearTimeout(timeoutId);
          reject(error);
        });
    });
  }

  /**
   * Handle fallback scenarios
   */
  private async handleFallback<T>(
    serviceCall: AIServiceCall<T>,
    requestId: string,
    startTime: number,
    errorMessage: string
  ): Promise<AIServiceResult<T>> {
    if (serviceCall.fallback) {
      try {
        const fallbackResult = await serviceCall.fallback();
        const responseTime = Date.now() - startTime;

        console.log(`🔄 Using fallback for AI service - request ${requestId}`);

        return {
          success: true,
          data: fallbackResult,
          usedFallback: true,
          responseTime,
          retryCount: 0,
          requestId,
        };
      } catch (fallbackError) {
        console.error(`❌ Fallback also failed:`, fallbackError);
      }
    }

    // No fallback available or fallback failed
    return {
      success: false,
      error: new Error(`AI service failed: ${errorMessage}`),
      usedFallback: false,
      responseTime: Date.now() - startTime,
      retryCount: 0,
      requestId,
    };
  }

  /**
   * Determine if an error is retryable
   */
  private isRetryableError(error: Error, serviceName: string): boolean {
    if (error instanceof AIServiceError) {
      return error.isRetryable;
    }

    const errorMessage = error.message.toLowerCase();

    // Network-related errors that are typically retryable
    const retryableErrors = [
      'timeout',
      'network',
      'connection',
      'econnreset',
      'enotfound',
      'socket hang up',
      '502', // Bad Gateway
      '503', // Service Unavailable
      '504', // Gateway Timeout
      'rate limit',
      'too many requests',
    ];

    // Non-retryable errors
    const nonRetryableErrors = [
      '400', // Bad Request
      '401', // Unauthorized
      '403', // Forbidden
      '404', // Not Found
      'invalid api key',
      'authentication failed',
      'quota exceeded',
    ];

    if (nonRetryableErrors.some(err => errorMessage.includes(err))) {
      return false;
    }

    if (retryableErrors.some(err => errorMessage.includes(err))) {
      return true;
    }

    // Default to retryable for unknown errors
    return true;
  }

  /**
   * Log AI operations for monitoring and auditing
   */
  private async logAIOperation(
    context: NonNullable<AIServiceCall<any>['context']>,
    serviceName: string,
    requestId: string,
    result: {
      success: boolean;
      error?: Error;
      responseTime: number;
      retryCount: number;
    }
  ): Promise<void> {
    try {
      await FerpaAuditService.logAiDataProcessing({
        tenantId: context.tenantId,
        studentId: context.studentId || 'unknown',
        userId: context.userId,
        aiService: serviceName.toLowerCase(),
        processingPurpose: context.operation,
        dataTypes: ['ai_request'],
        requestId,
        ipAddress: '127.0.0.1', // Will be populated by actual request
        inputDataSizeBytes: 0, // Will be populated by actual request
        outputDataSizeBytes: 0, // Will be populated by actual request
        processingDurationMs: result.responseTime,
        success: result.success,
        errorMessage: result.error?.message,
        serviceEndpoint: serviceName,
        piiRedacted: true,
        retryCount: result.retryCount,
      });
    } catch (logError) {
      console.error('Failed to log AI operation:', logError);
    }
  }

  /**
   * Get health metrics for all services
   */
  public getHealthMetrics(): ServiceHealthMetrics[] {
    return this.healthMonitor.getAllMetrics();
  }

  /**
   * Get health metrics for a specific service
   */
  public getServiceHealth(serviceName: string): ServiceHealthMetrics | undefined {
    return this.healthMonitor.getServiceMetrics(serviceName);
  }

  /**
   * Sleep utility for delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Singleton instance
export const aiResilience = new AIServiceResilience();

// Utility functions for common fallback content
export const AIFallbacks = {
  courseRecommendations: () => [
    {
      courseCode: "GEN-ELECTIVE",
      courseName: "General Elective Course",
      reason: "AI service temporarily unavailable. Please consult with your academic advisor for personalized course recommendations based on your degree requirements and academic goals.",
      priority: "medium" as const,
      prerequisites: [],
      careerRelevance: "Course selection should align with your career objectives and degree completion requirements.",
      difficulty: "Varies by course selection",
      citations: [],
    }
  ],

  careerInsights: () => ({
    jobTitles: ["Various positions available in your field"],
    averageSalary: "Salary information temporarily unavailable",
    jobGrowth: "Please consult recent industry reports for growth projections",
    keySkills: ["Core competencies in your major", "Communication skills", "Problem-solving abilities"],
    industryTrends: "AI service temporarily unavailable. Please check current industry publications for the latest trends and developments in your field of study.",
    educationRequirements: "Completion of degree requirements as outlined in your program guide",
    citations: [],
  }),

  academicResearch: () => ({
    answer: "I apologize, but the AI research assistant is temporarily unavailable. For academic guidance, please:\n\n• Consult your academic advisor\n• Review your degree requirements\n• Check with your department for course-specific questions\n• Visit the academic resource center for additional support",
    citations: [],
    relatedQuestions: [],
    confidence: "low" as const,
  }),

  chatResponse: () => ({
    id: randomUUID(),
    model: "fallback",
    object: "chat.completion",
    created: Math.floor(Date.now() / 1000),
    choices: [{
      index: 0,
      finish_reason: "stop",
      message: {
        role: "assistant" as const,
        content: "I'm temporarily unable to provide AI-powered assistance. For immediate help, please contact your academic advisor or check with the student services office. You can also review your degree requirements and course catalog for general guidance."
      }
    }],
    usage: {
      prompt_tokens: 0,
      completion_tokens: 0,
      total_tokens: 0,
    },
  }),

  transcriptAnalysis: () => ({
    institutionName: "Unable to process transcript",
    studentName: "[REDACTED]",
    studentId: "[REDACTED]",
    degreeLevel: "unknown" as const,
    major: "Unable to determine",
    concentration: undefined,
    gpa: undefined,
    totalCredits: undefined,
    graduationDate: undefined,
    transferCredits: undefined,
    courses: [],
  }),
};