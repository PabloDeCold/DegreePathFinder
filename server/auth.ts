import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { 
  type JwtPayload, 
  type AuthToken, 
  type AuthContext,
  jwtPayloadSchema,
  rolePermissions,
  type Role,
  type Permission
} from '@shared/schema';

// JWT Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m'; // 15 minutes for access tokens
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d'; // 7 days for refresh tokens

// Security Configuration
const BCRYPT_ROUNDS = 12;
const TOKEN_VERSION = 'v1'; // For token versioning/migration

/**
 * JWT Token Management
 */
export class JWTService {
  
  /**
   * Generate access and refresh tokens for a user
   */
  static async generateTokens(payload: Omit<JwtPayload, 'iat' | 'exp'>): Promise<AuthToken> {
    try {
      // Validate the payload
      const validatedPayload = jwtPayloadSchema.omit({ iat: true, exp: true }).parse(payload);
      
      // Add JWT standard fields
      const now = Math.floor(Date.now() / 1000);
      const jwtId = randomBytes(16).toString('hex');
      
      const fullPayload: JwtPayload = {
        ...validatedPayload,
        iat: now,
        exp: now + this.parseTimeToSeconds(JWT_EXPIRES_IN),
        jti: jwtId,
      };
      
      // Generate access token
      const accessToken = jwt.sign(fullPayload, JWT_SECRET, {
        algorithm: 'HS256',
      });
      
      // Generate refresh token (simpler payload)
      const refreshPayload = {
        userId: validatedPayload.userId,
        tenantId: validatedPayload.tenantId,
        type: 'refresh',
        version: TOKEN_VERSION,
        jti: jwtId,
      };
      
      const refreshToken = jwt.sign(refreshPayload, JWT_REFRESH_SECRET, {
        algorithm: 'HS256',
      });
      
      return {
        token: accessToken,
        refreshToken,
        expiresIn: this.parseTimeToSeconds(JWT_EXPIRES_IN),
        tokenType: 'Bearer',
      };
    } catch (error) {
      throw new AuthError('Failed to generate tokens', 'TOKEN_GENERATION_FAILED', error);
    }
  }
  
  /**
   * Verify and decode an access token
   */
  static async verifyAccessToken(token: string): Promise<JwtPayload> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET, {
        algorithms: ['HS256'],
      }) as JwtPayload;
      
      // Validate the payload structure
      const validatedPayload = jwtPayloadSchema.parse(decoded);
      
      return validatedPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AuthError('Token has expired', 'TOKEN_EXPIRED', error);
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new AuthError('Invalid token', 'INVALID_TOKEN', error);
      } else {
        throw new AuthError('Token verification failed', 'TOKEN_VERIFICATION_FAILED', error);
      }
    }
  }
  
  /**
   * Verify and decode a refresh token
   */
  static async verifyRefreshToken(token: string): Promise<{ userId: string; tenantId: string; jti: string }> {
    try {
      const decoded = jwt.verify(token, JWT_REFRESH_SECRET, {
        algorithms: ['HS256'],
      }) as any;
      
      if (decoded.type !== 'refresh') {
        throw new AuthError('Invalid refresh token type', 'INVALID_REFRESH_TOKEN');
      }
      
      return {
        userId: decoded.userId,
        tenantId: decoded.tenantId,
        jti: decoded.jti,
      };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AuthError('Refresh token has expired', 'REFRESH_TOKEN_EXPIRED', error);
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new AuthError('Invalid refresh token', 'INVALID_REFRESH_TOKEN', error);
      } else {
        throw new AuthError('Refresh token verification failed', 'REFRESH_TOKEN_VERIFICATION_FAILED', error);
      }
    }
  }
  
  /**
   * Extract token from Authorization header
   */
  static extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader) return null;
    
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      return null;
    }
    
    return parts[1];
  }
  
  /**
   * Create a token hash for blacklisting
   */
  static hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
  
  /**
   * Parse time string to seconds
   */
  private static parseTimeToSeconds(timeString: string): number {
    const match = timeString.match(/^(\d+)([smhd])$/);
    if (!match) throw new Error(`Invalid time format: ${timeString}`);
    
    const [, value, unit] = match;
    const num = parseInt(value, 10);
    
    switch (unit) {
      case 's': return num;
      case 'm': return num * 60;
      case 'h': return num * 3600;
      case 'd': return num * 86400;
      default: throw new Error(`Unknown time unit: ${unit}`);
    }
  }
}

/**
 * Password Management
 */
export class PasswordService {
  
  /**
   * Hash a password with bcrypt
   */
  static async hashPassword(password: string): Promise<string> {
    try {
      return await bcrypt.hash(password, BCRYPT_ROUNDS);
    } catch (error) {
      throw new AuthError('Failed to hash password', 'PASSWORD_HASH_FAILED', error);
    }
  }
  
