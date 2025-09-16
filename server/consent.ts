import { db } from './db';
import { FerpaAuditService } from './audit';
import { DataSecurityService } from './security';
import { 
  studentDataConsent,
  type InsertStudentDataConsent,
  type StudentDataConsent,
  type ConsentType,
  type AuthContext
} from '@shared/schema';
import { eq, and, desc, or } from 'drizzle-orm';
import { z } from 'zod';

/**
 * Student Data Consent Management Service
 * 
 * Manages student consent for AI data processing and other data sharing
 * activities as required by FERPA compliance regulations.
 */
export class StudentConsentService {
  
  /**
   * Request consent from student for AI data processing
   * @param request Consent request details
   * @returns Consent record ID
   */
  static async requestStudentConsent(request: {
    tenantId: string;
    studentId: string;
    consentType: ConsentType;
    purpose: string;
    dataTypes: string[];
    requestedBy: string;
    allowedServices: string[];
    processingLimitations?: string[];
    dataRetentionLimitDays?: number;
    expiresAt?: Date;
    ipAddress: string;
    sessionId?: string;
  }): Promise<{
    consentId: string;
    consentRequired: boolean;
    message: string;
  }> {
    try {
      // Check if there's already active consent
      const existingConsent = await this.getActiveConsent(
        request.tenantId,
        request.studentId,
        request.consentType
      );
      
      if (existingConsent && this.isConsentSufficient(existingConsent, request)) {
        return {
          consentId: existingConsent.id,
          consentRequired: false,
          message: 'Student already has sufficient consent for this activity'
        };
      }
      
      // Create new consent request
      const consentRecord: InsertStudentDataConsent = {
        tenantId: request.tenantId,
        studentId: request.studentId,
        consentType: request.consentType,
        purpose: request.purpose,
        dataTypes: request.dataTypes,
        consentGiven: false, // Initially false, will be updated when student responds
        consentMethod: 'web_request',
        allowedServices: request.allowedServices,
        processingLimitations: request.processingLimitations,
        dataRetentionLimitDays: request.dataRetentionLimitDays,
        expiresAt: request.expiresAt,
        createdBy: request.requestedBy,
        ipAddress: request.ipAddress,
        sessionId: request.sessionId
      };
      
      const [insertedConsent] = await db
        .insert(studentDataConsent)
        .values(consentRecord)
        .returning({ id: studentDataConsent.id });
      
      // Log consent request in audit trail
      await FerpaAuditService.logStudentRecordAccess({
        tenantId: request.tenantId,
        userId: request.requestedBy,
        userRole: 'system', // System-initiated consent request
        userEmail: 'system@ferpa-compliance',
        studentId: request.studentId,
        action: 'create',
        recordType: 'profile',
        recordId: insertedConsent.id,
        ipAddress: request.ipAddress,
        sessionId: request.sessionId,
        reason: `Consent requested for ${request.purpose}`,
        isAuthorized: true,
        authorizationSource: 'system_consent_request'
      });
      
      return {
        consentId: insertedConsent.id,
        consentRequired: true,
        message: 'Consent request created - student must provide consent before proceeding'
      };
      
    } catch (error) {
      console.error('Failed to request student consent:', error);
      throw new Error(`Consent request failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Record student's consent response
   * @param request Consent response details
   * @returns Updated consent record
   */
  static async recordConsentResponse(request: {
    consentId: string;
    studentId: string;
    tenantId: string;
    consentGiven: boolean;
    consentMethod: string;
    consentEvidence?: string;
    ipAddress: string;
    sessionId?: string;
  }): Promise<StudentDataConsent> {
    try {
      // Get the existing consent request
      const [existingConsent] = await db
        .select()
        .from(studentDataConsent)
        .where(
          and(
            eq(studentDataConsent.id, request.consentId),
            eq(studentDataConsent.tenantId, request.tenantId),
            eq(studentDataConsent.studentId, request.studentId)
          )
        );
      
      if (!existingConsent) {
        throw new Error('Consent request not found');
      }
      
      // Update consent record
      const [updatedConsent] = await db
        .update(studentDataConsent)
        .set({
          consentGiven: request.consentGiven,
          consentMethod: request.consentMethod,
          consentEvidence: request.consentEvidence,
          lastUpdated: new Date()
        })
        .where(eq(studentDataConsent.id, request.consentId))
        .returning();
      
      // Log consent response in audit trail
      await FerpaAuditService.logStudentRecordAccess({
        tenantId: request.tenantId,
        userId: request.studentId, // Student themselves providing consent
        userRole: 'student',
        userEmail: 'student@consent-response',
        studentId: request.studentId,
        action: 'update',
        recordType: 'profile',
        recordId: request.consentId,
        oldValues: { consentGiven: existingConsent.consentGiven },
        newValues: { consentGiven: request.consentGiven },
        ipAddress: request.ipAddress,
        sessionId: request.sessionId,
        reason: `Student ${request.consentGiven ? 'granted' : 'denied'} consent for ${existingConsent.purpose}`,
        isAuthorized: true,
        authorizationSource: 'student_self_service'
      });
      
      return updatedConsent;
      
    } catch (error) {
      console.error('Failed to record consent response:', error);
      throw new Error(`Consent response recording failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Check if student has given consent for a specific activity
   * @param tenantId Tenant ID
   * @param studentId Student ID
   * @param consentType Type of consent
   * @param purpose Specific purpose (optional)
   * @param requiredServices Services that need access (optional)
   * @returns Consent status and details
   */
  static async checkConsent(
    tenantId: string,
    studentId: string,
    consentType: ConsentType,
    purpose?: string,
    requiredServices?: string[]
  ): Promise<{
    hasConsent: boolean;
    consentRecord?: StudentDataConsent;
    limitations: string[];
    expiresAt?: Date;
    reason: string;
  }> {
    try {
      const activeConsent = await this.getActiveConsent(tenantId, studentId, consentType);
      
      if (!activeConsent) {
        return {
          hasConsent: false,
          limitations: [],
          reason: 'No active consent found for this activity'
        };
      }
      
      // Check if consent covers the specific purpose
      if (purpose && !activeConsent.purpose.toLowerCase().includes(purpose.toLowerCase())) {
        return {
          hasConsent: false,
          consentRecord: activeConsent,
          limitations: [],
          reason: 'Consent purpose does not match requested activity'
        };
      }
      
      // Check if consent covers required services
      if (requiredServices && activeConsent.allowedServices) {
        const unauthorizedServices = requiredServices.filter(
          service => !activeConsent.allowedServices!.includes(service)
        );
        
        if (unauthorizedServices.length > 0) {
          return {
            hasConsent: false,
            consentRecord: activeConsent,
            limitations: activeConsent.processingLimitations || [],
            reason: `Consent does not authorize services: ${unauthorizedServices.join(', ')}`
          };
        }
      }
      
      // Check if consent has expired
      if (activeConsent.expiresAt && new Date() > activeConsent.expiresAt) {
        return {
          hasConsent: false,
          consentRecord: activeConsent,
          limitations: [],
          reason: 'Consent has expired'
        };
      }
      
      return {
        hasConsent: true,
        consentRecord: activeConsent,
        limitations: activeConsent.processingLimitations || [],
        expiresAt: activeConsent.expiresAt || undefined,
        reason: 'Valid consent found'
      };
      
    } catch (error) {
      console.error('Failed to check consent:', error);
      return {
        hasConsent: false,
        limitations: [],
        reason: 'Error checking consent status'
      };
    }
  }
  
  /**
   * Withdraw student consent
   * @param request Withdrawal request details
   * @returns Withdrawal result
   */
  static async withdrawConsent(request: {
    tenantId: string;
    studentId: string;
    consentId: string;
    withdrawnBy: string;
    withdrawalReason: string;
    ipAddress: string;
    sessionId?: string;
  }): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      // Get the consent record
      const [existingConsent] = await db
        .select()
        .from(studentDataConsent)
        .where(
          and(
            eq(studentDataConsent.id, request.consentId),
            eq(studentDataConsent.tenantId, request.tenantId),
            eq(studentDataConsent.studentId, request.studentId)
          )
        );
      
      if (!existingConsent) {
        return {
          success: false,
          message: 'Consent record not found'
        };
      }
      
      if (existingConsent.withdrawn) {
        return {
          success: false,
          message: 'Consent has already been withdrawn'
        };
      }
      
      // Withdraw consent
      await db
        .update(studentDataConsent)
        .set({
          withdrawn: true,
          withdrawnAt: new Date(),
          withdrawnBy: request.withdrawnBy,
          withdrawalReason: request.withdrawalReason,
          lastUpdated: new Date()
        })
        .where(eq(studentDataConsent.id, request.consentId));
      
      // Log consent withdrawal in audit trail
      await FerpaAuditService.logStudentRecordAccess({
        tenantId: request.tenantId,
        userId: request.withdrawnBy,
        userRole: 'student',
        userEmail: 'student@consent-withdrawal',
        studentId: request.studentId,
        action: 'update',
        recordType: 'profile',
        recordId: request.consentId,
        oldValues: { withdrawn: false },
        newValues: { withdrawn: true, withdrawalReason: request.withdrawalReason },
        ipAddress: request.ipAddress,
        sessionId: request.sessionId,
        reason: `Student withdrew consent: ${request.withdrawalReason}`,
        isAuthorized: true,
        authorizationSource: 'student_self_service'
      });
      
      return {
        success: true,
        message: 'Consent successfully withdrawn'
      };
      
    } catch (error) {
      console.error('Failed to withdraw consent:', error);
      return {
        success: false,
        message: `Consent withdrawal failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
  
  /**
   * Get all consent records for a student
   * @param tenantId Tenant ID
   * @param studentId Student ID
   * @returns List of consent records
   */
  static async getStudentConsentHistory(
    tenantId: string,
    studentId: string
  ): Promise<StudentDataConsent[]> {
    try {
      return await db
        .select()
        .from(studentDataConsent)
        .where(
          and(
            eq(studentDataConsent.tenantId, tenantId),
            eq(studentDataConsent.studentId, studentId)
          )
        )
        .orderBy(desc(studentDataConsent.consentDate));
        
    } catch (error) {
      console.error('Failed to get student consent history:', error);
      return [];
    }
  }
  
  /**
   * Get active consent for specific type
   * @param tenantId Tenant ID
   * @param studentId Student ID
   * @param consentType Type of consent
   * @returns Active consent record or null
   */
  static async getActiveConsent(
    tenantId: string,
    studentId: string,
    consentType: ConsentType
  ): Promise<StudentDataConsent | null> {
    try {
      const [consent] = await db
        .select()
        .from(studentDataConsent)
        .where(
          and(
            eq(studentDataConsent.tenantId, tenantId),
            eq(studentDataConsent.studentId, studentId),
            eq(studentDataConsent.consentType, consentType),
            eq(studentDataConsent.consentGiven, true),
            eq(studentDataConsent.withdrawn, false)
          )
        )
        .orderBy(desc(studentDataConsent.consentDate))
        .limit(1);
      
      // Check if consent has expired
      if (consent && consent.expiresAt && new Date() > consent.expiresAt) {
        return null;
      }
      
      return consent || null;
      
    } catch (error) {
      console.error('Failed to get active consent:', error);
      return null;
    }
  }
  
  /**
   * Create default AI processing consent request for new students
   * @param studentId Student ID
   * @param tenantId Tenant ID
   * @param createdBy User who created the student
   * @param ipAddress IP address of the request
   * @returns Consent ID
   */
  static async createDefaultAiConsentRequest(
    studentId: string,
    tenantId: string,
    createdBy: string,
    ipAddress: string
  ): Promise<string> {
    try {
      const defaultConsent: InsertStudentDataConsent = {
        tenantId,
        studentId,
        consentType: 'ai_processing',
        purpose: 'AI-powered academic guidance and transcript analysis',
        dataTypes: ['transcript', 'grades', 'academic_progress'],
        consentGiven: false, // Student must explicitly consent
        consentMethod: 'system_default',
        allowedServices: ['perplexity', 'gemini'],
        processingLimitations: ['no_personal_information_retention', 'educational_purposes_only'],
        dataRetentionLimitDays: 30,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
        createdBy,
        ipAddress
      };
      
      const [inserted] = await db
        .insert(studentDataConsent)
        .values(defaultConsent)
        .returning({ id: studentDataConsent.id });
      
      return inserted.id;
      
    } catch (error) {
      console.error('Failed to create default AI consent request:', error);
      throw new Error(`Default consent creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Validate and sanitize data before AI processing
   * @param studentData Student data to process
   * @param consentRecord Active consent record
   * @returns Sanitized data and processing parameters
   */
  static async prepareDataForAiProcessing(
    studentData: any,
    consentRecord: StudentDataConsent
  ): Promise<{
    sanitizedData: any;
    processingParams: {
      allowedDataTypes: string[];
      retentionLimit: number;
      piiRedacted: boolean;
      processingLimitations: string[];
    };
    redactionReport: {
      originalSize: number;
      sanitizedSize: number;
      redactedFields: string[];
      redactionCount: number;
    };
  }> {
    try {
      // Validate data types against consent
      const allowedDataTypes = consentRecord.dataTypes;
      const sanitizedData = this.filterDataByType(studentData, allowedDataTypes);
      
      // Apply PII redaction
      const dataString = JSON.stringify(sanitizedData);
      const redactionResult = DataSecurityService.redactPII(dataString, 'standard');
      
      const finalData = JSON.parse(redactionResult.redactedText);
      
      return {
        sanitizedData: finalData,
        processingParams: {
          allowedDataTypes,
          retentionLimit: consentRecord.dataRetentionLimitDays || 30,
          piiRedacted: true,
          processingLimitations: consentRecord.processingLimitations || []
        },
        redactionReport: {
          originalSize: Buffer.byteLength(dataString, 'utf8'),
          sanitizedSize: Buffer.byteLength(redactionResult.redactedText, 'utf8'),
          redactedFields: redactionResult.redactedFields,
          redactionCount: redactionResult.redactionCount
        }
      };
      
    } catch (error) {
      console.error('Failed to prepare data for AI processing:', error);
      throw new Error(`Data preparation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  // Private helper methods
  
  private static isConsentSufficient(
    existingConsent: StudentDataConsent,
    request: any
  ): boolean {
    // Check if existing consent covers the new request
    const purposeMatch = existingConsent.purpose.toLowerCase().includes(request.purpose.toLowerCase());
    const dataTypesMatch = request.dataTypes.every((type: string) => 
      existingConsent.dataTypes.includes(type)
    );
    const servicesMatch = request.allowedServices.every((service: string) =>
      existingConsent.allowedServices?.includes(service)
    );
    
    return purposeMatch && dataTypesMatch && servicesMatch;
  }
  
  private static filterDataByType(data: any, allowedTypes: string[]): any {
    const filtered: any = {};
    
    // Map data fields to types
    const fieldTypeMap: Record<string, string> = {
      transcript: 'transcript',
      courses: 'transcript',
      grades: 'grades',
      gpa: 'grades',
      progress: 'academic_progress',
      requirements: 'academic_progress',
      firstName: 'personal_info',
      lastName: 'personal_info',
      email: 'personal_info',
      studentId: 'identifier',
      degreeLevel: 'academic_info',
      major: 'academic_info'
    };
    
    for (const [field, value] of Object.entries(data)) {
      const fieldType = fieldTypeMap[field] || 'other';
      if (allowedTypes.includes(fieldType)) {
        filtered[field] = value;
      }
    }
    
    return filtered;
  }
}

/**
 * Consent validation schemas
 */
export const consentRequestSchema = z.object({
  consentType: z.enum(['ai_processing', 'data_sharing', 'research', 'marketing', 'analytics']),
  purpose: z.string().min(10).max(500),
  dataTypes: z.array(z.string()).min(1).max(20),
  allowedServices: z.array(z.string()).min(1).max(10),
  processingLimitations: z.array(z.string()).optional(),
  dataRetentionLimitDays: z.number().min(1).max(2555).optional(), // Max ~7 years
  expiresAt: z.date().optional()
});

export const consentResponseSchema = z.object({
  consentId: z.string().uuid(),
  consentGiven: z.boolean(),
  consentMethod: z.enum(['web_form', 'verbal', 'written', 'electronic_signature']),
  consentEvidence: z.string().optional()
});

export const consentWithdrawalSchema = z.object({
  consentId: z.string().uuid(),
  withdrawalReason: z.string().min(5).max(500)
});

/**
 * Middleware for checking AI processing consent
 */
export function requireAiProcessingConsent(purpose: string, requiredServices: string[]) {
  return async (req: any, res: any, next: any) => {
    try {
      const authContext: AuthContext = req.authContext;
      const studentId = req.params.studentId || req.body.studentId;
      
      if (!authContext || !studentId) {
        return res.status(400).json({
          error: 'MISSING_CONTEXT',
          message: 'Authentication context and student ID are required'
        });
      }
      
      // Check consent
      const consentCheck = await StudentConsentService.checkConsent(
        authContext.tenantId,
        studentId,
        'ai_processing',
        purpose,
        requiredServices
      );
      
      if (!consentCheck.hasConsent) {
        return res.status(403).json({
          error: 'AI_PROCESSING_CONSENT_REQUIRED',
          message: consentCheck.reason,
          consentRequired: true,
          consentType: 'ai_processing',
          purpose,
          requiredServices
        });
      }
      
      // Attach consent information to request for use in handlers
      req.consentRecord = consentCheck.consentRecord;
      req.processingLimitations = consentCheck.limitations;
      
      next();
      
    } catch (error) {
      console.error('Consent check middleware error:', error);
      return res.status(500).json({
        error: 'CONSENT_CHECK_FAILED',
        message: 'Failed to verify AI processing consent'
      });
    }
  };
}