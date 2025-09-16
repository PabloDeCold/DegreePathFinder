import { createHash } from 'crypto';
import { db } from './db';
import { 
  studentRecordAuditLog, 
  aiDataProcessingLog, 
  fileUploadAuditLog, 
  securityIncidentLog,
  studentDataConsent,
  complianceReports,
  type InsertStudentRecordAuditLog,
  type InsertAiDataProcessingLog,
  type InsertFileUploadAuditLog,
  type InsertSecurityIncidentLog,
  type InsertStudentDataConsent,
  type InsertComplianceReport,
  type FerpaAuditEvent,
  type AuditAction,
  type StudentRecordType,
  type AiServiceType,
  type IncidentSeverity,
  type ConsentType,
  type AuthContext
} from '@shared/schema';
import { desc, eq, and, gte, lte, count, sql } from 'drizzle-orm';

/**
 * FERPA Compliance Audit Logging Service
 * 
 * This service provides comprehensive, immutable audit logging for all student
 * educational record access as required by FERPA regulations. Every interaction
 * with student data is logged with tamper-evident checksums.
 */
export class FerpaAuditService {
  
  // Cache for last audit entry checksum per tenant (for performance)
  private static checksumCache = new Map<string, string>();
  
  /**
   * Log student record access event (FERPA required)
   * Creates an immutable audit trail entry with tamper detection
   */
  static async logStudentRecordAccess(event: FerpaAuditEvent): Promise<string> {
    try {
      // Get previous audit entry checksum for chain verification
      const previousChecksum = await this.getLastAuditChecksum(event.tenantId);
      
      // Create audit entry
      const auditEntry: InsertStudentRecordAuditLog = {
        tenantId: event.tenantId,
        userId: event.userId,
        userRole: event.userRole,
        userEmail: event.userEmail,
        studentId: event.studentId,
        studentRecordType: event.recordType,
        action: event.action,
        recordId: event.recordId,
        ipAddress: event.ipAddress,
        userAgent: event.userAgent,
        sessionId: event.sessionId,
        requestPath: event.requestPath,
        httpMethod: event.httpMethod,
        fieldsAccessed: event.fieldsAccessed,
        oldValues: event.oldValues,
        newValues: event.newValues,
        reason: event.reason,
        checksumPrevious: previousChecksum,
        checksumCurrent: '', // Will be calculated below
        isAuthorized: event.isAuthorized,
        authorizationSource: event.authorizationSource,
        complianceFlags: event.complianceFlags
      };
      
      // Calculate tamper-evident checksum for this entry
      auditEntry.checksumCurrent = this.calculateAuditChecksum(auditEntry, previousChecksum);
      
      // Insert audit entry into database
      const [insertedEntry] = await db
        .insert(studentRecordAuditLog)
        .values(auditEntry)
        .returning({ id: studentRecordAuditLog.id });
      
      // Update checksum cache
      this.checksumCache.set(event.tenantId, auditEntry.checksumCurrent);
      
      // If this is unauthorized access, create security incident
      if (!event.isAuthorized) {
        await this.logSecurityIncident({
          tenantId: event.tenantId,
          incidentType: 'unauthorized_access',
          severity: 'high',
          description: `Unauthorized access attempt to ${event.recordType} for student ${event.studentId} by user ${event.userId}`,
          detectionMethod: 'automated',
          sourceIpAddress: event.ipAddress,
          affectedStudentId: event.studentId,
          affectedUserId: event.userId,
          affectedRecords: [event.recordId].filter(Boolean) as string[]
        });
      }
      
      return insertedEntry.id;
      
    } catch (error) {
      console.error('Failed to log student record access:', error);
      
      // Log audit system failure as security incident
      await this.logSecurityIncident({
        tenantId: event.tenantId,
        incidentType: 'system_failure',
        severity: 'critical',
        description: `Audit logging system failure: ${error instanceof Error ? error.message : 'Unknown error'}`,
        detectionMethod: 'automated',
        sourceIpAddress: event.ipAddress,
        affectedStudentId: event.studentId
      }).catch(console.error);
      
      throw new Error(`Audit logging failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Log AI service data processing with consent verification
   */
  static async logAiDataProcessing(request: {
    tenantId: string;
    studentId: string;
    userId: string;
    aiService: AiServiceType;
    processingPurpose: string;
    dataTypes: string[];
    requestId: string;
    ipAddress: string;
    inputDataSizeBytes?: number;
    outputDataSizeBytes?: number;
    processingDurationMs?: number;
    success: boolean;
    errorMessage?: string;
    serviceEndpoint?: string;
    piiRedacted?: boolean;
  }): Promise<string> {
    try {
      // Check if student has given consent for this type of AI processing
      const consent = await this.getActiveConsent(
        request.tenantId, 
        request.studentId, 
        'ai_processing'
      );
      
      if (!consent && request.success) {
        // Log as potential compliance violation
        await this.logSecurityIncident({
          tenantId: request.tenantId,
          incidentType: 'compliance_violation',
          severity: 'medium',
          description: `AI processing of student data without explicit consent: ${request.aiService} for student ${request.studentId}`,
          detectionMethod: 'automated',
          affectedStudentId: request.studentId,
          affectedUserId: request.userId,
          sourceIpAddress: request.ipAddress
        });
      }
      
      const aiLog: InsertAiDataProcessingLog = {
        tenantId: request.tenantId,
        studentId: request.studentId,
        consentGiven: !!consent,
        consentTimestamp: consent?.consentDate || null,
        consentExpiresAt: consent?.expiresAt || null,
        aiService: request.aiService,
        serviceEndpoint: request.serviceEndpoint,
        processingPurpose: request.processingPurpose,
        dataTypes: request.dataTypes,
        piiRedacted: request.piiRedacted ?? true,
        dataRetentionPeriod: this.getAiServiceRetentionPeriod(request.aiService),
        requestId: request.requestId,
        processedBy: request.userId,
        ipAddress: request.ipAddress,
        inputDataSizeBytes: request.inputDataSizeBytes,
        outputDataSizeBytes: request.outputDataSizeBytes,
        processingDurationMs: request.processingDurationMs,
        success: request.success,
        errorMessage: request.errorMessage
      };
      
      const [insertedLog] = await db
        .insert(aiDataProcessingLog)
        .values(aiLog)
        .returning({ id: aiDataProcessingLog.id });
      
      return insertedLog.id;
      
    } catch (error) {
      console.error('Failed to log AI data processing:', error);
      throw new Error(`AI processing audit failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Log file upload security audit
   */
  static async logFileUpload(request: {
    tenantId: string;
    studentId: string;
    uploadedBy: string;
    fileName: string;
    originalFileName: string;
    fileSize: number;
    mimeType: string;
    fileTypeValidated: boolean;
    contentValidated: boolean;
    uploadStatus: string;
    ipAddress: string;
    userAgent?: string;
    sessionId?: string;
    storageLocation?: string;
    encryptionStatus?: string;
    scheduledDeletion?: Date;
  }): Promise<string> {
    try {
      const fileLog: InsertFileUploadAuditLog = {
        tenantId: request.tenantId,
        studentId: request.studentId,
        uploadedBy: request.uploadedBy,
        fileName: request.fileName,
        originalFileName: request.originalFileName,
        fileSize: request.fileSize,
        mimeType: request.mimeType,
        fileTypeValidated: request.fileTypeValidated,
        virusScanPassed: true, // TODO: Integrate with virus scanning service
        contentValidated: request.contentValidated,
        encryptionStatus: request.encryptionStatus,
        uploadStatus: request.uploadStatus,
        storageLocation: request.storageLocation,
        retentionPolicy: this.getFileRetentionPolicy(request.mimeType),
        ipAddress: request.ipAddress,
        userAgent: request.userAgent,
        sessionId: request.sessionId,
        scheduledDeletion: request.scheduledDeletion
      };
      
      const [insertedLog] = await db
        .insert(fileUploadAuditLog)
        .values(fileLog)
        .returning({ id: fileUploadAuditLog.id });
      
      // Check for security concerns
      if (!request.fileTypeValidated || !request.contentValidated) {
        await this.logSecurityIncident({
          tenantId: request.tenantId,
          incidentType: 'suspicious_activity',
          severity: 'medium',
          description: `File upload failed validation: ${request.originalFileName} by user ${request.uploadedBy}`,
          detectionMethod: 'automated',
          sourceIpAddress: request.ipAddress,
          affectedStudentId: request.studentId,
          affectedUserId: request.uploadedBy
        });
      }
      
      return insertedLog.id;
      
    } catch (error) {
      console.error('Failed to log file upload:', error);
      throw new Error(`File upload audit failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Log security incident
   */
  static async logSecurityIncident(incident: {
    tenantId: string;
    incidentType: string;
    severity: IncidentSeverity;
    description: string;
    detectionMethod: string;
    sourceIpAddress?: string;
    userAgent?: string;
    affectedUserId?: string;
    affectedStudentId?: string;
    affectedRecords?: string[];
  }): Promise<string> {
    try {
      const incidentLog: InsertSecurityIncidentLog = {
        tenantId: incident.tenantId,
        incidentType: incident.incidentType,
        severity: incident.severity,
        description: incident.description,
        detectionMethod: incident.detectionMethod,
        sourceIpAddress: incident.sourceIpAddress,
        userAgent: incident.userAgent,
        affectedUserId: incident.affectedUserId,
        affectedStudentId: incident.affectedStudentId,
        affectedRecords: incident.affectedRecords
      };
      
      const [insertedIncident] = await db
        .insert(securityIncidentLog)
        .values(incidentLog)
        .returning({ id: securityIncidentLog.id });
      
      // For critical incidents, consider immediate notification
      if (incident.severity === 'critical') {
        console.error(`CRITICAL SECURITY INCIDENT: ${incident.description}`, {
          tenantId: incident.tenantId,
          incidentId: insertedIncident.id,
          sourceIp: incident.sourceIpAddress
        });
        // TODO: Integrate with alerting system for critical incidents
      }
      
      return insertedIncident.id;
      
    } catch (error) {
      console.error('Failed to log security incident:', error);
      // Don't throw here to prevent cascade failures
      return '';
    }
  }
  
  /**
   * Record student consent for data processing
   */
  static async recordStudentConsent(consent: {
    tenantId: string;
    studentId: string;
    consentType: ConsentType;
    purpose: string;
    dataTypes: string[];
    consentGiven: boolean;
    consentMethod: string;
    allowedServices?: string[];
    processingLimitations?: string[];
    dataRetentionLimitDays?: number;
    expiresAt?: Date;
    createdBy: string;
    ipAddress: string;
    sessionId?: string;
  }): Promise<string> {
    try {
      const consentRecord: InsertStudentDataConsent = {
        tenantId: consent.tenantId,
        studentId: consent.studentId,
        consentType: consent.consentType,
        purpose: consent.purpose,
        dataTypes: consent.dataTypes,
        consentGiven: consent.consentGiven,
        consentMethod: consent.consentMethod,
        allowedServices: consent.allowedServices,
        processingLimitations: consent.processingLimitations,
        dataRetentionLimitDays: consent.dataRetentionLimitDays,
        expiresAt: consent.expiresAt,
        createdBy: consent.createdBy,
        ipAddress: consent.ipAddress,
        sessionId: consent.sessionId
      };
      
      const [insertedConsent] = await db
        .insert(studentDataConsent)
        .values(consentRecord)
        .returning({ id: studentDataConsent.id });
      
      // Log consent action in audit trail
      await this.logStudentRecordAccess({
        tenantId: consent.tenantId,
        userId: consent.createdBy,
        userRole: 'student', // Usually students manage their own consent
        userEmail: '', // Will be filled by calling code
        studentId: consent.studentId,
        action: consent.consentGiven ? 'create' : 'update',
        recordType: 'profile',
        recordId: insertedConsent.id,
        ipAddress: consent.ipAddress,
        sessionId: consent.sessionId,
        reason: `Data processing consent ${consent.consentGiven ? 'granted' : 'withdrawn'} for ${consent.purpose}`,
        isAuthorized: true,
        authorizationSource: 'student_self_service'
      });
      
      return insertedConsent.id;
      
    } catch (error) {
      console.error('Failed to record student consent:', error);
      throw new Error(`Consent recording failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Get active consent for student and consent type
   */
  static async getActiveConsent(
    tenantId: string, 
    studentId: string, 
    consentType: ConsentType
  ): Promise<any> {
    try {
      const consent = await db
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
      
      const activeConsent = consent[0];
      
      // Check if consent has expired
      if (activeConsent?.expiresAt && new Date() > activeConsent.expiresAt) {
        return null;
      }
      
      return activeConsent;
      
    } catch (error) {
      console.error('Failed to get active consent:', error);
      return null;
    }
  }
  
  /**
   * Generate compliance report
   */
  static async generateComplianceReport(request: {
    tenantId: string;
    reportType: string;
    title: string;
    description?: string;
    periodStart: Date;
    periodEnd: Date;
    generatedBy: string;
    filters?: any;
  }): Promise<string> {
    try {
      let reportData: any = {};
      let recordCount = 0;
      
      // Generate different types of reports
      switch (request.reportType) {
        case 'ferpa_audit':
          reportData = await this.generateFerpaAuditReport(
            request.tenantId, 
            request.periodStart, 
            request.periodEnd
          );
          recordCount = reportData.totalRecords || 0;
          break;
          
        case 'access_summary':
          reportData = await this.generateAccessSummaryReport(
            request.tenantId, 
            request.periodStart, 
            request.periodEnd
          );
          recordCount = reportData.totalAccesses || 0;
          break;
          
        case 'incident_report':
          reportData = await this.generateIncidentReport(
            request.tenantId, 
            request.periodStart, 
            request.periodEnd
          );
          recordCount = reportData.totalIncidents || 0;
          break;
          
        default:
          throw new Error(`Unknown report type: ${request.reportType}`);
      }
      
      const report: InsertComplianceReport = {
        tenantId: request.tenantId,
        reportType: request.reportType,
        title: request.title,
        description: request.description,
        reportPeriodStart: request.periodStart,
        reportPeriodEnd: request.periodEnd,
        generatedBy: request.generatedBy,
        generationParameters: request.filters,
        recordCount,
        reportData,
        reportSummary: this.generateReportSummary(reportData, request.reportType)
      };
      
      const [insertedReport] = await db
        .insert(complianceReports)
        .values(report)
        .returning({ id: complianceReports.id });
      
      return insertedReport.id;
      
    } catch (error) {
      console.error('Failed to generate compliance report:', error);
      throw new Error(`Report generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Verify audit chain integrity
   */
  static async verifyAuditChainIntegrity(tenantId: string): Promise<{
    isValid: boolean;
    totalEntries: number;
    invalidEntries: string[];
    lastVerifiedEntry?: string;
  }> {
    try {
      const auditEntries = await db
        .select()
        .from(studentRecordAuditLog)
        .where(eq(studentRecordAuditLog.tenantId, tenantId))
        .orderBy(studentRecordAuditLog.timestamp);
      
      const result = {
        isValid: true,
        totalEntries: auditEntries.length,
        invalidEntries: [] as string[],
        lastVerifiedEntry: undefined as string | undefined
      };
      
      let previousChecksum = '';
      
      for (const entry of auditEntries) {
        // Verify checksum chain
        const expectedChecksum = this.calculateAuditChecksum({
          ...entry,
          checksumCurrent: ''
        }, previousChecksum);
        
        if (entry.checksumCurrent !== expectedChecksum) {
          result.isValid = false;
          result.invalidEntries.push(entry.id);
        } else {
          result.lastVerifiedEntry = entry.id;
        }
        
        previousChecksum = entry.checksumCurrent;
      }
      
      return result;
      
    } catch (error) {
      console.error('Failed to verify audit chain integrity:', error);
      throw new Error(`Audit verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  // Private helper methods
  
  private static async getLastAuditChecksum(tenantId: string): Promise<string> {
    // Check cache first
    if (this.checksumCache.has(tenantId)) {
      return this.checksumCache.get(tenantId)!;
    }
    
    // Query database for last checksum
    const lastEntry = await db
      .select({ checksum: studentRecordAuditLog.checksumCurrent })
      .from(studentRecordAuditLog)
      .where(eq(studentRecordAuditLog.tenantId, tenantId))
      .orderBy(desc(studentRecordAuditLog.timestamp))
      .limit(1);
    
    const checksum = lastEntry[0]?.checksum || '';
    this.checksumCache.set(tenantId, checksum);
    
    return checksum;
  }
  
  private static calculateAuditChecksum(
    entry: Omit<InsertStudentRecordAuditLog, 'checksumCurrent'>, 
    previousChecksum: string
  ): string {
    // Create deterministic string representation
    const entryString = JSON.stringify({
      tenantId: entry.tenantId,
      userId: entry.userId,
      studentId: entry.studentId,
      action: entry.action,
      recordType: entry.studentRecordType,
      recordId: entry.recordId,
      timestamp: new Date().toISOString(),
      ipAddress: entry.ipAddress,
      previousChecksum
    });
    
    return createHash('sha256')
      .update(entryString)
      .digest('hex');
  }
  
  private static getAiServiceRetentionPeriod(service: AiServiceType): string {
    // AI service data retention policies
    const retentionPolicies = {
      perplexity: '30_days',
      gemini: '0_days', // Google processes but doesn't retain
      custom_ai: '7_days'
    };
    
    return retentionPolicies[service] || '30_days';
  }
  
  private static getFileRetentionPolicy(mimeType: string): string {
    // File retention based on type
    if (mimeType.includes('pdf') || mimeType.includes('image')) {
      return '7_years'; // FERPA requires 7 years for academic records
    }
    return '1_year';
  }
  
  private static async generateFerpaAuditReport(
    tenantId: string, 
    startDate: Date, 
    endDate: Date
  ): Promise<any> {
    const auditData = await db
      .select()
      .from(studentRecordAuditLog)
      .where(
        and(
          eq(studentRecordAuditLog.tenantId, tenantId),
          gte(studentRecordAuditLog.timestamp, startDate),
          lte(studentRecordAuditLog.timestamp, endDate)
        )
      )
      .orderBy(desc(studentRecordAuditLog.timestamp));
    
    return {
      totalRecords: auditData.length,
      accessByUser: this.groupBy(auditData, 'userId'),
      accessByStudent: this.groupBy(auditData, 'studentId'),
      accessByType: this.groupBy(auditData, 'studentRecordType'),
      unauthorizedAccesses: auditData.filter(a => !a.isAuthorized),
      timeDistribution: this.analyzeTimeDistribution(auditData),
      entries: auditData
    };
  }
  
  private static async generateAccessSummaryReport(
    tenantId: string, 
    startDate: Date, 
    endDate: Date
  ): Promise<any> {
    const [accessCount] = await db
      .select({ count: count() })
      .from(studentRecordAuditLog)
      .where(
        and(
          eq(studentRecordAuditLog.tenantId, tenantId),
          gte(studentRecordAuditLog.timestamp, startDate),
          lte(studentRecordAuditLog.timestamp, endDate)
        )
      );
    
    return {
      totalAccesses: accessCount.count,
      period: { start: startDate, end: endDate },
      // Additional summary statistics would be calculated here
    };
  }
  
  private static async generateIncidentReport(
    tenantId: string, 
    startDate: Date, 
    endDate: Date
  ): Promise<any> {
    const incidents = await db
      .select()
      .from(securityIncidentLog)
      .where(
        and(
          eq(securityIncidentLog.tenantId, tenantId),
          gte(securityIncidentLog.detectedAt, startDate),
          lte(securityIncidentLog.detectedAt, endDate)
        )
      )
      .orderBy(desc(securityIncidentLog.detectedAt));
    
    return {
      totalIncidents: incidents.length,
      incidentsBySeverity: this.groupBy(incidents, 'severity'),
      incidentsByType: this.groupBy(incidents, 'incidentType'),
      openIncidents: incidents.filter(i => i.status === 'open'),
      resolvedIncidents: incidents.filter(i => i.status === 'resolved'),
      incidents
    };
  }
  
  private static generateReportSummary(reportData: any, reportType: string): any {
    // Generate executive summary based on report type
    switch (reportType) {
      case 'ferpa_audit':
        return {
          totalAccesses: reportData.totalRecords,
          uniqueUsers: Object.keys(reportData.accessByUser || {}).length,
          uniqueStudents: Object.keys(reportData.accessByStudent || {}).length,
          unauthorizedAttempts: reportData.unauthorizedAccesses?.length || 0,
          complianceStatus: reportData.unauthorizedAccesses?.length === 0 ? 'compliant' : 'violations_detected'
        };
      default:
        return {};
    }
  }
  
  private static groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
    return array.reduce((groups, item) => {
      const group = String(item[key]);
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(item);
      return groups;
    }, {} as Record<string, T[]>);
  }
  
  private static analyzeTimeDistribution(auditData: any[]): any {
    // Analyze access patterns by time of day, day of week, etc.
    const hourlyDistribution = new Array(24).fill(0);
    
    auditData.forEach(entry => {
      const hour = new Date(entry.timestamp).getHours();
      hourlyDistribution[hour]++;
    });
    
    return {
      hourlyDistribution,
      peakHour: hourlyDistribution.indexOf(Math.max(...hourlyDistribution)),
      // Additional time analysis would be added here
    };
  }
}

/**
 * Middleware factory for automatic audit logging
 */
export function createAuditMiddleware(recordType: StudentRecordType, action: AuditAction) {
  return async (req: any, res: any, next: any) => {
    try {
      const authContext: AuthContext = req.authContext;
      const studentId = req.params.studentId || req.body.studentId;
      
      if (authContext && studentId) {
        // Log the access
        await FerpaAuditService.logStudentRecordAccess({
          tenantId: authContext.tenantId,
          userId: authContext.userId,
          userRole: authContext.role,
          userEmail: req.authContext.userEmail || 'unknown',
          studentId,
          action,
          recordType,
          recordId: req.params.id || req.body.id,
          ipAddress: req.ip || req.connection.remoteAddress || 'unknown',
          userAgent: req.get('User-Agent'),
          sessionId: req.sessionID,
          requestPath: req.path,
          httpMethod: req.method,
          isAuthorized: true, // If middleware is reached, it's authorized
          authorizationSource: 'rbac'
        });
      }
      
      next();
    } catch (error) {
      console.error('Audit middleware error:', error);
      // Don't block the request, but log the failure
      next();
    }
  };
}