  /**
   * Verify a password against its hash
   */
  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      return await bcrypt.compare(password, hash);
    } catch (error) {
      throw new AuthError('Failed to verify password', 'PASSWORD_VERIFICATION_FAILED', error);
    }
  }
  
  /**
   * Generate a secure random password
   */
  static generateSecurePassword(length: number = 16): string {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      password += charset[randomIndex];
    }
    
    return password;
  }
  
  /**
   * Validate password strength
   */
  static validatePasswordStrength(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

/**
 * Authorization & Permission Management
 */
export class AuthorizationService {
  
  /**
   * Get permissions for a role
   */
  static getPermissionsForRole(role: Role): Permission[] {
    const permissions = rolePermissions[role];
    return [...permissions] as Permission[];
  }
  
  /**
   * Check if a user has a specific permission
   */
  static hasPermission(userPermissions: Permission[], requiredPermission: Permission): boolean {
    return userPermissions.includes(requiredPermission);
  }
  
  /**
   * Check if a user has any of the specified permissions
   */
  static hasAnyPermission(userPermissions: Permission[], requiredPermissions: Permission[]): boolean {
    return requiredPermissions.some(permission => userPermissions.includes(permission));
  }
  
  /**
   * Check if a user has all specified permissions
   */
  static hasAllPermissions(userPermissions: Permission[], requiredPermissions: Permission[]): boolean {
    return requiredPermissions.every(permission => userPermissions.includes(permission));
  }
  
  /**
   * Create authorization context from JWT payload
   */
  static createAuthContext(payload: JwtPayload): AuthContext {
    const permissions = this.getPermissionsForRole(payload.role);
    
    return {
      userId: payload.userId,
      tenantId: payload.tenantId,
      role: payload.role,
      permissions,
      studentId: payload.studentId,
      // assignedStudents would be populated from database for advisors
    };
  }
  
  /**
   * Validate student access (student can only access their own data)
   */
  static canAccessStudentData(authContext: AuthContext, targetStudentId: string): boolean {
    // Admin can access all students in their tenant
    if (authContext.role === 'admin') {
      return true;
    }
    
    // Registrar can access all students in their tenant
    if (authContext.role === 'registrar') {
      return true;
    }
    
    // Advisors can access assigned students (would need to check database)
    if (authContext.role === 'advisor') {
      return authContext.assignedStudents?.includes(targetStudentId) ?? false;
    }
    
    // Students can only access their own data
    if (authContext.role === 'student') {
      return authContext.studentId === targetStudentId;
    }
    
    return false;
  }
  
  /**
   * Validate tenant access
   */
  static canAccessTenant(authContext: AuthContext, targetTenantId: string): boolean {
    return authContext.tenantId === targetTenantId;
  }
}

/**
 * Session Management
 */
export class SessionService {
  
  /**
   * Generate a secure session ID
   */
  static generateSessionId(): string {
    return randomBytes(32).toString('hex');
  }
  
  /**
   * Generate device fingerprint from request
   */
  static generateDeviceFingerprint(userAgent: string, ip: string): string {
    const data = `${userAgent}:${ip}`;
    return createHash('sha256').update(data).digest('hex');
  }
  
  /**
   * Validate session activity timeout
   */
  static isSessionActive(lastActivity: Date, timeoutMinutes: number = 30): boolean {
    const now = new Date();
    const diffMinutes = (now.getTime() - lastActivity.getTime()) / (1000 * 60);
    return diffMinutes <= timeoutMinutes;
  }
}

/**
 * Custom Authentication Error Class
 */
export class AuthError extends Error {
  constructor(
    message: string,
    public code: string,
    public originalError?: any
  ) {
    super(message);
    this.name = 'AuthError';
  }
  
  /**
   * Get HTTP status code for error
   */
  getStatusCode(): number {
    switch (this.code) {
      case 'TOKEN_EXPIRED':
      case 'REFRESH_TOKEN_EXPIRED':
      case 'INVALID_TOKEN':
      case 'INVALID_REFRESH_TOKEN':
      case 'UNAUTHORIZED':
        return 401;
      case 'INSUFFICIENT_PERMISSIONS':
      case 'ACCESS_DENIED':
        return 403;
      case 'USER_NOT_FOUND':
      case 'STUDENT_NOT_FOUND':
        return 404;
      case 'INVALID_CREDENTIALS':
      case 'PASSWORD_VERIFICATION_FAILED':
        return 401;
      case 'VALIDATION_ERROR':
        return 400;
      case 'RATE_LIMIT_EXCEEDED':
        return 429;
      default:
        return 500;
    }
  }
  
  /**
   * Get user-friendly error message
   */
  getUserMessage(): string {
    switch (this.code) {
      case 'TOKEN_EXPIRED':
        return 'Your session has expired. Please log in again.';
      case 'INVALID_TOKEN':
        return 'Invalid authentication token. Please log in again.';
      case 'INSUFFICIENT_PERMISSIONS':
        return 'You do not have permission to access this resource.';
      case 'ACCESS_DENIED':
        return 'Access denied. You can only access your own data.';
      case 'INVALID_CREDENTIALS':
        return 'Invalid email or password.';
      case 'USER_NOT_FOUND':
        return 'User not found.';
      case 'RATE_LIMIT_EXCEEDED':
        return 'Too many requests. Please try again later.';
      default:
        return 'An authentication error occurred.';
    }
  }
}

/**
 * Security Utilities
 */
export class SecurityUtils {
  
  /**
   * Generate secure random string
   */
  static generateSecureRandom(length: number = 32): string {
    return randomBytes(length).toString('hex');
  }
  
  /**
   * Create CSRF token
   */
  static generateCSRFToken(): string {
    return this.generateSecureRandom(16);
  }
  
  /**
   * Validate CSRF token
   */
  static validateCSRFToken(token: string, expectedToken: string): boolean {
    return token === expectedToken;
  }
  
  /**
   * Sanitize user input
   */
  static sanitizeInput(input: string): string {
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/['"]/g, '') // Remove quotes
      .slice(0, 1000); // Limit length
  }
  
  /**
   * Rate limit key generator
   */
  static generateRateLimitKey(identifier: string, action: string): string {
    return `rate_limit:${action}:${identifier}`;
  }
}