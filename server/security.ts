import { createCipheriv, createDecipheriv, randomBytes, createHash, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import { z } from 'zod';

/**
 * Data Security Service for FERPA Compliance
 * 
 * Provides encryption, decryption, data validation, and security utilities
 * for protecting student educational records and sensitive information.
 */
export class DataSecurityService {
  
  // Encryption configuration
  private static readonly ENCRYPTION_ALGORITHM = 'aes-256-gcm';
  private static readonly KEY_LENGTH = 32; // 256 bits
  private static readonly IV_LENGTH = 16; // 128 bits
  private static readonly TAG_LENGTH = 16; // 128 bits
  private static readonly SALT_LENGTH = 32; // 256 bits
  
  // Get encryption key from environment (should be 64 hex characters)
  private static readonly ENCRYPTION_KEY = process.env.STUDENT_DATA_ENCRYPTION_KEY || 
    this.generateEncryptionKey(); // Generate a key if none provided (dev only)
  
  /**
   * Encrypt sensitive student data
   * @param data - Data to encrypt (string or object)
   * @param context - Context information for audit trail
   * @returns Encrypted data with metadata
   */
  static encryptStudentData(
    data: string | object, 
    context?: { studentId?: string; dataType?: string }
  ): {
    encryptedData: string;
    metadata: {
      algorithm: string;
      keyId: string;
      timestamp: string;
      dataType?: string;
      checksum: string;
    };
  } {
    try {
      // Convert object to string if needed
      const dataString = typeof data === 'string' ? data : JSON.stringify(data);
      
      // Generate random IV for this encryption
      const iv = randomBytes(this.IV_LENGTH);
      
      // Create cipher
      const cipher = createCipheriv(this.ENCRYPTION_ALGORITHM, Buffer.from(this.ENCRYPTION_KEY, 'hex'), iv);
      
      // Encrypt the data
      let encrypted = cipher.update(dataString, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      // Get the authentication tag
      const tag = cipher.getAuthTag();
      
      // Combine IV + encrypted data + tag
      const encryptedData = iv.toString('hex') + encrypted + tag.toString('hex');
      
      // Generate checksum for integrity verification
      const checksum = createHash('sha256')
        .update(dataString)
        .digest('hex');
      
      return {
        encryptedData,
        metadata: {
          algorithm: this.ENCRYPTION_ALGORITHM,
          keyId: this.getKeyId(),
          timestamp: new Date().toISOString(),
          dataType: context?.dataType,
          checksum
        }
      };
      
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error(`Data encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Decrypt sensitive student data
   * @param encryptedData - Encrypted data string
   * @param metadata - Encryption metadata
   * @param verifyChecksum - Whether to verify data integrity
   * @returns Decrypted data
   */
  static decryptStudentData(
    encryptedData: string, 
    metadata: any, 
    verifyChecksum: boolean = true
  ): string {
    try {
      // Validate metadata
      if (metadata.algorithm !== this.ENCRYPTION_ALGORITHM) {
        throw new Error(`Unsupported encryption algorithm: ${metadata.algorithm}`);
      }
      
      // Extract IV, encrypted data, and tag
      const iv = Buffer.from(encryptedData.slice(0, this.IV_LENGTH * 2), 'hex');
      const tag = Buffer.from(encryptedData.slice(-this.TAG_LENGTH * 2), 'hex');
      const encrypted = encryptedData.slice(this.IV_LENGTH * 2, -this.TAG_LENGTH * 2);
      
      // Create decipher with explicit auth tag length for GCM security
      const decipher = createDecipheriv(this.ENCRYPTION_ALGORITHM, Buffer.from(this.ENCRYPTION_KEY, 'hex'), iv, { authTagLength: this.TAG_LENGTH });
      decipher.setAuthTag(tag);
      
      // Decrypt the data
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      // Verify checksum if requested
      if (verifyChecksum && metadata.checksum) {
        const calculatedChecksum = createHash('sha256')
          .update(decrypted)
          .digest('hex');
          
        if (!timingSafeEqual(Buffer.from(metadata.checksum, 'hex'), Buffer.from(calculatedChecksum, 'hex'))) {
          throw new Error('Data integrity verification failed - checksum mismatch');
        }
      }
      
      return decrypted;
      
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error(`Data decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Redact personally identifiable information (PII) from text
   * @param text - Text containing potential PII
   * @param redactionLevel - Level of redaction (basic, standard, strict)
   * @returns Text with PII redacted
   */
  static redactPII(text: string, redactionLevel: 'basic' | 'standard' | 'strict' = 'standard'): {
    redactedText: string;
    redactionCount: number;
    redactedFields: string[];
  } {
    let redactedText = text;
    let redactionCount = 0;
    const redactedFields: string[] = [];
    
    const redactionPatterns = {
      basic: [
        // Social Security Numbers
        { pattern: /\b\d{3}-\d{2}-\d{4}\b/g, replacement: '[SSN-REDACTED]', field: 'ssn' },
        { pattern: /\b\d{9}\b/g, replacement: '[SSN-REDACTED]', field: 'ssn' },
        
        // Credit Card Numbers
        { pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, replacement: '[CARD-REDACTED]', field: 'credit_card' },
      ],
      
      standard: [
        // All basic patterns plus:
        // Email addresses
        { pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, replacement: '[EMAIL-REDACTED]', field: 'email' },
        
        // Phone numbers
        { pattern: /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, replacement: '[PHONE-REDACTED]', field: 'phone' },
        { pattern: /\(\d{3}\)\s?\d{3}[-.]?\d{4}/g, replacement: '[PHONE-REDACTED]', field: 'phone' },
        
        // Addresses (basic pattern)
        { pattern: /\b\d+\s+[A-Za-z\s]+(?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Boulevard|Blvd)\b/gi, replacement: '[ADDRESS-REDACTED]', field: 'address' },
        
        // Student ID patterns
        { pattern: /\b[A-Z]{1,3}\d{6,9}\b/g, replacement: '[STUDENT-ID-REDACTED]', field: 'student_id' },
      ],
      
      strict: [
        // All standard patterns plus:
        // Names (common patterns)
        { pattern: /\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/g, replacement: '[NAME-REDACTED]', field: 'name' },
        
        // Dates of birth
        { pattern: /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g, replacement: '[DOB-REDACTED]', field: 'date_of_birth' },
        { pattern: /\b\d{1,2}-\d{1,2}-\d{2,4}\b/g, replacement: '[DOB-REDACTED]', field: 'date_of_birth' },
        
        // Account numbers
        { pattern: /\b\d{8,20}\b/g, replacement: '[ACCOUNT-REDACTED]', field: 'account_number' },
      ]
    };
    
    // Apply patterns based on redaction level
    const patterns = [
      ...redactionPatterns.basic,
      ...(redactionLevel === 'standard' || redactionLevel === 'strict' ? redactionPatterns.standard : []),
      ...(redactionLevel === 'strict' ? redactionPatterns.strict : [])
    ];
    
    for (const { pattern, replacement, field } of patterns) {
      const matches = redactedText.match(pattern);
      if (matches) {
        redactedText = redactedText.replace(pattern, replacement);
        redactionCount += matches.length;
        if (!redactedFields.includes(field)) {
          redactedFields.push(field);
        }
      }
    }
    
    return {
      redactedText,
      redactionCount,
      redactedFields
    };
  }
  
  /**
   * Validate student data for security and compliance
   * @param data - Student data to validate
   * @param context - Validation context
   * @returns Validation result
   */
  static validateStudentData(data: any, context: {
    dataType: string;
    source: string;
    userId: string;
    tenantId: string;
  }): {
    isValid: boolean;
    warnings: string[];
    errors: string[];
    sanitizedData: any;
    securityFlags: string[];
  } {
    const result = {
      isValid: true,
      warnings: [] as string[],
      errors: [] as string[],
      sanitizedData: { ...data },
      securityFlags: [] as string[]
    };
    
    try {
      // Check for potential injection attacks
      if (this.containsSqlInjection(JSON.stringify(data))) {
        result.errors.push('Potential SQL injection detected');
        result.securityFlags.push('sql_injection_attempt');
        result.isValid = false;
      }
      
      if (this.containsXssAttempt(JSON.stringify(data))) {
        result.errors.push('Potential XSS attack detected');
        result.securityFlags.push('xss_attempt');
        result.isValid = false;
      }
      
      // Validate data size
      const dataSize = Buffer.byteLength(JSON.stringify(data), 'utf8');
      if (dataSize > 10 * 1024 * 1024) { // 10MB limit
        result.errors.push('Data size exceeds maximum allowed limit');
        result.isValid = false;
      }
      
      // Check for excessive PII
      const piiCheck = this.redactPII(JSON.stringify(data), 'standard');
      if (piiCheck.redactionCount > 20) {
        result.warnings.push('High volume of PII detected - consider data minimization');
        result.securityFlags.push('high_pii_volume');
      }
      
      // Sanitize data
      result.sanitizedData = this.sanitizeStudentData(data);
      
      // Validate specific data types
      switch (context.dataType) {
        case 'transcript':
          this.validateTranscriptData(data, result);
          break;
        case 'grades':
          this.validateGradeData(data, result);
          break;
        case 'personal_info':
          this.validatePersonalInfo(data, result);
          break;
      }
      
    } catch (error) {
      result.errors.push(`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      result.isValid = false;
    }
    
    return result;
  }
  
  /**
   * Secure file validation and processing
   * @param filePath - Path to uploaded file
   * @param options - Validation options
   * @returns Validation result
   */
  static async validateUploadedFile(filePath: string, options: {
    allowedTypes: string[];
    maxSizeBytes: number;
    scanContent: boolean;
    studentId: string;
    uploadedBy: string;
  }): Promise<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
    fileInfo: {
      size: number;
      type: string;
      name: string;
      checksum: string;
    };
    securityFlags: string[];
  }> {
    const result = {
      isValid: true,
      errors: [] as string[],
      warnings: [] as string[],
      fileInfo: {
        size: 0,
        type: '',
        name: path.basename(filePath),
        checksum: ''
      },
      securityFlags: [] as string[]
    };
    
    try {
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        result.errors.push('File does not exist');
        result.isValid = false;
        return result;
      }
      
      // Get file stats
      const stats = fs.statSync(filePath);
      result.fileInfo.size = stats.size;
      
      // Check file size
      if (stats.size > options.maxSizeBytes) {
        result.errors.push(`File size ${stats.size} exceeds maximum allowed ${options.maxSizeBytes} bytes`);
        result.isValid = false;
      }
      
      if (stats.size === 0) {
        result.errors.push('File is empty');
        result.isValid = false;
      }
      
      // Calculate file checksum
      result.fileInfo.checksum = await this.calculateFileChecksum(filePath);
      
      // Detect file type
      result.fileInfo.type = await this.detectFileType(filePath);
      
      // Validate file type
      if (!options.allowedTypes.includes(result.fileInfo.type)) {
        result.errors.push(`File type ${result.fileInfo.type} not allowed. Allowed types: ${options.allowedTypes.join(', ')}`);
        result.isValid = false;
      }
      
      // Content scanning if requested
      if (options.scanContent && result.isValid) {
        const contentScan = await this.scanFileContent(filePath, result.fileInfo.type);
        if (!contentScan.isSafe) {
          result.errors.push(...contentScan.threats);
          result.securityFlags.push(...contentScan.flags);
          result.isValid = false;
        }
        result.warnings.push(...contentScan.warnings);
      }
      
      // Check for suspicious file patterns
      if (this.hasSuspiciousFilename(result.fileInfo.name)) {
        result.warnings.push('Filename contains suspicious characters');
        result.securityFlags.push('suspicious_filename');
      }
      
    } catch (error) {
      result.errors.push(`File validation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      result.isValid = false;
    }
    
    return result;
  }
  
  /**
   * Secure file cleanup with verification
   * @param filePath - Path to file to delete
   * @param verifyDeletion - Whether to verify file was actually deleted
   * @returns Cleanup result
   */
  static async secureFileCleanup(filePath: string, verifyDeletion: boolean = true): Promise<{
    success: boolean;
    error?: string;
    verified: boolean;
  }> {
    try {
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        return { success: true, verified: true }; // Already deleted
      }
      
      // Overwrite file with random data (3 passes) before deletion
      await this.secureOverwriteFile(filePath);
      
      // Delete the file
      fs.unlinkSync(filePath);
      
      // Verify deletion if requested
      let verified = true;
      if (verifyDeletion) {
        verified = !fs.existsSync(filePath);
      }
      
      return { success: true, verified };
      
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        verified: false 
      };
    }
  }
  
  /**
   * Generate secure temporary filename
   * @param originalName - Original filename
   * @param studentId - Student ID for context
   * @returns Secure temporary filename
   */
  static generateSecureTempFilename(originalName: string, studentId: string): string {
    const sanitizedName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const timestamp = Date.now();
    const randomSuffix = randomBytes(8).toString('hex');
    const hash = createHash('sha256')
      .update(`${studentId}-${timestamp}-${randomSuffix}`)
      .digest('hex')
      .substring(0, 16);
    
    return `temp_${hash}_${sanitizedName}`;
  }
  
  /**
   * Generate encryption key (for development only)
   */
  private static generateEncryptionKey(): string {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('STUDENT_DATA_ENCRYPTION_KEY environment variable must be set in production');
    }
    
    console.warn('WARNING: Using generated encryption key. Set STUDENT_DATA_ENCRYPTION_KEY in production.');
    return randomBytes(this.KEY_LENGTH).toString('hex');
  }
  
  /**
   * Get encryption key identifier
   */
  private static getKeyId(): string {
    return createHash('sha256')
      .update(this.ENCRYPTION_KEY)
      .digest('hex')
      .substring(0, 16);
  }
  
  /**
   * Check for SQL injection patterns
   */
  private static containsSqlInjection(input: string): boolean {
    const sqlPatterns = [
      /(\bUNION\b|\bSELECT\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b|\bDROP\b|\bALTER\b)/i,
      /(\b(OR|AND)\b\s*\d+\s*=\s*\d+)/i,
      /([\'\"];?\s*--)/i,
      /(\bxp_cmdshell\b|\bsp_\w+\b)/i
    ];
    
    return sqlPatterns.some(pattern => pattern.test(input));
  }
  
  /**
   * Check for XSS attack patterns
   */
  private static containsXssAttempt(input: string): boolean {
    const xssPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe\b[^>]*>/gi,
      /<object\b[^>]*>/gi,
      /<embed\b[^>]*>/gi
    ];
    
    return xssPatterns.some(pattern => pattern.test(input));
  }
  
  /**
   * Sanitize student data
   */
  private static sanitizeStudentData(data: any): any {
    if (typeof data === 'string') {
      return data
        .replace(/[<>]/g, '') // Remove potential HTML tags
        .replace(/['"]/g, '') // Remove quotes
        .trim()
        .slice(0, 10000); // Limit length
    }
    
    if (Array.isArray(data)) {
      return data.map(item => this.sanitizeStudentData(item));
    }
    
    if (typeof data === 'object' && data !== null) {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(data)) {
        sanitized[key] = this.sanitizeStudentData(value);
      }
      return sanitized;
    }
    
    return data;
  }
  
  /**
   * Validate transcript data
   */
  private static validateTranscriptData(data: any, result: any): void {
    const transcriptSchema = z.object({
      institutionName: z.string().min(1).max(200),
      studentName: z.string().min(1).max(100),
      courses: z.array(z.object({
        courseCode: z.string().min(1).max(50),
        title: z.string().min(1).max(200),
        credits: z.number().min(0).max(50),
        grade: z.string().min(1).max(10)
      })).max(500) // Reasonable limit on courses
    });
    
    try {
      transcriptSchema.parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        result.errors.push(...error.errors.map((e: any) => `Invalid transcript data: ${e.path.join('.')} - ${e.message}`));
        result.isValid = false;
      }
    }
  }
  
  /**
   * Validate grade data
   */
  private static validateGradeData(data: any, result: any): void {
    if (data.grade && !['A', 'B', 'C', 'D', 'F', 'P', 'NP', 'W', 'I'].includes(data.grade)) {
      result.warnings.push(`Unusual grade value: ${data.grade}`);
    }
    
    if (data.gradePoints && (data.gradePoints < 0 || data.gradePoints > 4.0)) {
      result.errors.push('Grade points must be between 0 and 4.0');
      result.isValid = false;
    }
  }
  
  /**
   * Validate personal information
   */
  private static validatePersonalInfo(data: any, result: any): void {
    // Check for excessive personal information
    const piiFields = ['ssn', 'dateOfBirth', 'address', 'phone', 'email'];
    const presentPii = piiFields.filter(field => data[field]);
    
    if (presentPii.length > 3) {
      result.warnings.push('High amount of personal information present - consider data minimization');
    }
  }
  
  /**
   * Calculate file checksum
   */
  private static async calculateFileChecksum(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = createHash('sha256');
      const stream = fs.createReadStream(filePath);
      
      stream.on('data', (data) => hash.update(data));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });
  }
  
  /**
   * Detect file type based on content
   */
  private static async detectFileType(filePath: string): Promise<string> {
    const buffer = fs.readFileSync(filePath, { encoding: null });
    
    // Check file signatures (magic numbers)
    if (buffer.length >= 4) {
      const signature = buffer.toString('hex', 0, 4);
      
      switch (signature) {
        case '25504446': return 'application/pdf';
        case '89504e47': return 'image/png';
        case 'ffd8ffe0':
        case 'ffd8ffe1':
        case 'ffd8ffe2': return 'image/jpeg';
        case '504b0304': return 'application/zip';
      }
    }
    
    // Fallback to extension-based detection
    const ext = path.extname(filePath).toLowerCase();
    const typeMap: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.txt': 'text/plain',
      '.json': 'application/json'
    };
    
    return typeMap[ext] || 'application/octet-stream';
  }
  
  /**
   * Scan file content for threats
   */
  private static async scanFileContent(filePath: string, fileType: string): Promise<{
    isSafe: boolean;
    threats: string[];
    warnings: string[];
    flags: string[];
  }> {
    const result = {
      isSafe: true,
      threats: [] as string[],
      warnings: [] as string[],
      flags: [] as string[]
    };
    
    try {
      // Basic content validation based on file type
      if (fileType === 'application/pdf') {
        // Check for PDF-specific threats
        const content = fs.readFileSync(filePath);
        if (content.includes(Buffer.from('JavaScript'))) {
          result.threats.push('PDF contains JavaScript');
          result.flags.push('pdf_javascript');
          result.isSafe = false;
        }
      }
      
      // Check file size vs content ratio
      const stats = fs.statSync(filePath);
      if (stats.size > 50 * 1024 * 1024) { // 50MB
        result.warnings.push('Unusually large file size');
        result.flags.push('large_file');
      }
      
    } catch (error) {
      result.warnings.push(`Content scan error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    return result;
  }
  
  /**
   * Check for suspicious filename patterns
   */
  private static hasSuspiciousFilename(filename: string): boolean {
    const suspiciousPatterns = [
      /\.(exe|bat|cmd|scr|vbs|js|jar)$/i,
      /\.\./,
      /[<>:"|?*]/,
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i
    ];
    
    return suspiciousPatterns.some(pattern => pattern.test(filename));
  }
  
  /**
   * Securely overwrite file before deletion
   */
  private static async secureOverwriteFile(filePath: string): Promise<void> {
    const stats = fs.statSync(filePath);
    const fileSize = stats.size;
    
    // Three-pass overwrite with random data
    for (let pass = 0; pass < 3; pass++) {
      const randomData = randomBytes(fileSize);
      fs.writeFileSync(filePath, randomData);
    }
  }
}

/**
 * Security middleware for enhanced request validation
 */
export function createSecurityMiddleware() {
  return (req: any, res: any, next: any) => {
    // Add security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    // HSTS header for HTTPS
    if (req.secure || req.get('X-Forwarded-Proto') === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    
    // Content Security Policy
    res.setHeader('Content-Security-Policy', 
      "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: https:; " +
      "font-src 'self' https:; " +
      "connect-src 'self' https:; " +
      "frame-ancestors 'none';"
    );
    
    next();
  };
}