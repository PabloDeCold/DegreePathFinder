import fetch from "node-fetch";
import { FerpaAuditService } from './audit';
import { StudentConsentService } from './consent';
import { DataSecurityService } from './security';
import { randomUUID } from 'crypto';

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

// Core Perplexity API Service
export class PerplexityService {
  private async makeRequest(requestData: PerplexityRequest): Promise<PerplexityResponse> {
    if (!PERPLEXITY_API_KEY) {
      throw new Error("PERPLEXITY_API_KEY environment variable is not set");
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
      throw new Error(`Perplexity API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json() as PerplexityResponse;
    return data;
  }

  // Academic Course Recommendations with FERPA Compliance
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
    const requestId = randomUUID();
    const startTime = Date.now();
    
    try {
      // 1. FERPA Consent Verification
      const consentCheck = await StudentConsentService.checkConsent(
        context.tenantId,
        request.studentId,
        'ai_processing',
        'course_recommendations',
        ['perplexity']
      );
      
      if (!consentCheck.hasConsent) {
        // Log unauthorized access attempt
        await FerpaAuditService.logStudentRecordAccess({
          tenantId: context.tenantId,
          userId: context.userId,
          userRole: context.userRole,
          userEmail: context.userEmail,
          studentId: request.studentId,
          action: 'read',
          recordType: 'academic_progress',
          ipAddress: context.ipAddress,
          sessionId: context.sessionId,
          reason: 'AI course recommendations - consent denied',
          isAuthorized: false,
          authorizationSource: 'consent_check',
          complianceFlags: ['ai_processing_consent_required']
        });
        
        throw new Error(`AI processing consent required: ${consentCheck.reason}`);
      }
      
      // 2. Data Minimization and PII Redaction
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
      
      // 3. Prepare FERPA-compliant prompt (no student identifying information)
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

      // 4. Make the API request
      const response = await this.makeRequest(requestData);
      const content = response.choices[0]?.message?.content || "";
      
      // 5. Parse the response
      const recommendations = this.parseCourseRecommendations(content, response.citations || []);
      
      const endTime = Date.now();
      const processingDuration = endTime - startTime;
      
      // 6. Log AI Data Processing
      await FerpaAuditService.logAiDataProcessing({
        tenantId: context.tenantId,
        studentId: request.studentId,
        userId: context.userId,
        aiService: 'perplexity',
        processingPurpose: 'course_recommendations',
        dataTypes: processingParams.allowedDataTypes,
        requestId,
        ipAddress: context.ipAddress,
        inputDataSizeBytes: redactionReport.originalSize,
        outputDataSizeBytes: Buffer.byteLength(JSON.stringify(recommendations), 'utf8'),
        processingDurationMs: processingDuration,
        success: true,
        serviceEndpoint: PERPLEXITY_API_URL,
        piiRedacted: true
      });
      
      // 7. Log student record access
      await FerpaAuditService.logStudentRecordAccess({
        tenantId: context.tenantId,
        userId: context.userId,
        userRole: context.userRole,
        userEmail: context.userEmail,
        studentId: request.studentId,
        action: 'read',
        recordType: 'academic_progress',
        recordId: requestId,
        ipAddress: context.ipAddress,
        sessionId: context.sessionId,
        reason: 'AI-powered course recommendations',
        isAuthorized: true,
        authorizationSource: 'ai_consent_verified',
        fieldsAccessed: ['major', 'completed_courses', 'remaining_requirements', 'career_goals']
      });
      
      return recommendations;
      
    } catch (error) {
      const endTime = Date.now();
      const processingDuration = endTime - startTime;
      
      // Log failed AI processing
      await FerpaAuditService.logAiDataProcessing({
        tenantId: context.tenantId,
        studentId: request.studentId,
        userId: context.userId,
        aiService: 'perplexity',
        processingPurpose: 'course_recommendations',
        dataTypes: ['academic_progress'],
        requestId,
        ipAddress: context.ipAddress,
        processingDurationMs: processingDuration,
        success: false,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        serviceEndpoint: PERPLEXITY_API_URL,
        piiRedacted: true
      }).catch(console.error);
      
      console.error("Error getting course recommendations:", error);
      throw new Error(`Failed to get course recommendations: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Career Market Analysis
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

    try {
      const response = await this.makeRequest(requestData);
      const content = response.choices[0]?.message?.content || "";
      
      // Parse the response to extract structured career insights
      const insights = this.parseCareerInsights(content, response.citations || []);
      return insights;
    } catch (error) {
      console.error("Error getting career insights:", error);
      throw new Error(`Failed to get career insights: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Academic Research Assistant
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

    try {
      const response = await this.makeRequest(requestData);
      const content = response.choices[0]?.message?.content || "";
      
      return {
        answer: content,
        citations: response.citations || [],
        relatedQuestions: [], // Would need additional parsing to extract these
        confidence: this.assessConfidence(content, response.citations || [])
      };
    } catch (error) {
      console.error("Error getting academic research:", error);
      throw new Error(`Failed to get academic research: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // General Chat Interface for AI Guidance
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

    try {
      return await this.makeRequest(requestData);
    } catch (error) {
      console.error("Error in chat:", error);
      throw new Error(`Chat failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Helper Methods for Parsing Responses
  private parseCourseRecommendations(content: string, citations: string[]): CourseRecommendation[] {
    // This is a simplified parser - in production, you might want more sophisticated NLP
    const recommendations: CourseRecommendation[] = [];
    
    // Basic parsing logic to extract course information
    // This would need to be enhanced based on actual response formats
    const lines = content.split('\n');
    let currentRec: Partial<CourseRecommendation> = {};
    
    for (const line of lines) {
      if (line.match(/^\d+\./)) {
        // Save previous recommendation
        if (currentRec.courseCode) {
          recommendations.push(currentRec as CourseRecommendation);
          currentRec = {};
        }
        
        // Extract course code and name
        const match = line.match(/([A-Z]{2,4}\s?\d{3,4}):?\s*(.+)/);
        if (match) {
          currentRec.courseCode = match[1];
          currentRec.courseName = match[2];
          currentRec.citations = citations;
        }
      }
    }
    
    // Add the last recommendation
    if (currentRec.courseCode) {
      recommendations.push(currentRec as CourseRecommendation);
    }
    
    return recommendations;
  }

  private parseCareerInsights(content: string, citations: string[]): CareerInsight {
    // Simplified parser for career insights
    // In production, this would use more sophisticated text processing
    
    return {
      jobTitles: this.extractJobTitles(content),
      averageSalary: this.extractSalaryInfo(content),
      jobGrowth: this.extractGrowthInfo(content),
      keySkills: this.extractSkills(content),
      industryTrends: this.extractTrends(content),
      educationRequirements: this.extractEducationReqs(content),
      citations: citations
    };
  }

  private assessConfidence(content: string, citations: string[]): "high" | "medium" | "low" {
    // Simple confidence assessment based on citations and content
    if (citations.length >= 3 && content.length > 500) return "high";
    if (citations.length >= 1 && content.length > 200) return "medium";
    return "low";
  }

  // Helper methods for extracting specific information from responses
  private extractJobTitles(content: string): string[] {
    const matches = content.match(/(?:job titles?|positions?|roles?):\s*([^.]+)/gi);
    if (matches) {
      return matches[0].split(/,|;|\n/).map(title => title.trim()).filter(Boolean).slice(0, 7);
    }
    return [];
  }

  private extractSalaryInfo(content: string): string {
    const salaryMatch = content.match(/salary.*?(\$[\d,]+.*?\$[\d,]+|\$[\d,]+)/i);
    return salaryMatch ? salaryMatch[1] : "Salary information not available";
  }

  private extractGrowthInfo(content: string): string {
    const growthMatch = content.match(/growth.*?(\d+%.*?years?|\d+%|growing|declining|stable)/i);
    return growthMatch ? growthMatch[1] : "Growth information not available";
  }

  private extractSkills(content: string): string[] {
    const skillsMatch = content.match(/skills?.*?:([^.]+)/i);
    if (skillsMatch) {
      return skillsMatch[1].split(/,|;|\n/).map(skill => skill.trim()).filter(Boolean).slice(0, 8);
    }
    return [];
  }

  private extractTrends(content: string): string {
    const trendsMatch = content.match(/trends?.*?:([^.]+)/i);
    return trendsMatch ? trendsMatch[1].trim() : "Industry trend information not available";
  }

  private extractEducationReqs(content: string): string {
    const eduMatch = content.match(/education.*?requirements?.*?:([^.]+)/i);
    return eduMatch ? eduMatch[1].trim() : "Education requirement information not available";
  }
}

// Export singleton instance
export const perplexityService = new PerplexityService();

// Export types for use in other files
export type {
  PerplexityMessage,
  PerplexityRequest,
  PerplexityResponse,
  CourseRecommendationRequest,
  CourseRecommendation,
  CareerInsightRequest,
  CareerInsight,
  AcademicResearchRequest,
  AcademicResearchResponse
};