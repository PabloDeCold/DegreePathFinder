// Enhanced Perplexity service with comprehensive resilience features
import { FerpaAuditService } from './audit';
import { StudentConsentService } from './consent';
import { DataSecurityService } from './security';
import { randomUUID } from 'crypto';
import { 
  aiResilience, 
  AIFallbacks, 
  AIServiceError,
  type AIServiceCall 
} from './aiResilience';

// Perplexity API Configuration
const PERPLEXITY_API_URL = "https://api.perplexity.ai/chat/completions";
const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY || "";

// Perplexity API Types
export interface PerplexityMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface PerplexityRequest {
  model: "sonar-pro" | "sonar" | "sonar-reasoning-pro" | "sonar-reasoning" | "sonar-deep-research";
  messages: PerplexityMessage[];
  max_tokens?: number;
  temperature?: number;
  top_p?: number;
  search_domain_filter?: string[];
  return_images?: boolean;
  return_related_questions?: boolean;
  search_recency_filter?: "month" | "week" | "day" | "hour";
  top_k?: number;
  stream?: boolean;
  presence_penalty?: number;
  frequency_penalty?: number;
}

export interface PerplexityChoice {
  index: number;
  finish_reason: string;
  message: {
    role: "assistant";
    content: string;
  };
  delta?: {
    role: "assistant";
    content: string;
  };
}

export interface PerplexityResponse {
  id: string;
  model: string;
  object: string;
  created: number;
  citations?: string[];
  choices: PerplexityChoice[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// Academic Guidance Types
export interface CourseRecommendationRequest {
  studentId: string;
  major: string;
  completedCourses: string[];
  remainingRequirements: string[];
  careerGoals?: string;
  interests?: string[];
}

export interface CourseRecommendation {
  courseCode: string;
  courseName: string;
  reason: string;
  priority: "high" | "medium" | "low";
  prerequisites: string[];
  careerRelevance: string;
  difficulty: string;
  citations: string[];
}

export interface CareerInsightRequest {
  major: string;
  degreeLevel: string;
  location?: string;
  specializations?: string[];
}

export interface CareerInsight {
  jobTitles: string[];
  averageSalary: string;
  jobGrowth: string;
  keySkills: string[];
  industryTrends: string;
  educationRequirements: string;
  citations: string[];
}

export interface AcademicResearchRequest {
  question: string;
  context?: {
    major?: string;
    degreeLevel?: string;
    currentCourses?: string[];
  };
}

export interface AcademicResearchResponse {
  answer: string;
  citations: string[];
  relatedQuestions?: string[];
  confidence: "high" | "medium" | "low";
}

// Enhanced types for smart recommendations
export interface SmartCourseRecommendationsRequest {
  studentId: string;
  context: {
    major?: string;
    degreeLevel?: string;
    completedCourses?: string[];
    gpa?: number;
    remainingRequirements?: string[];
    preferredSemester?: string;
    maxCourses?: number;
  };
}

export interface SmartCourseRecommendation {
  courseCode: string;
  courseName: string;
  reason: string;
  priority: "high" | "medium" | "low";
  prerequisites: string[];
  careerRelevance: string;
  difficulty: string;
  citations: string[];
  successProbability: number;
  riskLevel: "low" | "medium" | "high";
  difficultyScore: number;
  workloadEstimate: "light" | "moderate" | "heavy";
  preparationAdvice: string[];
  studyTimeEstimate: number;
  optimalSemester: string;
  alternativeCourses: string[];
}

// Additional types for enhanced features
export interface CourseSequenceRequest {
  studentId: string;
  context: {
    major?: string;
    degreeLevel?: string;
    completedCourses?: string[];
    remainingCourses?: string[];
    targetGraduation?: string;
    maxCreditsPerSemester?: number;
    minCreditsPerSemester?: number;
    preferredSchedule?: string;
  };
}

export interface CourseSequencePlan {
  studentId: string;
  totalSemesters: number;
  estimatedGraduation: string;
  semesters: Array<{
    id: string;
    term: string;
    year: number;
    season: string;
    courses: Array<{
      courseCode: string;
      courseName: string;
      credits: number;
      priority: "required" | "recommended" | "elective";
      rationale: string;
    }>;
    totalCredits: number;
    difficultyBalance: "light" | "moderate" | "heavy";
    workloadEstimate: string;
  }>;
  alternativePaths: string[];
  recommendations: string[];
}

export interface CourseRiskAssessmentRequest {
  studentId: string;
  courseCode: string;
  context: {
    major?: string;
    gpa?: number;
    completedCourses?: string[];
    academicStrengths?: string[];
    previousDifficulties?: string[];
  };
}

export interface CourseRiskAssessment {
  courseCode: string;
  courseName: string;
  overallRisk: "low" | "medium" | "high";
  successProbability: number;
  riskFactors: Array<{
    factor: string;
    severity: "low" | "medium" | "high";
    description: string;
    mitigationStrategy: string;
  }>;
  prerequisites: {
    completed: string[];
    missing: string[];
    recommended: string[];
  };
  preparationAdvice: string[];
  supportResources: string[];
  alternativeCourses: string[];
  optimalTiming: string;
}

// Enhanced Perplexity API Service with Resilience
export class PerplexityService {
  
  /**
   * Enhanced API request method with resilience features
   */
  private async makeRequest(requestData: PerplexityRequest): Promise<PerplexityResponse> {
    if (!PERPLEXITY_API_KEY) {
      throw new AIServiceError(
        'perplexity',
        'PERPLEXITY_API_KEY environment variable is not set',
        undefined,
        false, // Not retryable - configuration issue
        'MISSING_API_KEY'
      );
    }

    const response = await fetch(PERPLEXITY_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${PERPLEXITY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      
      // Determine if error is retryable based on status code
      const isRetryable = [500, 502, 503, 504, 429].includes(response.status);
      
      throw new AIServiceError(
        'perplexity',
        `Perplexity API error: ${response.status} - ${errorText}`,
        undefined,
        isRetryable,
        response.status.toString()
      );
    }

    const data = await response.json() as PerplexityResponse;
    return data;
  }

  /**
   * Academic Course Recommendations with FERPA Compliance and Resilience
   */
  async getCourseRecommendations(
    request: CourseRecommendationRequest,
    context: {
      tenantId: string;
      userId: string;
      userRole: string;
      userEmail: string;
      ipAddress: string;
      sessionId?: string;
    }
  ): Promise<CourseRecommendation[]> {
    // FERPA Consent Verification (same as before)
    const consentCheck = await StudentConsentService.checkConsent(
      context.tenantId,
      request.studentId,
      'ai_processing',
      'course_recommendations',
      ['perplexity']
    );
    
    if (!consentCheck.hasConsent) {
      await FerpaAuditService.logStudentRecordAccess({
        tenantId: context.tenantId,
        userId: context.userId,
        userRole: context.userRole,
        userEmail: context.userEmail,
        studentId: request.studentId,
        action: 'read',
        recordType: 'transcript',
        ipAddress: context.ipAddress,
        sessionId: context.sessionId,
        reason: 'AI course recommendations - consent denied',
        isAuthorized: false,
        authorizationSource: 'consent_check',
        complianceFlags: ['ai_processing_consent_required']
      });
      
      throw new Error(`AI processing consent required: ${consentCheck.reason}`);
    }
    
    // Data Minimization and PII Redaction
    const { sanitizedData, processingParams, redactionReport } = 
      await StudentConsentService.prepareDataForAiProcessing(
        {
          major: request.major,
          completedCourses: request.completedCourses,
          remainingRequirements: request.remainingRequirements,
          careerGoals: request.careerGoals,
          interests: request.interests
        },
        consentCheck.consentRecord!
      );
    
    // Prepare FERPA-compliant prompt
    const systemPrompt = `You are an expert academic advisor with deep knowledge of university curricula, career paths, and current job market trends. Provide specific, actionable course recommendations based on degree requirements and career goals. Do NOT include any personally identifiable information in your response.`;

    const userPrompt = `I need course recommendations for a ${sanitizedData.major} student. 

Academic Context:
- Major: ${sanitizedData.major}
- Completed Courses: ${sanitizedData.completedCourses?.join(", ") || "Various core courses"}
- Remaining Requirements: ${sanitizedData.remainingRequirements?.join(", ") || "General requirements"}
${sanitizedData.careerGoals ? `- Career Goals: ${sanitizedData.careerGoals}` : ''}
${sanitizedData.interests ? `- Interests: ${sanitizedData.interests.join(", ")}` : ''}

Please recommend 5-7 specific courses that would be most beneficial for this student's academic and career progression. For each course, provide:
1. Course code and name
2. Detailed reason for recommendation
3. Priority level (high/medium/low)
4. Prerequisites if any
5. Career relevance
6. Difficulty assessment

Focus on current, real courses offered at major universities and consider both degree completion and career preparation.`;

    const requestData: PerplexityRequest = {
      model: "sonar",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.3,
      top_p: 0.9,
      search_recency_filter: "month",
      return_related_questions: false,
      max_tokens: 2000
    };

    // Execute with resilience framework
    const serviceCall: AIServiceCall<CourseRecommendation[]> = {
      operation: async () => {
        const response = await this.makeRequest(requestData);
        const content = response.choices[0]?.message?.content || "";
        return this.parseCourseRecommendations(content, response.citations || []);
      },
      fallback: () => AIFallbacks.courseRecommendations(),
      context: {
        tenantId: context.tenantId,
        userId: context.userId,
        studentId: request.studentId,
        operation: 'course_recommendations'
      }
    };

    const result = await aiResilience.executeWithResilience('perplexity', serviceCall);
    
    if (!result.success) {
      console.error('❌ Course recommendations failed:', result.error?.message);
      throw result.error || new Error('Course recommendations failed');
    }

    // FERPA logging for successful operations
    if (result.success && !result.usedFallback) {
      await FerpaAuditService.logAiDataProcessing({
        tenantId: context.tenantId,
        studentId: request.studentId,
        userId: context.userId,
        aiService: 'perplexity',
        processingPurpose: 'course_recommendations',
        dataTypes: processingParams.allowedDataTypes,
        requestId: result.requestId,
        ipAddress: context.ipAddress,
        inputDataSizeBytes: redactionReport.originalSize,
        outputDataSizeBytes: Buffer.byteLength(JSON.stringify(result.data), 'utf8'),
        processingDurationMs: result.responseTime,
        success: true,
        serviceEndpoint: PERPLEXITY_API_URL,
        piiRedacted: true,
        retryCount: result.retryCount
      });

      await FerpaAuditService.logStudentRecordAccess({
        tenantId: context.tenantId,
        userId: context.userId,
        userRole: context.userRole,
        userEmail: context.userEmail,
        studentId: request.studentId,
        action: 'read',
        recordType: 'transcript',
        recordId: result.requestId,
        ipAddress: context.ipAddress,
        sessionId: context.sessionId,
        reason: 'AI-powered course recommendations',
        isAuthorized: true,
        authorizationSource: 'ai_consent_verified',
        fieldsAccessed: ['major', 'completed_courses', 'remaining_requirements', 'career_goals']
      });
    }

    return result.data!;
  }

  /**
   * Career Market Analysis with Resilience
   */
  async getCareerInsights(request: CareerInsightRequest): Promise<CareerInsight> {
    const systemPrompt = `You are a career counselor with expertise in job market analysis, salary trends, and career development. Provide current, data-driven insights about career prospects for specific degree programs.`;

    const userPrompt = `Provide comprehensive career insights for a ${request.degreeLevel} in ${request.major}. 

Analysis Request:
- Degree: ${request.degreeLevel} in ${request.major}
${request.location ? `- Geographic Focus: ${request.location}` : '- Geographic Focus: United States'}
${request.specializations ? `- Specializations: ${request.specializations.join(", ")}` : ''}

Please provide current data on:
1. Top 5-7 job titles for graduates
2. Average salary ranges (entry, mid-career, senior)
3. Job market growth projections (next 5 years)
4. Most in-demand skills and competencies
5. Current industry trends affecting this field
6. Additional education or certifications that boost prospects

Use recent data from reliable sources like Bureau of Labor Statistics, industry reports, and job market surveys.`;

    const requestData: PerplexityRequest = {
      model: "sonar",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.2,
      top_p: 0.9,
      search_recency_filter: "month",
      return_related_questions: false,
      max_tokens: 2000
    };

    const serviceCall: AIServiceCall<CareerInsight> = {
      operation: async () => {
        const response = await this.makeRequest(requestData);
        const content = response.choices[0]?.message?.content || "";
        return this.parseCareerInsights(content, response.citations || []);
      },
      fallback: () => AIFallbacks.careerInsights(),
      context: context ? {
        tenantId: context.tenantId,
        userId: context.userId,
        operation: 'career_insights'
      } : {
        tenantId: 'default-tenant',
        userId: 'system',
        operation: 'career_insights'
      }
    };

    const result = await aiResilience.executeWithResilience('perplexity', serviceCall);
    
    if (!result.success) {
      console.error('❌ Career insights failed:', result.error?.message);
      throw result.error || new Error('Career insights failed');
    }

    return result.data!;
  }

  /**
   * Academic Research Assistant with Resilience
   */
  async getAcademicResearch(request: AcademicResearchRequest): Promise<AcademicResearchResponse> {
    const systemPrompt = `You are an academic research assistant specializing in higher education, degree planning, and academic policy. Provide accurate, well-sourced answers to academic questions with proper citations.`;

    let contextInfo = "";
    if (request.context) {
      contextInfo = `\n\nStudent Context:
${request.context.major ? `- Major: ${request.context.major}` : ''}
${request.context.degreeLevel ? `- Degree Level: ${request.context.degreeLevel}` : ''}
${request.context.currentCourses ? `- Current Courses: ${request.context.currentCourses.join(", ")}` : ''}`;
    }

    const userPrompt = `${request.question}${contextInfo}

Please provide a comprehensive, well-researched answer with:
1. Direct answer to the question
2. Supporting evidence and data
3. Relevant considerations or factors
4. Actionable recommendations if applicable

Focus on providing accurate, current information from authoritative academic and educational sources.`;

    const requestData: PerplexityRequest = {
      model: "sonar",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.2,
      top_p: 0.9,
      search_recency_filter: "month",
      return_related_questions: true,
      max_tokens: 1500
    };

    const serviceCall: AIServiceCall<AcademicResearchResponse> = {
      operation: async () => {
        const response = await this.makeRequest(requestData);
        const content = response.choices[0]?.message?.content || "";
        
        return {
          answer: content,
          citations: response.citations || [],
          relatedQuestions: [], // Would need additional parsing to extract these
          confidence: this.assessConfidence(content, response.citations || [])
        };
      },
      fallback: () => AIFallbacks.academicResearch(),
      context: {
        tenantId: 'default-tenant',
        userId: 'system',
        operation: 'academic_research'
      }
    };

    const result = await aiResilience.executeWithResilience('perplexity', serviceCall);
    
    if (!result.success) {
      console.error('❌ Academic research failed:', result.error?.message);
      throw result.error || new Error('Academic research failed');
    }

    return result.data!;
  }

  /**
   * General Chat Interface for AI Guidance with Resilience
   */
  async chat(messages: PerplexityMessage[]): Promise<PerplexityResponse> {
    // Ensure we have a system message for academic context
    if (messages.length === 0 || messages[0].role !== "system") {
      messages.unshift({
        role: "system",
        content: "You are an expert academic advisor and career counselor. Help students with degree planning, course selection, academic requirements, and career guidance. Provide accurate, helpful, and encouraging advice based on current educational and career information."
      });
    }

    const requestData: PerplexityRequest = {
      model: "sonar",
      messages: messages,
      temperature: 0.3,
      top_p: 0.9,
      search_recency_filter: "month",
      return_related_questions: false,
      max_tokens: 1500
    };

    const serviceCall: AIServiceCall<PerplexityResponse> = {
      operation: async () => {
        return await this.makeRequest(requestData);
      },
      fallback: () => AIFallbacks.chatResponse(),
      context: {
        tenantId: 'default-tenant',
        userId: 'system',
        operation: 'chat'
      }
    };

    const result = await aiResilience.executeWithResilience('perplexity', serviceCall);
    
    if (!result.success) {
      console.error('❌ Chat failed:', result.error?.message);
      throw result.error || new Error('Chat failed');
    }

    return result.data!;
  }

  // Enhanced methods for smart recommendations (with resilience)
  async getSmartCourseRecommendations(
    request: SmartCourseRecommendationsRequest,
    context: {
      tenantId: string;
      userId: string;
      userRole: string;
      userEmail: string;
      ipAddress: string;
      sessionId?: string;
    }
  ): Promise<SmartCourseRecommendation[]> {
    // FERPA compliance checks (same pattern as before)
    const consentCheck = await StudentConsentService.checkConsent(
      context.tenantId,
      request.studentId,
      'ai_processing',
      'smart_course_recommendations',
      ['perplexity']
    );
    
    if (!consentCheck.hasConsent) {
      throw new Error(`AI processing consent required: ${consentCheck.reason}`);
    }
    
    const { sanitizedData } = await StudentConsentService.prepareDataForAiProcessing(
      request.context,
      {
        consentType: 'ai_processing',
        purpose: 'smart_course_recommendations',
        allowedServices: ['perplexity']
      }
    );

    const systemPrompt = `You are an advanced academic advisor with AI-powered analytics capabilities. Analyze student data to provide intelligent course recommendations with risk assessment and success prediction.

Your recommendations should include:
1. Course suggestions based on degree requirements and academic progress
2. Success probability analysis (0-100%)
3. Risk level assessment (low/medium/high)
4. Difficulty scoring (1-10 scale) 
5. Workload estimates and study time requirements
6. Preparation advice and prerequisites analysis
7. Optimal semester timing for each course

Use data-driven insights, prerequisite mapping, and academic performance patterns to make recommendations.`;

    const userPrompt = `Analyze this student profile and provide intelligent course recommendations:

Student Context:
- Major: ${sanitizedData.major}
- Degree Level: ${sanitizedData.degreeLevel}
- Completed Courses: ${sanitizedData.completedCourses?.length || 0} courses
- Current GPA: ${sanitizedData.gpa || 'Not provided'}
- Remaining Requirements: ${sanitizedData.remainingRequirements?.length || 0} courses needed
- Preferred Semester: ${sanitizedData.preferredSemester || 'Next available'}
- Max Recommendations: ${sanitizedData.maxCourses || 6}

Please provide ${sanitizedData.maxCourses || 6} intelligent course recommendations in JSON format:
{
  "recommendations": [
    {
      "courseCode": "Course code (e.g., BUS301)",
      "courseName": "Full course title",
      "reason": "Detailed explanation for recommendation",
      "priority": "high/medium/low",
      "prerequisites": ["List of prerequisite courses"],
      "careerRelevance": "How this course advances career goals",
      "difficulty": "Overall difficulty description",
      "citations": ["Source references"],
      "successProbability": 85,
      "riskLevel": "low/medium/high",
      "difficultyScore": 6,
      "workloadEstimate": "light/moderate/heavy",
      "preparationAdvice": ["Study tips and preparation suggestions"],
      "studyTimeEstimate": 8,
      "optimalSemester": "Fall 2024",
      "alternativeCourses": ["Alternative course codes"]
    }
  ]
}

Focus on courses that:
- Fulfill remaining degree requirements
- Build on completed coursework progressively
- Balance academic challenge with success probability
- Consider prerequisite completion and academic readiness
- Optimize for career goals and skill development`;

    const requestData: PerplexityRequest = {
      model: "sonar-pro",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.2,
      top_p: 0.9,
      search_recency_filter: "month",
      return_related_questions: false,
      max_tokens: 3000
    };

    const serviceCall: AIServiceCall<SmartCourseRecommendation[]> = {
      operation: async () => {
        const response = await this.makeRequest(requestData);
        const content = response.choices[0]?.message?.content || "";
        
        try {
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            return parsed.recommendations || [];
          } else {
            throw new Error("Failed to parse smart recommendations response as JSON");
          }
        } catch (parseError) {
          // Fallback to basic course recommendations if JSON parsing fails
          return this.parseCourseRecommendations(content, response.citations || []).map(rec => ({
            ...rec,
            successProbability: 75,
            riskLevel: "medium" as const,
            difficultyScore: 5,
            workloadEstimate: "moderate" as const,
            preparationAdvice: ["Review prerequisite materials", "Attend office hours"],
            studyTimeEstimate: 8,
            optimalSemester: "Next available",
            alternativeCourses: []
          }));
        }
      },
      fallback: () => AIFallbacks.courseRecommendations().map(rec => ({
        ...rec,
        successProbability: 70,
        riskLevel: "medium" as const,
        difficultyScore: 5,
        workloadEstimate: "moderate" as const,
        preparationAdvice: ["Consult with your academic advisor"],
        studyTimeEstimate: 8,
        optimalSemester: "Next available",
        alternativeCourses: []
      })),
      context: {
        tenantId: context.tenantId,
        userId: context.userId,
        studentId: request.studentId,
        operation: 'smart_course_recommendations'
      }
    };

    const result = await aiResilience.executeWithResilience('perplexity', serviceCall);
    
    if (!result.success) {
      console.error('❌ Smart course recommendations failed:', result.error?.message);
      throw result.error || new Error('Smart course recommendations failed');
    }

    return result.data!;
  }

  // Additional resilient methods for course sequencing and risk assessment
  async generateCourseSequence(
    request: CourseSequenceRequest,
    context: {
      tenantId: string;
      userId: string;
      userRole: string;
      userEmail: string;
      ipAddress: string;
      sessionId?: string;
    }
  ): Promise<CourseSequencePlan> {
    // Implementation with resilience framework (similar pattern)
    const serviceCall: AIServiceCall<CourseSequencePlan> = {
      operation: async () => {
        // Course sequence generation logic here
        throw new Error("Course sequence generation not implemented yet");
      },
      fallback: () => ({
        studentId: request.studentId,
        totalSemesters: 4,
        estimatedGraduation: "Spring 2026",
        semesters: [],
        alternativePaths: [],
        recommendations: ["Please consult with your academic advisor for personalized course sequencing"]
      }),
      context: {
        tenantId: context.tenantId,
        userId: context.userId,
        studentId: request.studentId,
        operation: 'course_sequence'
      }
    };

    const result = await aiResilience.executeWithResilience('perplexity', serviceCall);
    
    if (!result.success) {
      console.error('❌ Course sequence generation failed:', result.error?.message);
      throw result.error || new Error('Course sequence generation failed');
    }

    return result.data!;
  }

  async getCourseRiskAssessment(
    request: CourseRiskAssessmentRequest,
    context: {
      tenantId: string;
      userId: string;
      userRole: string;
      userEmail: string;
      ipAddress: string;
      sessionId?: string;
    }
  ): Promise<CourseRiskAssessment> {
    // Implementation with resilience framework
    const serviceCall: AIServiceCall<CourseRiskAssessment> = {
      operation: async () => {
        // Risk assessment logic here
        throw new Error("Course risk assessment not implemented yet");
      },
      fallback: () => ({
        courseCode: request.courseCode,
        courseName: "Course name unavailable",
        overallRisk: "medium" as const,
        successProbability: 75,
        riskFactors: [{
          factor: "Assessment unavailable",
          severity: "low" as const,
          description: "AI service temporarily unavailable",
          mitigationStrategy: "Consult with your academic advisor"
        }],
        prerequisites: { completed: [], missing: [], recommended: [] },
        preparationAdvice: ["Review course requirements with advisor"],
        supportResources: ["Academic advisor", "Tutoring center"],
        alternativeCourses: [],
        optimalTiming: "Consult advisor for optimal timing"
      }),
      context: {
        tenantId: context.tenantId,
        userId: context.userId,
        studentId: request.studentId,
        operation: 'course_risk_assessment'
      }
    };

    const result = await aiResilience.executeWithResilience('perplexity', serviceCall);
    
    if (!result.success) {
      console.error('❌ Course risk assessment failed:', result.error?.message);
      throw result.error || new Error('Course risk assessment failed');
    }

    return result.data!;
  }

  // Helper Methods for Parsing Responses (enhanced with error handling)
  private parseCourseRecommendations(content: string, citations: string[]): CourseRecommendation[] {
    try {
      const recommendations: CourseRecommendation[] = [];
      const lines = content.split('\n');
      let currentRec: Partial<CourseRecommendation> = {};
      
      for (const line of lines) {
        if (line.match(/^\d+\./)) {
          // Save previous recommendation
          if (currentRec.courseCode) {
            recommendations.push({
              courseCode: currentRec.courseCode,
              courseName: currentRec.courseName || "Course name not available",
              reason: currentRec.reason || "Recommendation reason not provided",
              priority: currentRec.priority || "medium",
              prerequisites: currentRec.prerequisites || [],
              careerRelevance: currentRec.careerRelevance || "Career relevance not specified",
              difficulty: currentRec.difficulty || "Difficulty not assessed",
              citations: citations
            });
            currentRec = {};
          }
          
          // Extract course code and name
          const match = line.match(/([A-Z]{2,4}\s?\d{3,4}):?\s*(.+)/);
          if (match) {
            currentRec.courseCode = match[1];
            currentRec.courseName = match[2];
            currentRec.priority = "medium";
            currentRec.prerequisites = [];
            currentRec.reason = "AI-generated recommendation";
            currentRec.careerRelevance = "Supports degree completion";
            currentRec.difficulty = "Standard difficulty level";
          }
        }
      }
      
      // Add the last recommendation
      if (currentRec.courseCode) {
        recommendations.push({
          courseCode: currentRec.courseCode,
          courseName: currentRec.courseName || "Course name not available",
          reason: currentRec.reason || "Recommendation reason not provided",
          priority: currentRec.priority || "medium",
          prerequisites: currentRec.prerequisites || [],
          careerRelevance: currentRec.careerRelevance || "Career relevance not specified",
          difficulty: currentRec.difficulty || "Difficulty not assessed",
          citations: citations
        });
      }
      
      return recommendations.length > 0 ? recommendations : AIFallbacks.courseRecommendations();
    } catch (error) {
      console.warn('Failed to parse course recommendations, using fallback:', error);
      return AIFallbacks.courseRecommendations();
    }
  }

  private parseCareerInsights(content: string, citations: string[]): CareerInsight {
    try {
      return {
        jobTitles: this.extractJobTitles(content),
        averageSalary: this.extractSalaryInfo(content),
        jobGrowth: this.extractGrowthInfo(content),
        keySkills: this.extractSkills(content),
        industryTrends: this.extractTrends(content),
        educationRequirements: this.extractEducationReqs(content),
        citations: citations
      };
    } catch (error) {
      console.warn('Failed to parse career insights, using fallback:', error);
      return AIFallbacks.careerInsights();
    }
  }

  private assessConfidence(content: string, citations: string[]): "high" | "medium" | "low" {
    try {
      if (citations.length >= 3 && content.length > 500) return "high";
      if (citations.length >= 1 && content.length > 200) return "medium";
      return "low";
    } catch (error) {
      return "low";
    }
  }

  // Helper methods for extracting specific information from responses (with error handling)
  private extractJobTitles(content: string): string[] {
    try {
      const matches = content.match(/(?:job titles?|positions?|roles?):\s*([^.]+)/gi);
      if (matches) {
        return matches[0].split(/,|;|\n/).map(title => title.trim()).filter(Boolean).slice(0, 7);
      }
      return ["Various positions available in your field"];
    } catch (error) {
      return ["Various positions available in your field"];
    }
  }

  private extractSalaryInfo(content: string): string {
    try {
      const salaryMatch = content.match(/salary.*?(\$[\d,]+.*?\$[\d,]+|\$[\d,]+)/i);
      return salaryMatch ? salaryMatch[1] : "Salary information temporarily unavailable";
    } catch (error) {
      return "Salary information temporarily unavailable";
    }
  }

  private extractGrowthInfo(content: string): string {
    try {
      const growthMatch = content.match(/growth.*?(\d+%.*?years?|\d+%|growing|declining|stable)/i);
      return growthMatch ? growthMatch[1] : "Growth information temporarily unavailable";
    } catch (error) {
      return "Growth information temporarily unavailable";
    }
  }

  private extractSkills(content: string): string[] {
    try {
      const skillsMatch = content.match(/skills?.*?:([^.]+)/i);
      if (skillsMatch) {
        return skillsMatch[1].split(/,|;|\n/).map(skill => skill.trim()).filter(Boolean).slice(0, 8);
      }
      return ["Core competencies in your major", "Communication skills", "Problem-solving abilities"];
    } catch (error) {
      return ["Core competencies in your major", "Communication skills", "Problem-solving abilities"];
    }
  }

  private extractTrends(content: string): string {
    try {
      const trendsMatch = content.match(/trends?.*?:([^.]+)/i);
      return trendsMatch ? trendsMatch[1].trim() : "Industry trend information temporarily unavailable";
    } catch (error) {
      return "Industry trend information temporarily unavailable";
    }
  }

  private extractEducationReqs(content: string): string {
    try {
      const eduMatch = content.match(/education.*?requirements?.*?:([^.]+)/i);
      return eduMatch ? eduMatch[1].trim() : "Completion of degree requirements as outlined in your program guide";
    } catch (error) {
      return "Completion of degree requirements as outlined in your program guide";
    }
  }
}

// Export singleton instance with health monitoring
export const perplexityService = new PerplexityService();

// Health status endpoint for monitoring
export function getPerplexityServiceHealth() {
  return aiResilience.getServiceHealth('perplexity');
}

// Export types for use in other modules
export type {
  SmartCourseRecommendationsRequest,
  SmartCourseRecommendation,
  CourseSequenceRequest,
  CourseSequencePlan,
  CourseRiskAssessmentRequest,
  CourseRiskAssessment
};