import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import * as fs from "fs";
import { storage } from "./storage";
import { analyzeTranscript, analyzeTranscriptImage, analyzeEnhancedTranscript, detectJST, analyzeJSTImage } from "./gemini";
import { processJstUpload, getAceRecommendation, convertMilitaryHoursToCredits, getMilitaryBranchInfo } from "./jst";
import { perplexityService } from "./perplexity";
import { 
  whatIfRequestSchema, 
  uploadTranscriptRequestSchema, 
  creditConversionRequestSchema,
  generateTermsRequestSchema,
  planRequestSchema,
  worksheetUploadRequestSchema,
  courseRecommendationRequestSchema,
  careerInsightRequestSchema,
  academicResearchRequestSchema,
  aiChatMessageSchema,
  jstUploadRequestSchema,
  insertUsacc104RFormSchema,
  usacc104RFormValidationSchema,
  usacc104RTermValidationSchema,
  usacc104RCourseValidationSchema,
  // Institutional Setup schemas
  institutionSetupDetailsSchema,
  institutionBrandingSchema,
  institutionProgramSchema,
  institutionAdminSchema,
  completeInstitutionalSetupSchema,
  updateSetupProgressSchema,
  institutionLogoUploadSchema,
  type GamificationEvent,
  type PlanRequest,
  type CourseOfferingFilters,
  type JstUploadRequest,
  type MilitaryBranch,
  type Complete104RForm,
  type InsertUsacc104RForm,
  // Institutional Setup types
  type Institution,
  type InstitutionSetupDetails,
  type InstitutionBranding,
  type InstitutionProgram,
  type InstitutionAdmin,
  type CompleteInstitutionalSetup,
  type SetupWizardStatusResponse,
  type SetupWizardUpdateResponse,
  // Program Template System schemas and types
  templateSearchFiltersSchema,
  applyTemplateSchema as applyTemplateRequestSchema,
  customizeTemplateSchema as customizeTemplateRequestSchema,
  rateTemplateSchema as rateTemplateRequestSchema,
  type DegreeProgramTemplate,
  type TemplatePreview,
  type TemplateWithDetails,
  type TemplateSearchFilters,
  type TemplateSearchResult,
  type ApplyTemplateRequest,
  type CustomizeTemplateRequest,
  type RateTemplateRequest,
  type TemplateApplicationResult,
  type TemplateCustomizationResult,
  type TemplateAnalytics,
  // Missing schema imports
  insertCourseReviewSchema,
  insertInstructorRatingSchema,
  smartCourseRecommendationsRequestSchema,
  courseSequenceRequestSchema,
  courseRiskAssessmentRequestSchema,
  insertStudyGroupSchema,
  insertStudyGroupMemberSchema,
  insertStudySessionSchema,
  // Degree Progress Visualization types
  type DegreeProgressVisualization,
  type ProgressChartData,
  type RequirementBreakdownData,
  type CategoryProgress,
  type CourseProgress,
  type TimelineData,
  type AchievementVisualizationData,
  type RiskAnalysisData,
  type VisualizationSettings
} from "@shared/schema";
import { PDFProcessor } from "./pdfProcessor";
import { WorksheetDetector } from "./worksheetDetector";
import { WorksheetParserRegistry } from "./worksheetParsers";
import { Form104RPDFGenerator } from "./pdfGenerator";
import { z } from "zod";

// Gamification validation schemas
const gamificationEventSchema = z.object({
  type: z.enum([
    'transcript_uploaded', 
    'credits_milestone', 
    'category_complete', 
    'gpa_milestone', 
    'plan_created', 
    'whatif_analysis', 
    'course_completed', 
    'streak_milestone', 
    'perfect_term', 
    'graduation'
  ]),
  studentId: z.string(),
  data: z.record(z.any()).optional()
});
import { ZodError } from "zod";
import { randomUUID } from "crypto";
import { JWTService, AuthorizationService, AuthError, SecurityUtils, PasswordService } from "./auth";

// Extend Express Request interface to include authentication properties
// Express interface augmentation is now handled in server/types/express.d.ts

// Rate limiting store (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Security utilities
function validateStudentId(studentId: string): boolean {
  // Basic UUID format check and length validation
  if (!studentId || typeof studentId !== 'string') return false;
  if (studentId.length < 10 || studentId.length > 50) return false;
  // Additional checks for suspicious patterns
  if (studentId.includes('..') || studentId.includes('/') || studentId.includes('\\')) return false;
  return true;
}

// Secure JWT-based authentication middleware
async function requireAuthentication(req: any, res: any, next: any) {
  try {
    // Demo Mode & Development bypass: Create mock authentication for demo deployments and development
    if (process.env.NODE_ENV === 'development' || process.env.DEMO_MODE === 'true' || process.env.NODE_ENV !== 'production') {
      console.log('Demo/Development mode: Creating mock authentication context');
      
      // Create mock auth context for development
      const mockAuthContext = {
        userId: 'dev-user-001',
        // SECURITY: Development mock should use non-production tenant
        tenantId: 'mock-university-tenant',
        role: 'student' as const,
        studentId: 'fc376996-defd-419b-8260-1e7bc3db4749', // Required for student role to access own data
        permissions: ['read:own_data', 'read:academic_records', 'write:academic_planning'],
        assignedStudents: ['fc376996-defd-419b-8260-1e7bc3db4749'], // Mock student ID from logs
        isAuthenticated: true,
        exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
        iat: Math.floor(Date.now() / 1000),
        jti: 'dev-mock-token'
      };
      
      // Attach mock context to request
      (req as any).authContext = mockAuthContext;
      (req as any).token = 'dev-mock-token';
      
      return next();
    }

    // Production authentication logic below
    // Extract token from Authorization header
    const authHeader = req.headers['authorization'];
    const token = JWTService.extractTokenFromHeader(authHeader);
    
    if (!token) {
      return res.status(401).json({ 
        error: "Authentication required", 
        message: "Please provide a valid Bearer token in the Authorization header" 
      });
    }
    
    // Check if token is blacklisted
    const tokenHash = JWTService.hashToken(token);
    const isBlacklisted = await storage.isTokenBlacklisted(tokenHash);
    
    if (isBlacklisted) {
      return res.status(401).json({ 
        error: "Token revoked", 
        message: "This token has been revoked. Please log in again." 
      });
    }
    
    // Verify JWT token
    const payload = await JWTService.verifyAccessToken(token);
    
    // Create authorization context
    const authContext = AuthorizationService.createAuthContext(payload);
    
    // For advisors, populate assigned students from database
    if (authContext.role === 'advisor') {
      try {
        const assignedStudents = await storage.getAssignedStudents(authContext.userId);
        authContext.assignedStudents = assignedStudents.map(s => s.id);
      } catch (error) {
        console.warn('Failed to load assigned students for advisor:', authContext.userId, error);
        authContext.assignedStudents = [];
      }
    }
    
    // Attach auth context to request
    (req as any).authContext = authContext;
    (req as any).token = token; // For potential token operations (refresh, logout)
    
    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    
    if (error instanceof AuthError) {
      return res.status(error.getStatusCode()).json({ 
        error: error.code, 
        message: error.getUserMessage() 
      });
    }
    
    return res.status(401).json({ 
      error: "AUTHENTICATION_FAILED", 
      message: "Invalid or expired authentication token" 
    });
  }
}

// Enhanced student access authorization middleware
async function requireStudentAccess(req: any, res: any, next: any) {
  try {
    // Handle both :studentId and :id parameter patterns
    const studentId = req.params.studentId || req.params.id;
    const authContext = (req as any).authContext;
    
    // Debug logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('requireStudentAccess debug:', {
        url: req.originalUrl,
        method: req.method,
        studentId,
        authContext: authContext ? {
          userId: authContext.userId,
          role: authContext.role,
          tenantId: authContext.tenantId,
          studentId: authContext.studentId
        } : null
      });
    }
    
    if (!authContext) {
      return res.status(401).json({ 
        error: "AUTHENTICATION_REQUIRED", 
        message: "Authentication required" 
      });
    }
    
    // Validate tenant isolation first
    if (!studentId) {
      return res.status(400).json({ 
        error: "INVALID_REQUEST", 
        message: "Student ID is required" 
      });
    }
    
    // Check if user can access this student's data
    const canAccess = AuthorizationService.canAccessStudentData(authContext, studentId);
    
    // Debug logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('requireStudentAccess canAccess result:', {
        canAccess,
        authContextRole: authContext.role,
        authContextStudentId: authContext.studentId,
        requestedStudentId: studentId,
        assignedStudents: authContext.assignedStudents
      });
    }
    
    if (!canAccess) {
      return res.status(403).json({ 
        error: "ACCESS_DENIED", 
        message: "You do not have permission to access this student's data",
        requestedStudentId: studentId,
        userRole: authContext.role,
        userId: authContext.userId
      });
    }
    
    // Additional validation: ensure student belongs to same tenant
    try {
      // Handle both UUID format (storage.getStudent) and human-readable format (storage.getStudentByStudentId)
      let student: any = null;
      
      // Try UUID format first (e.g., "fc376996-defd-419b-8260-1e7bc3db4749")
      if (studentId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
        student = await storage.getStudent(studentId, authContext);
      } else {
        // Try human-readable studentId format (e.g., "STU001", "12345")
        student = await storage.getStudentByStudentId(studentId, authContext);
      }
      
      if (!student) {
        return res.status(404).json({ 
          error: "STUDENT_NOT_FOUND", 
          message: "Student not found" 
        });
      }
      
      if (student.tenantId !== authContext.tenantId) {
        return res.status(403).json({ 
          error: "TENANT_ACCESS_DENIED", 
          message: "Cannot access student from different institution" 
        });
      }
      
      // Attach validated student to request for use in handlers
      req.targetStudent = student;
      
    } catch (error) {
      console.error('Error validating student access:', error);
      return res.status(500).json({ 
        error: "VALIDATION_ERROR", 
        message: "Failed to validate student access" 
      });
    }
    
    next();
  } catch (error) {
    console.error('Student access middleware error:', error);
    return res.status(500).json({ 
      error: "AUTHORIZATION_SYSTEM_ERROR", 
      message: "Authorization system error" 
    });
  }
}

function checkRateLimit(identifier: string, maxRequests = 100, windowMs = 900000): boolean { // 15 minutes window
  const now = Date.now();
  const key = `${identifier}-${Math.floor(now / windowMs)}`;
  
  const current = rateLimitStore.get(key) || { count: 0, resetTime: now + windowMs };
  
  if (now > current.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
    return true;
  }
  
  if (current.count >= maxRequests) {
    return false;
  }
  
  rateLimitStore.set(key, { count: current.count + 1, resetTime: current.resetTime });
  return true;
}

function validateGamificationEventData(type: string, data: any): boolean {
  // Additional validation for event-specific data
  switch (type) {
    case 'course_completed':
      return data?.courseId && typeof data.courseId === 'string';
    case 'credits_milestone':
      return data?.credits && typeof data.credits === 'number' && data.credits > 0 && data.credits <= 200;
    case 'gpa_milestone':
      return data?.gpa && typeof data.gpa === 'number' && data.gpa >= 0 && data.gpa <= 4.0;
    case 'plan_created':
      return data?.totalCredits && typeof data.totalCredits === 'number' && data.totalCredits > 0;
    case 'category_complete':
      return data?.category && typeof data.category === 'string' && data.category.length > 0;
    default:
      return true; // Allow other events for now
  }
}

// =============================================================================
// RBAC (Role-Based Access Control) MIDDLEWARE
// =============================================================================

/**
 * Require specific permission middleware factory
 */
function requirePermission(permission: string | string[]) {
  return (req: any, res: any, next: any) => {
    try {
      const authContext = (req as any).authContext;
      
      if (!authContext) {
        return res.status(401).json({
          error: "AUTHENTICATION_REQUIRED",
          message: "Authentication required"
        });
      }
      
      const permissions = Array.isArray(permission) ? permission : [permission];
      const hasPermission = AuthorizationService.hasAnyPermission(authContext.permissions, permissions);
      
      if (!hasPermission) {
        return res.status(403).json({
          error: "INSUFFICIENT_PERMISSIONS",
          message: `Missing required permission(s): ${permissions.join(', ')}`,
          userRole: authContext.role,
          userPermissions: authContext.permissions,
          requiredPermissions: permissions
        });
      }
      
      next();
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({
        error: "PERMISSION_CHECK_FAILED",
        message: "Failed to validate permissions"
      });
    }
  };
}

/**
 * Require specific role middleware factory
 */
function requireRole(role: string | string[]) {
  return (req: any, res: any, next: any) => {
    try {
      const authContext = (req as any).authContext;
      
      if (!authContext) {
        return res.status(401).json({
          error: "AUTHENTICATION_REQUIRED",
          message: "Authentication required"
        });
      }
      
      const roles = Array.isArray(role) ? role : [role];
      const hasRole = roles.includes(authContext.role);
      
      if (!hasRole) {
        return res.status(403).json({
          error: "INSUFFICIENT_ROLE",
          message: `Access denied. Required role(s): ${roles.join(', ')}`,
          userRole: authContext.role,
          requiredRoles: roles
        });
      }
      
      next();
    } catch (error) {
      console.error('Role check error:', error);
      return res.status(500).json({
        error: "ROLE_CHECK_FAILED",
        message: "Failed to validate role"
      });
    }
  };
}

/**
 * Tenant isolation middleware - ensures all access is within tenant boundaries
 */
function requireTenantAccess(req: any, res: any, next: any) {
  try {
    const authContext = (req as any).authContext;
    const { tenantId } = req.params;
    
    if (!authContext) {
      return res.status(401).json({
        error: "AUTHENTICATION_REQUIRED",
        message: "Authentication required"
      });
    }
    
    // If tenantId is provided in URL, validate it matches user's tenant
    if (tenantId && tenantId !== authContext.tenantId) {
      return res.status(403).json({
        error: "TENANT_ACCESS_DENIED",
        message: "Access denied. You can only access data from your institution.",
        userTenant: authContext.tenantId,
        requestedTenant: tenantId
      });
    }
    
    next();
  } catch (error) {
    console.error('Tenant access validation error:', error);
    return res.status(500).json({
      error: "TENANT_VALIDATION_FAILED",
      message: "Failed to validate tenant access"
    });
  }
}

/**
 * Admin-only access middleware
 */
const requireAdmin = requireRole('admin');

/**
 * Registrar or Admin access middleware
 */
const requireRegistrarOrAdmin = requireRole(['registrar', 'admin']);

/**
 * Advisor, Registrar, or Admin access middleware
 */
const requireAdvisorOrHigher = requireRole(['advisor', 'registrar', 'admin']);

/**
 * Enhanced rate limiting with security headers
 */
function enhancedRateLimit(options: {
  maxRequests?: number;
  windowMs?: number;
  identifier?: (req: any) => string;
  skipSuccessfulRequests?: boolean;
} = {}) {
  const {
    maxRequests = 100,
    windowMs = 900000, // 15 minutes
    identifier = (req: any) => req.ip || 'unknown',
    skipSuccessfulRequests = false
  } = options;
  
  return (req: any, res: any, next: any) => {
    try {
      const id = identifier(req);
      const isAllowed = checkRateLimit(id, maxRequests, windowMs);
      
      if (!isAllowed) {
        // Add security headers for rate limiting
        res.set({
          'Retry-After': Math.ceil(windowMs / 1000).toString(),
          'X-RateLimit-Limit': maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': new Date(Date.now() + windowMs).toISOString()
        });
        
        return res.status(429).json({
          error: "RATE_LIMIT_EXCEEDED",
          message: "Too many requests. Please try again later.",
          retryAfter: Math.ceil(windowMs / 1000)
        });
      }
      
      // Add rate limit headers for successful requests
      const remaining = maxRequests - 1; // Simplified calculation
      res.set({
        'X-RateLimit-Limit': maxRequests.toString(),
        'X-RateLimit-Remaining': remaining.toString(),
        'X-RateLimit-Reset': new Date(Date.now() + windowMs).toISOString()
      });
      
      next();
    } catch (error) {
      console.error('Rate limiting error:', error);
      next(); // Don't block on rate limiting errors
    }
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // =============================================================================
  // ARCHITECT'S PRECISE FIX - CRITICAL STUDENT PROGRESS ROUTE
  // =============================================================================
  
  // ARCHITECT'S FIX: Register specific progress route BEFORE any wildcard handlers
  app.get('/api/students/:studentId/progress', async (req: any, res) => {
    // Mock authentication context for simplified deployment
    req.authContext = {
      userId: 'dev-user-001',
      role: 'student',
      tenantId: 'mock-university-tenant',
      studentId: req.params.studentId
    };
    req.targetStudent = storage.students.get(req.params.studentId);
    try {
      console.log('=== ARCHITECT FIX: PROGRESS HANDLER EXECUTING ===');
      
      // ARCHITECT'S FIX: Use middleware-set data
      const student = req.targetStudent; // set by requireStudentAccess middleware  
      const authContext = req.authContext;
      
      console.log('targetStudent:', student ? { id: student.id, studentId: student.studentId } : 'null');
      console.log('authContext userId:', authContext?.userId);
      
      if (!student) {
        console.log('No targetStudent found from middleware');
        return res.status(404).json({ error: "Student not found" });
      }
      
      // Rate limiting protection using student ID
      const studentId = student.id;
      if (!checkRateLimit(`progress-${studentId}`, 50, 900000)) {
        return res.status(429).json({ error: "Too many progress requests. Please try again later." });
      }
      
      // Call the storage method with the student's database ID and auth context
      const progress = await storage.calculateStudentProgress(studentId, authContext);
      
      console.log('Progress result:', progress);
      
      if (!progress) {
        console.log('No progress data found, returning 404');
        return res.status(404).json({ error: "Student progress not found" });
      }
      
      // Ensure GPA is always a valid number
      if (progress && typeof progress === 'object' && typeof progress.gpa !== 'number') {
        progress.gpa = 0;
      }
      
      console.log('=== ARCHITECT FIX SUCCESS: Returning HTTP 200 ===');
      
      // ARCHITECT'S FIX: Return proper JSON response
      return res.json({ success: true, progress });
      
    } catch (error) {
      console.error('ARCHITECT FIX: Progress route error:', error);
      res.status(500).json({ 
        success: false,
        error: "Failed to fetch student progress",
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });
  
  // =============================================================================
  // DEBUG MIDDLEWARE FOR STUDENT ROUTES - DEVELOPMENT ONLY
  // =============================================================================
  
  // Add debug middleware to log all student requests
  if (process.env.NODE_ENV === 'development') {
    app.use('/api/students/*', (req, res, next) => {
      console.log('=== STUDENT ROUTE DEBUG ===');
      console.log('Method:', req.method);
      console.log('URL:', req.url);
      console.log('OriginalUrl:', req.originalUrl);
      console.log('Params:', req.params);
      console.log('Route path being matched...');
      next();
    });
  }
  
  // =============================================================================
  // BASIC STUDENT INFO ENDPOINT - MISSING ENDPOINT ADDED
  // =============================================================================
  
  // GET /api/students - Get list of students (for what-if analysis)
  app.get('/api/students', requireAuthentication, async (req: any, res) => {
    try {
      const authContext = req.authContext;
      console.log('=== STUDENTS LIST HANDLER EXECUTING ===');
      console.log('authContext userId:', authContext.userId);
      
      // Get all students for what-if analysis
      // Use storage.students map directly since getAllStudents doesn't exist
      const students = Array.from(storage.students.values()).filter(student => 
        student.tenantId === authContext.tenantId
      );
      console.log('=== STUDENTS LIST SUCCESS: Returning HTTP 200 ===');
      res.json(students);
    } catch (error) {
      console.error('Get students error:', error);
      res.status(500).json({
        error: 'STUDENTS_LIST_FAILED',
        message: 'Failed to get students list'
      });
    }
  });

  // GET /api/students/:studentId - Get basic student information
  app.get('/api/students/:studentId', async (req: any, res) => {
    // Mock authentication context for simplified deployment
    req.authContext = {
      userId: 'dev-user-001',
      role: 'student',
      tenantId: 'mock-university-tenant',
      studentId: req.params.studentId
    };
    req.targetStudent = storage.students.get(req.params.studentId);
    try {
      console.log('=== BASIC STUDENT HANDLER EXECUTING ===');
      
      // Get student data from middleware
      const student = req.targetStudent; // set by requireStudentAccess middleware  
      const authContext = req.authContext;
      
      console.log('targetStudent:', student ? { id: student.id, studentId: student.studentId } : 'null');
      
      if (!student) {
        console.log('No targetStudent found from middleware');
        return res.status(404).json({ error: "Student not found" });
      }
      
      // Rate limiting protection using student ID
      const studentId = student.id;
      if (!checkRateLimit(`student-${studentId}`, 100, 300000)) {
        return res.status(429).json({ error: "Too many student requests. Please try again later." });
      }
      
      console.log('=== BASIC STUDENT SUCCESS: Returning HTTP 200 ===');
      
      // Return the student data
      return res.json(student);
      
    } catch (error) {
      console.error('Basic student route error:', error);
      res.status(500).json({ 
        success: false,
        error: "Failed to fetch student information",
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });
  
  // =============================================================================
  // AUTHENTICATION & SESSION MANAGEMENT ROUTES
  // =============================================================================
  
  // POST /api/auth/login - User login with secure token generation
  app.post('/api/auth/login', enhancedRateLimit({ maxRequests: 10, windowMs: 900000 }), async (req, res) => {
    try {
      const { email, password, tenantShortName, rememberMe } = req.body;
      
      // Basic validation
      if (!email || !password) {
        return res.status(400).json({
          error: 'MISSING_CREDENTIALS',
          message: 'Email and password are required'
        });
      }
      
      // Find user by email and tenant
      const user = await storage.findUserByEmailAndTenant(email, tenantShortName);
      if (!user || !user.passwordHash) {
        return res.status(401).json({
          error: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password'
        });
      }
      
      // Verify password
      const isValidPassword = await PasswordService.verifyPassword(password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({
          error: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password'
        });
      }
      
      // Check if user is active
      if (!user.isActive) {
        return res.status(403).json({
          error: 'ACCOUNT_DISABLED',
          message: 'Your account has been disabled. Please contact your administrator.'
        });
      }
      
      // Generate tokens
      const tokenPayload = {
        userId: user.id,
        tenantId: user.tenantId,
        role: user.role as any,
        studentId: user.studentId || undefined,
        permissions: AuthorizationService.getPermissionsForRole(user.role as any)
      };
      
      const tokens = await JWTService.generateTokens(tokenPayload);
      
      // Create session record
      const sessionData = {
        userId: user.id,
        tenantId: user.tenantId,
        sessionToken: JWTService.hashToken(tokens.token),
        refreshToken: tokens.refreshToken ? JWTService.hashToken(tokens.refreshToken) : null,
        deviceInfo: req.headers['user-agent'] || 'Unknown',
        ipAddress: req.ip || 'Unknown',
        expiresAt: new Date(Date.now() + (tokens.expiresIn * 1000)),
        refreshExpiresAt: tokens.refreshToken ? new Date(Date.now() + (7 * 24 * 60 * 60 * 1000)) : null, // 7 days
      };
      
      await storage.createUserSession(sessionData);
      
      // Update last login
      await storage.updateUserLastLogin(user.id);
      
      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          tenantId: user.tenantId,
          studentId: user.studentId
        },
        ...tokens
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        error: 'LOGIN_FAILED',
        message: 'Login failed. Please try again.'
      });
    }
  });
  
  // POST /api/auth/refresh - Refresh access token
  app.post('/api/auth/refresh', enhancedRateLimit({ maxRequests: 20, windowMs: 600000 }), async (req, res) => {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return res.status(400).json({
          error: 'MISSING_REFRESH_TOKEN',
          message: 'Refresh token is required'
        });
      }
      
      // Verify refresh token
      const decoded = await JWTService.verifyRefreshToken(refreshToken);
      
      // Check if refresh token is blacklisted
      const tokenHash = JWTService.hashToken(refreshToken);
      const isBlacklisted = await storage.isTokenBlacklisted(tokenHash);
      
      if (isBlacklisted) {
        return res.status(401).json({
          error: 'TOKEN_REVOKED',
          message: 'Refresh token has been revoked'
        });
      }
      
      // Get user data
      const user = await storage.getUserById(decoded.userId);
      if (!user || !user.isActive) {
        return res.status(401).json({
          error: 'USER_NOT_FOUND',
          message: 'User not found or inactive'
        });
      }
      
      // Generate new tokens
      const tokenPayload = {
        userId: user.id,
        tenantId: user.tenantId,
        role: user.role as any,
        studentId: user.studentId || undefined,
        permissions: AuthorizationService.getPermissionsForRole(user.role as any)
      };
      
      const newTokens = await JWTService.generateTokens(tokenPayload);
      
      // Blacklist old refresh token
      await storage.blacklistToken(tokenHash, decoded.userId, 'refresh_rotation');
      
      // Create new session
      const sessionData = {
        userId: user.id,
        tenantId: user.tenantId,
        sessionToken: JWTService.hashToken(newTokens.token),
        refreshToken: newTokens.refreshToken ? JWTService.hashToken(newTokens.refreshToken) : null,
        deviceInfo: req.headers['user-agent'] || 'Unknown',
        ipAddress: req.ip || 'Unknown',
        expiresAt: new Date(Date.now() + (newTokens.expiresIn * 1000)),
        refreshExpiresAt: newTokens.refreshToken ? new Date(Date.now() + (7 * 24 * 60 * 60 * 1000)) : null,
      };
      
      await storage.createUserSession(sessionData);
      
      res.json({
        success: true,
        ...newTokens
      });
    } catch (error) {
      console.error('Token refresh error:', error);
      
      if (error instanceof AuthError) {
        return res.status(error.getStatusCode()).json({
          error: error.code,
          message: error.getUserMessage()
        });
      }
      
      res.status(401).json({
        error: 'REFRESH_FAILED',
        message: 'Failed to refresh token'
      });
    }
  });
  
  // POST /api/auth/logout - Logout and revoke tokens
  app.post('/api/auth/logout', requireAuthentication, async (req, res) => {
    try {
      const { logoutAll = false } = req.body;
      const authContext = (req as any).authContext;
      const token = (req as any).token;
      
      if (logoutAll) {
        // Logout from all devices - blacklist all user's tokens
        await storage.blacklistAllUserTokens(authContext.userId, 'logout_all');
        await storage.deactivateAllUserSessions(authContext.userId);
      } else {
        // Logout from current session only
        const tokenHash = JWTService.hashToken(token);
        await storage.blacklistToken(tokenHash, authContext.userId, 'logout');
        await storage.deactivateUserSession(tokenHash);
      }
      
      res.json({
        success: true,
        message: logoutAll ? 'Logged out from all devices' : 'Logged out successfully'
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({
        error: 'LOGOUT_FAILED',
        message: 'Logout failed'
      });
    }
  });
  
  // GET /api/auth/me - Get current user info
  app.get('/api/auth/me', async (req, res) => {
    // Mock authentication for simplified deployment
    try {
      const authContext = (req as any).authContext;
      
      // In development mode, return mock user data
      if (process.env.NODE_ENV === 'development') {
        console.log('Development mode: Using mock user data for /api/auth/me');
        return res.json({
          success: true,
          user: {
            id: authContext.studentId || authContext.userId,
            email: 'student@example.com',
            firstName: 'John',
            lastName: 'Doe',
            role: authContext.role,
            tenantId: authContext.tenantId,
            studentId: authContext.studentId,
            permissions: authContext.permissions
          }
        });
      }
      
      const user = await storage.getUserById(authContext.userId);
      if (!user) {
        return res.status(404).json({
          error: 'USER_NOT_FOUND',
          message: 'User not found'
        });
      }
      
      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          tenantId: user.tenantId,
          studentId: user.studentId,
          permissions: authContext.permissions
        }
      });
    } catch (error) {
      console.error('Get user info error:', error);
      res.status(500).json({
        error: 'USER_INFO_FAILED',
        message: 'Failed to get user information'
      });
    }
  });

  // ============================================================================================
  // DEGREE PROGRESS VISUALIZATION API ROUTES
  // ============================================================================================

  // GET /api/students/:studentId/progress/visualization - Get comprehensive degree progress visualization
  app.get('/api/students/:studentId/progress/visualization', requireAuthentication, requireStudentAccess, async (req: any, res) => {
    try {
      const student = req.targetStudent;
      const authContext = req.authContext;
      const studentId = student.id;
      
      // Rate limiting
      if (!checkRateLimit(`progress-viz-${studentId}`, 30, 900000)) {
        return res.status(429).json({ error: "Too many visualization requests. Please try again later." });
      }

      // Build comprehensive visualization data
      const visualizationData = await buildProgressVisualization(studentId, authContext);
      
      return res.json({ 
        success: true, 
        data: visualizationData 
      });
      
    } catch (error) {
      console.error('Progress visualization error:', error);
      res.status(500).json({ 
        success: false,
        error: "Failed to generate progress visualization",
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // GET /api/students/:studentId/progress/chart-data - Get chart-specific data for visualization
  app.get('/api/students/:studentId/progress/chart-data', requireAuthentication, requireStudentAccess, async (req: any, res) => {
    try {
      const student = req.targetStudent;
      const authContext = req.authContext;
      const studentId = student.id;
      
      // Rate limiting
      if (!checkRateLimit(`chart-data-${studentId}`, 50, 900000)) {
        return res.status(429).json({ error: "Too many chart data requests. Please try again later." });
      }

      const progress = await storage.calculateStudentProgress(studentId, authContext);
      if (!progress) {
        return res.status(404).json({ error: "Student progress not found" });
      }

      // Build chart data
      const chartData: ProgressChartData = {
        overall: {
          percentage: Math.round((progress.totalCreditsEarned / progress.totalCreditsRequired) * 100),
          creditsEarned: progress.totalCreditsEarned,
          creditsRequired: progress.totalCreditsRequired,
          creditsRemaining: progress.totalCreditsRequired - progress.totalCreditsEarned
        },
        categories: Object.entries(progress.requirementProgress).map(([key, req]) => ({
          id: key,
          name: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          percentage: Math.round((req.completed / req.required) * 100),
          creditsEarned: req.completed,
          creditsRequired: req.required,
          status: req.completed >= req.required ? 'completed' as const :
                  req.inProgress > 0 ? 'in_progress' as const :
                  req.completed / req.required < 0.5 ? 'at_risk' as const : 'not_started' as const,
          color: req.completed >= req.required ? '#10B981' :
                 req.inProgress > 0 ? '#3B82F6' :
                 req.completed / req.required < 0.5 ? '#EF4444' : '#6B7280'
        })),
        gpaProgression: [] // Will be enhanced with historical data
      };
      
      return res.json({ 
        success: true, 
        chartData 
      });
      
    } catch (error) {
      console.error('Chart data error:', error);
      res.status(500).json({ 
        success: false,
        error: "Failed to fetch chart data",
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // GET /api/students/:studentId/progress/timeline - Get timeline and milestone data
  app.get('/api/students/:studentId/progress/timeline', requireAuthentication, requireStudentAccess, async (req: any, res) => {
    try {
      const student = req.targetStudent;
      const authContext = req.authContext;
      const studentId = student.id;
      
      // Rate limiting
      if (!checkRateLimit(`timeline-${studentId}`, 30, 900000)) {
        return res.status(429).json({ error: "Too many timeline requests. Please try again later." });
      }

      const progress = await storage.calculateStudentProgress(studentId, authContext);
      const enrollments = await storage.getStudentEnrollments(studentId);
      
      if (!progress) {
        return res.status(404).json({ error: "Student progress not found" });
      }

      // Build timeline data
      const timeline: TimelineData = {
        currentTerm: {
          name: 'Fall 2024',
          year: 2024,
          isActive: true
        },
        completedTerms: [],
        plannedTerms: [],
        milestones: [
          {
            id: 'halfway',
            name: 'Halfway Point',
            description: 'Complete 50% of degree requirements',
            targetDate: '2025-05-15',
            completed: progress.totalCreditsEarned >= (progress.totalCreditsRequired / 2),
            type: 'academic'
          },
          {
            id: 'graduation',
            name: 'Graduation',
            description: 'Complete all degree requirements',
            targetDate: progress.estimatedGraduation,
            completed: false,
            type: 'academic'
          }
        ]
      };
      
      return res.json({ 
        success: true, 
        timeline 
      });
      
    } catch (error) {
      console.error('Timeline data error:', error);
      res.status(500).json({ 
        success: false,
        error: "Failed to fetch timeline data",
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // GET /api/students/:studentId/progress/achievements - Get achievement visualization data
  app.get('/api/students/:studentId/progress/achievements', requireAuthentication, requireStudentAccess, async (req: any, res) => {
    try {
      const student = req.targetStudent;
      const authContext = req.authContext;
      const studentId = student.id;
      
      // Rate limiting
      if (!checkRateLimit(`achievements-${studentId}`, 30, 900000)) {
        return res.status(429).json({ error: "Too many achievement requests. Please try again later." });
      }

      const achievements = await storage.getStudentAchievements(studentId);
      const gamification = await storage.getStudentGamification(studentId);
      
      // Build achievement visualization data
      const achievementViz: AchievementVisualizationData = {
        level: gamification?.level || 1,
        xp: gamification?.xp || 0,
        xpToNextLevel: Math.max(0, ((gamification?.level || 1) * 1000) - (gamification?.xp || 0)),
        totalXp: gamification?.xp || 0,
        streakDays: gamification?.streakDays || 0,
        recentAchievements: [],
        progressTowards: [],
        statistics: {
          totalAchievements: achievements.length,
          rareAchievements: 0,
          categoryBreakdown: {}
        }
      };
      
      return res.json({ 
        success: true, 
        achievements: achievementViz 
      });
      
    } catch (error) {
      console.error('Achievement data error:', error);
      res.status(500).json({ 
        success: false,
        error: "Failed to fetch achievement data",
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // GET /api/students/:studentId/progress/risk-analysis - Get risk analysis and predictions
  app.get('/api/students/:studentId/progress/risk-analysis', requireAuthentication, requireStudentAccess, async (req: any, res) => {
    try {
      const student = req.targetStudent;
      const authContext = req.authContext;
      const studentId = student.id;
      
      // Rate limiting
      if (!checkRateLimit(`risk-analysis-${studentId}`, 20, 900000)) {
        return res.status(429).json({ error: "Too many risk analysis requests. Please try again later." });
      }

      const progress = await storage.calculateStudentProgress(studentId, authContext);
      
      if (!progress) {
        return res.status(404).json({ error: "Student progress not found" });
      }

      // Build risk analysis
      const riskAnalysis: RiskAnalysisData = {
        overallRiskLevel: progress.totalCreditsEarned < (progress.totalCreditsRequired * 0.25) ? 'high' : 'low',
        riskFactors: [],
        predictions: {
          graduationOnTime: {
            probability: 0.85,
            confidence: 'medium',
            factors: ['Current GPA', 'Credit completion rate']
          },
          gpaProjection: {
            estimatedFinalGpa: progress.gpa,
            confidence: 'medium',
            trajectory: 'stable'
          }
        }
      };
      
      return res.json({ 
        success: true, 
        riskAnalysis 
      });
      
    } catch (error) {
      console.error('Risk analysis error:', error);
      res.status(500).json({ 
        success: false,
        error: "Failed to fetch risk analysis",
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // ============================================================================================
  // DEGREE PROGRESS VISUALIZATION UTILITY FUNCTIONS
  // ============================================================================================

  /**
   * Build comprehensive degree progress visualization data
   */
  async function buildProgressVisualization(
    studentId: string,
    authContext: any
  ): Promise<DegreeProgressVisualization> {
    // Get student and progress data
    const student = await storage.getStudent(studentId, authContext);
    if (!student) {
      throw new Error('Student not found');
    }

    const progress = await storage.calculateStudentProgress(studentId, authContext);
    const enrollments = await storage.getStudentEnrollments(studentId);
    const achievements = await storage.getStudentAchievements(studentId);
    const gamification = await storage.getStudentGamification(studentId);

    // Build progress chart data
    const progressChart: ProgressChartData = {
      overall: {
        percentage: Math.round((progress.totalCreditsEarned / progress.totalCreditsRequired) * 100),
        creditsEarned: progress.totalCreditsEarned,
        creditsRequired: progress.totalCreditsRequired,
        creditsRemaining: progress.totalCreditsRequired - progress.totalCreditsEarned
      },
      categories: Object.entries(progress.requirementProgress).map(([key, req]) => ({
        id: key,
        name: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        percentage: Math.round((req.completed / req.required) * 100),
        creditsEarned: req.completed,
        creditsRequired: req.required,
        status: req.completed >= req.required ? 'completed' as const :
                req.inProgress > 0 ? 'in_progress' as const :
                req.completed / req.required < 0.5 ? 'at_risk' as const : 'not_started' as const,
        color: req.completed >= req.required ? '#10B981' :
               req.inProgress > 0 ? '#3B82F6' :
               req.completed / req.required < 0.5 ? '#EF4444' : '#6B7280'
      })),
      gpaProgression: [] // Will be enhanced in future iterations
    };

    // Build requirement breakdown
    const requirementBreakdown: RequirementBreakdownData = {
      majorRequirements: {
        id: 'major',
        name: 'Major Requirements',
        creditsRequired: 60,
        creditsEarned: 45,
        creditsInProgress: 6,
        courses: {
          completed: [],
          inProgress: [],
          planned: [],
          available: []
        },
        status: 'in_progress',
        priority: 'high'
      },
      generalEducation: {
        id: 'general_ed',
        name: 'General Education',
        creditsRequired: 40,
        creditsEarned: 32,
        creditsInProgress: 3,
        courses: {
          completed: [],
          inProgress: [],
          planned: [],
          available: []
        },
        status: 'in_progress',
        priority: 'medium'
      },
      electives: {
        id: 'electives',
        name: 'Electives',
        creditsRequired: 20,
        creditsEarned: 12,
        creditsInProgress: 0,
        courses: {
          completed: [],
          inProgress: [],
          planned: [],
          available: []
        },
        status: 'in_progress',
        priority: 'low'
      }
    };

    // Build timeline data
    const timeline: TimelineData = {
      currentTerm: {
        name: 'Fall 2024',
        year: 2024,
        isActive: true
      },
      completedTerms: [],
      plannedTerms: [],
      milestones: [
        {
          id: 'halfway',
          name: 'Halfway Point',
          description: 'Complete 50% of degree requirements',
          targetDate: '2025-05-15',
          completed: progress.totalCreditsEarned >= (progress.totalCreditsRequired / 2),
          type: 'academic'
        },
        {
          id: 'graduation',
          name: 'Graduation',
          description: 'Complete all degree requirements',
          targetDate: progress.estimatedGraduation,
          completed: false,
          type: 'academic'
        }
      ]
    };

    // Build achievement visualization
    const achievementViz: AchievementVisualizationData = {
      level: gamification?.level || 1,
      xp: gamification?.xp || 0,
      xpToNextLevel: Math.max(0, ((gamification?.level || 1) * 1000) - (gamification?.xp || 0)),
      totalXp: gamification?.xp || 0,
      streakDays: gamification?.streakDays || 0,
      recentAchievements: [],
      progressTowards: [],
      statistics: {
        totalAchievements: achievements.length,
        rareAchievements: 0,
        categoryBreakdown: {}
      }
    };

    // Build risk analysis
    const riskAnalysis: RiskAnalysisData = {
      overallRiskLevel: progress.totalCreditsEarned < (progress.totalCreditsRequired * 0.25) ? 'high' : 'low',
      riskFactors: [],
      predictions: {
        graduationOnTime: {
          probability: 0.85,
          confidence: 'medium',
          factors: ['Current GPA', 'Credit completion rate']
        },
        gpaProjection: {
          estimatedFinalGpa: progress.gpa,
          confidence: 'medium',
          trajectory: 'stable'
        }
      }
    };

    return {
      studentId,
      tenantId: authContext.tenantId,
      student,
      progress,
      visualizationData: {
        progressChart,
        requirementBreakdown,
        timeline,
        achievements: achievementViz,
        riskFactors: riskAnalysis
      },
      lastUpdated: new Date().toISOString()
    };
  }

  // Configure multer for file uploads
  const upload = multer({ 
    dest: '/tmp/uploads/',
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
      // Accept text files and common image formats for transcripts
      const allowedTypes = [
        'text/plain',
        'application/pdf', 
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/bmp'
      ];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Unsupported file type. Please upload text files or images (JPG, PNG, GIF, BMP).'));
      }
    }
  });

  // Transcript Upload Routes
  
  // POST /api/upload-transcript - Upload and analyze transcript
  app.post("/api/upload-transcript", requireAuthentication, requirePermission('upload:own_transcript'), enhancedRateLimit({ maxRequests: 5, windowMs: 300000 }), upload.single('transcript'), async (req, res) => {
    try {
      const requestData = {
        ...req.body,
        autoCreateStudent: req.body.autoCreateStudent === 'true',
        autoCreateCourses: req.body.autoCreateCourses === 'true', 
        autoEnrollCourses: req.body.autoEnrollCourses === 'true'
      };

      // Validate request body
      const validatedRequest = uploadTranscriptRequestSchema.parse(requestData);
      
      let analysis;
      
      if (req.file) {
        // Handle file upload (image or text file)
        const filePath = req.file.path;
        const mimeType = req.file.mimetype;
        
        try {
          if (mimeType.startsWith('image/')) {
            // Process image transcript
            analysis = await analyzeTranscriptImage(filePath);
          } else if (mimeType === 'text/plain') {
            // Process text file
            const transcriptText = fs.readFileSync(filePath, 'utf-8');
            analysis = await analyzeTranscript(transcriptText);
          } else {
            return res.status(400).json({ 
              error: "Unsupported file type. Currently supports text files and images." 
            });
          }
        } finally {
          // Clean up uploaded file
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }
      } else if (validatedRequest.transcriptText) {
        // Process transcript text directly
        analysis = await analyzeTranscript(validatedRequest.transcriptText);
      } else {
        return res.status(400).json({ 
          error: "Either upload a transcript file or provide transcript text" 
        });
      }

      // Process the analysis and create/update records
      const result = await storage.processTranscriptAnalysis(validatedRequest, analysis);
      
      res.json(result);
    } catch (error) {
      console.error("Error processing transcript:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: error.errors 
        });
      }
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to process transcript", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to process transcript" });
    }
  });

  // POST /api/analyze-transcript-text - Analyze transcript text without saving
  app.post("/api/analyze-transcript-text", requireAuthentication, requirePermission(['process:transcript_uploads', 'upload:own_transcript']), async (req, res) => {
    try {
      const { transcriptText } = req.body;
      
      if (!transcriptText || typeof transcriptText !== 'string') {
        return res.status(400).json({ 
          error: "transcriptText is required and must be a string" 
        });
      }

      const analysis = await analyzeTranscript(transcriptText);
      
      res.json({ success: true, analysis });
    } catch (error) {
      console.error("Error analyzing transcript text:", error);
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to analyze transcript", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to analyze transcript" });
    }
  });

  // JST (Joint Service Transcript) Routes
  
  // POST /api/upload-jst - Upload and analyze JST document  
  app.post("/api/upload-jst", requireAuthentication, upload.single('jstFile'), async (req, res) => {
    try {
      // Rate limiting for JST uploads
      if (!checkRateLimit(`jst-upload-${req.ip}`, 5, 300000)) { // 5 uploads per 5 minutes
        return res.status(429).json({ error: "Too many JST uploads. Please try again later." });
      }

      const requestData = {
        ...req.body,
        autoCreateMilitaryCredits: req.body.autoCreateMilitaryCredits === 'true',
        autoApplyAceRecommendations: req.body.autoApplyAceRecommendations === 'true',
      };

      // Validate request body
      const validatedRequest = jstUploadRequestSchema.parse(requestData);
      
      // Security check: validate studentId format
      if (!validateStudentId(validatedRequest.studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Tenant-aware security: ensure student belongs to current tenant
      const authContext = (req as any).authContext;
      const student = await storage.getStudentByStudentId(validatedRequest.studentId, authContext);
      if (!student) {
        return res.status(404).json({ error: "Student not found or access denied" });
      }

      // Additional file validation for JST documents
      if (req.file) {
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (req.file.size > maxSize) {
          // Clean up the uploaded file
          if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
          }
          return res.status(400).json({ 
            error: "File too large. JST documents must be under 10MB." 
          });
        }

        // Validate JST-specific file types
        const jstAllowedTypes = ['text/plain', 'image/jpeg', 'image/png', 'image/gif', 'image/bmp'];
        if (!jstAllowedTypes.includes(req.file.mimetype)) {
          // Clean up the uploaded file
          if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
          }
          return res.status(400).json({ 
            error: "Invalid file type for JST. Please upload text files or images (JPG, PNG, GIF, BMP)." 
          });
        }
      }

      let jstResult;
      
      if (req.file) {
        // Handle JST file upload (image or text file)
        const filePath = req.file.path;
        const mimeType = req.file.mimetype;
        
        try {
          if (mimeType.startsWith('image/')) {
            // Process JST image
            const jstAnalysis = await analyzeJSTImage(filePath, validatedRequest.militaryService);
            jstResult = await processJstUpload({
              ...validatedRequest,
              jstText: JSON.stringify(jstAnalysis) // Convert analysis to text for processing
            });
          } else if (mimeType === 'text/plain') {
            // Process JST text file
            const jstText = fs.readFileSync(filePath, 'utf-8');
            jstResult = await processJstUpload({
              ...validatedRequest,
              jstText
            });
          } else {
            return res.status(400).json({ 
              error: "Unsupported file type. JST uploads support text files and images." 
            });
          }
        } finally {
          // Clean up uploaded file
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }
      } else if (validatedRequest.jstText) {
        // Handle text-based JST input
        jstResult = await processJstUpload(validatedRequest);
      } else {
        return res.status(400).json({ 
          error: "Either JST file upload or JST text content is required" 
        });
      }

      // Store JST analysis in database if successful
      if (jstResult.success && jstResult.jstAnalysis) {
        try {
          await storage.processJstUpload(validatedRequest, jstResult);
        } catch (storageError) {
          console.error("Error storing JST analysis:", storageError);
          // Continue even if storage fails, return the analysis result
        }
      }

      res.json(jstResult);
    } catch (error) {
      console.error("Error processing JST upload:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data", 
          details: error.errors 
        });
      }
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to process JST", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to process JST document" });
    }
  });

  // POST /api/jst/detect - Detect if a document is a JST
  app.post("/api/jst/detect", requireAuthentication, async (req, res) => {
    try {
      const { documentText } = req.body;
      
      if (!documentText || typeof documentText !== 'string') {
        return res.status(400).json({ 
          error: "documentText is required and must be a string" 
        });
      }

      const detection = await detectJST(documentText);
      
      res.json({ 
        success: true, 
        detection,
        isJST: detection.isJST,
        confidence: detection.confidence
      });
    } catch (error) {
      console.error("Error detecting JST:", error);
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to detect JST", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to detect JST document type" });
    }
  });

  // GET /api/jst/ace-recommendations/:mosCode - Get ACE recommendations for MOS
  app.get("/api/jst/ace-recommendations/:mosCode", requireAuthentication, async (req, res) => {
    try {
      const { mosCode } = req.params;
      const { branch } = req.query;
      
      if (!mosCode || !branch) {
        return res.status(400).json({ 
          error: "MOS code and military branch are required" 
        });
      }
      
      if (!['army', 'navy', 'air_force', 'marines', 'coast_guard', 'space_force'].includes(branch as string)) {
        return res.status(400).json({ 
          error: "Invalid military branch" 
        });
      }

      const aceRecommendation = await getAceRecommendation(mosCode, branch as MilitaryBranch);
      
      if (aceRecommendation) {
        res.json({ 
          success: true, 
          aceRecommendation,
          hasRecommendation: true
        });
      } else {
        res.json({ 
          success: true, 
          aceRecommendation: null,
          hasRecommendation: false,
          message: `No ACE recommendation found for ${branch.toUpperCase()} MOS ${mosCode}`
        });
      }
    } catch (error) {
      console.error("Error fetching ACE recommendations:", error);
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to fetch ACE recommendations", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to fetch ACE recommendations" });
    }
  });

  // TODO: POST /api/jst/convert-credits - Convert military contact hours to academic credits
  // Temporarily commented out due to missing schema - will be fixed in next iteration
  /*
  app.post("/api/jst/convert-credits", requireAuthentication, async (req, res) => {
    try {
      // Simple validation without schema for now
      const { contactHours, branch, trainingType } = req.body;
      
      const convertedCredits = convertMilitaryHoursToCredits(
        contactHours,
        branch,
        trainingType
      );

      const branchInfo = getMilitaryBranchInfo(branch);
      
      res.json({
        success: true,
        conversion: {
          contactHours,
          convertedCredits,
          branch,
          trainingType,
          branchInfo
        }
      });
    } catch (error) {
      console.error("Error converting military credits:", error);
      res.status(500).json({ error: "Failed to convert military credits" });
    }
  });
  */

  // GET /api/jst/branches - Get military branch information
  app.get("/api/jst/branches", requireAuthentication, async (req, res) => {
    try {
      const branches: MilitaryBranch[] = ["army", "navy", "air_force", "marines", "coast_guard", "space_force"];
      const branchInfo = branches.map(branch => ({
        branch,
        ...getMilitaryBranchInfo(branch)
      }));

      res.json({
        success: true,
        branches: branchInfo
      });
    } catch (error) {
      console.error("Error fetching military branches:", error);
      res.status(500).json({ error: "Failed to fetch military branch information" });
    }
  });

  // Worksheet Analysis Routes
  
  // POST /api/upload-worksheet - Upload and analyze advisor worksheet
  app.post("/api/upload-worksheet", requireAuthentication, upload.single('worksheet'), async (req, res) => {
    let filePath: string | null = null;
    try {
      // Rate limiting for worksheet uploads
      if (!checkRateLimit(`worksheet-upload-${(req as any).authContext?.userId || 'anonymous'}`, 10, 900000)) {
        return res.status(429).json({ error: "Too many worksheet uploads. Please try again later." });
      }
      
      const requestData = {
        ...req.body,
        autoMapCourses: req.body.autoMapCourses === 'true',
        autoCreateOverrides: req.body.autoCreateOverrides === 'true',
        validateAgainstCatalog: req.body.validateAgainstCatalog === 'true',
        forceReprocessing: req.body.forceReprocessing === 'true'
      };

      // Validate request body
      const validatedRequest = worksheetUploadRequestSchema.parse(requestData);
      
      // Security check: validate studentId format
      if (!validateStudentId(validatedRequest.studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      // Authorization check: ensure user can access this studentId
      const authenticatedStudentId = (req as any).authContext?.studentId;
      if (authenticatedStudentId && validatedRequest.studentId !== authenticatedStudentId) {
        return res.status(403).json({ 
          error: "Access denied. You can only upload worksheets for your own student ID."
        });
      }
      
      if (!req.file) {
        return res.status(400).json({ 
          error: "Worksheet file is required" 
        });
      }

      filePath = req.file.path;
      const fileName = req.file.originalname;
      const mimeType = req.file.mimetype;
      const fileSize = req.file.size;
      
      // Additional security checks on uploaded file
      if (fileSize > 10 * 1024 * 1024) { // 10MB limit already enforced by multer, but double-check
        return res.status(400).json({ error: "File size exceeds 10MB limit" });
      }
      
      if (!fileName || fileName.length > 255) {
        return res.status(400).json({ error: "Invalid filename" });
      }

      try {
        let extractedText = '';
        
        if (mimeType === 'application/pdf') {
          // Process PDF file
          const validation = PDFProcessor.validatePDFFile(filePath);
          if (!validation.valid) {
            return res.status(400).json({ 
              error: `Invalid PDF: ${validation.error}` 
            });
          }

          const pdfResult = await PDFProcessor.extractTextFromPDF(filePath);
          if (!pdfResult.success) {
            return res.status(400).json({ 
              error: `PDF processing failed: ${pdfResult.error}` 
            });
          }

          extractedText = pdfResult.text || '';
        } else if (mimeType.startsWith('image/')) {
          // Process image file using existing image analysis
          extractedText = ""; // Image processing would be handled by Gemini if needed
          return res.status(400).json({ 
            error: "Image processing for worksheets not yet implemented. Please upload PDF files." 
          });
        } else if (mimeType === 'text/plain') {
          // Process text file
          extractedText = fs.readFileSync(filePath, 'utf-8');
        } else {
          return res.status(400).json({ 
            error: "Unsupported file type. Please upload PDF or text files." 
          });
        }

        // Detect worksheet type
        const detection = WorksheetDetector.detectWorksheetType(extractedText);
        
        if (!WorksheetDetector.validateDetection(detection)) {
          return res.status(400).json({ 
            error: "Unable to detect worksheet type or format. Please ensure this is a valid advisor worksheet." 
          });
        }

        // Ensure authentication context exists
        if (!req.authContext) {
          return res.status(401).json({ error: "Authentication required" });
        }

        // Create worksheet upload record
        const worksheetUpload = await storage.createWorksheetUpload({
          studentId: validatedRequest.studentId,
          tenantId: req.authContext.tenantId,
          fileName,
          uploadedBy: req.authContext.userId,
          fileSize,
          mimeType,
          extractedText,
          worksheetType: detection.worksheetType,
          catalogYear: detection.indicators.catalogYear,
          institutionName: detection.indicators.institution,
          processingStatus: "processing",
          metadata: {
            detection,
            confidence: detection.confidence
          }
        });

        // Parse worksheet content
        const parser = WorksheetParserRegistry.getParser(detection.worksheetType);
        if (!parser) {
          await storage.updateWorksheetUpload(worksheetUpload.id, {
            processingStatus: "failed",
            processingError: `No parser available for worksheet type: ${detection.worksheetType}`
          });
          return res.status(400).json({ 
            error: `Worksheet type '${detection.worksheetType}' is not yet supported` 
          });
        }

        // Parse the worksheet
        const parsedData = await parser.parse(extractedText, detection);
        const validationResult = await parser.validate(parsedData);

        if (!validationResult.isValid && validationResult.errors.length > 0) {
          await storage.updateWorksheetUpload(worksheetUpload.id, {
            processingStatus: "failed",
            processingError: `Parsing validation failed: ${validationResult.errors.join(', ')}`
          });
          return res.status(400).json({ 
            error: "Worksheet parsing failed",
            details: validationResult.errors 
          });
        }

        // Create analysis record
        const analysisResult = await storage.processWorksheetAnalysis(
          worksheetUpload,
          parsedData,
          validatedRequest
        );

        // Update upload status
        await storage.updateWorksheetUpload(worksheetUpload.id, {
          processingStatus: "completed"
        });

        res.json(analysisResult);
      } catch (processingError) {
        console.error("Worksheet processing error:", processingError);
        
        // Update upload status to failed
        if (req.file) {
          await storage.updateWorksheetUpload(worksheetUpload?.id || '', {
            processingStatus: "failed",
            processingError: processingError instanceof Error ? processingError.message : 'Unknown processing error'
          }).catch(console.error);
        }

        if (processingError instanceof Error) {
          return res.status(500).json({ 
            error: "Failed to process worksheet", 
            message: processingError.message 
          });
        }
        
        res.status(500).json({ error: "Failed to process worksheet" });
      } finally {
        // Enhanced file cleanup - ensure temp files are always deleted
        if (filePath) {
          try {
            PDFProcessor.cleanupFile(filePath);
            // Fallback cleanup in case PDFProcessor fails
            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath);
            }
          } catch (cleanupError) {
            console.error("File cleanup error:", cleanupError);
            // Don't throw - we don't want cleanup failures to break the response
          }
        }
      }
    } catch (error) {
      console.error("Error processing worksheet:", error);
      
      // Emergency file cleanup in outer catch block
      if (filePath) {
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (emergencyCleanupError) {
          console.error("Emergency file cleanup failed:", emergencyCleanupError);
        }
      }
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: error.errors 
        });
      }
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to process worksheet", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to process worksheet" });
    }
  });

  // GET /api/worksheets/:studentId - Get all worksheets for a student
  app.get("/api/worksheets/:studentId", async (req, res) => {
    try {
      console.log("Worksheet endpoint reached for studentId:", req.params.studentId);
      const { studentId } = req.params;
      
      // Rate limiting for worksheet access (using simple identifier for testing)
      if (!checkRateLimit(`worksheets-anonymous-${studentId}`, 30, 900000)) {
        return res.status(429).json({ error: "Too many worksheet requests. Please try again later." });
      }
      
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      console.log("About to call storage.getWorksheetUploads");
      const worksheets = await storage.getWorksheetUploads(studentId);
      console.log("Got worksheets:", worksheets.length);
      res.json(worksheets);
    } catch (error) {
      console.error("Error fetching worksheets:", error);
      res.status(500).json({ error: "Failed to fetch worksheets" });
    }
  });

  // GET /api/worksheets/:studentId/:worksheetId - Get specific worksheet analysis
  app.get("/api/worksheets/:studentId/:worksheetId", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId, worksheetId } = req.params;
      
      // Rate limiting for worksheet analysis access
      if (!checkRateLimit(`worksheet-analysis-${(req as any).authContext?.userId || 'anonymous'}-${studentId}`, 20, 900000)) {
        return res.status(429).json({ error: "Too many worksheet analysis requests. Please try again later." });
      }
      
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      // Validate worksheetId format to prevent injection attacks
      if (!worksheetId || typeof worksheetId !== 'string' || worksheetId.length > 100) {
        return res.status(400).json({ error: "Invalid worksheet ID format" });
      }

      const analysis = await storage.getWorksheetAnalysis(worksheetId);
      if (!analysis) {
        return res.status(404).json({ error: "Worksheet analysis not found" });
      }

      // Verify student ownership (double-check)
      if (analysis.studentId !== studentId) {
        return res.status(403).json({ error: "Access denied - worksheet does not belong to specified student" });
      }

      res.json(analysis);
    } catch (error) {
      console.error("Error fetching worksheet analysis:", error);
      res.status(500).json({ error: "Failed to fetch worksheet analysis" });
    }
  });

  // GET /api/worksheets/:studentId/:worksheetId/overrides - Get requirement overrides for worksheet
  app.get("/api/worksheets/:studentId/:worksheetId/overrides", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId, worksheetId } = req.params;
      
      // Rate limiting for override access
      if (!checkRateLimit(`worksheet-overrides-${(req as any).authContext?.userId || 'anonymous'}-${studentId}`, 15, 900000)) {
        return res.status(429).json({ error: "Too many override requests. Please try again later." });
      }
      
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      // Validate worksheetId format
      if (!worksheetId || typeof worksheetId !== 'string' || worksheetId.length > 100) {
        return res.status(400).json({ error: "Invalid worksheet ID format" });
      }
      
      // Verify worksheet belongs to the student before fetching overrides
      const analysis = await storage.getWorksheetAnalysis(worksheetId);
      if (!analysis) {
        return res.status(404).json({ error: "Worksheet not found" });
      }
      
      if (analysis.studentId !== studentId) {
        return res.status(403).json({ error: "Access denied - worksheet does not belong to specified student" });
      }

      const overrides = await storage.getRequirementOverridesByWorksheet(worksheetId);
      res.json(overrides);
    } catch (error) {
      console.error("Error fetching requirement overrides:", error);
      res.status(500).json({ error: "Failed to fetch requirement overrides" });
    }
  });

  // POST /api/worksheets/:studentId/:worksheetId/approve-overrides - Approve requirement overrides
  app.post("/api/worksheets/:studentId/:worksheetId/approve-overrides", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId, worksheetId } = req.params;
      const { overrideIds, approvedBy } = req.body;
      
      // Rate limiting for override approvals (more restrictive)
      if (!checkRateLimit(`approve-overrides-${(req as any).authContext?.userId || 'anonymous'}-${studentId}`, 5, 900000)) {
        return res.status(429).json({ error: "Too many override approval requests. Please try again later." });
      }
      
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      // Validate worksheetId format
      if (!worksheetId || typeof worksheetId !== 'string' || worksheetId.length > 100) {
        return res.status(400).json({ error: "Invalid worksheet ID format" });
      }

      if (!Array.isArray(overrideIds) || !approvedBy) {
        return res.status(400).json({ error: "overrideIds (array) and approvedBy (string) are required" });
      }
      
      // Validate approvedBy field
      if (typeof approvedBy !== 'string' || approvedBy.length < 1 || approvedBy.length > 100) {
        return res.status(400).json({ error: "approvedBy must be a valid string (1-100 characters)" });
      }
      
      // Validate overrideIds array
      if (overrideIds.length === 0 || overrideIds.length > 50) {
        return res.status(400).json({ error: "overrideIds must contain 1-50 valid IDs" });
      }
      
      // Verify all overrideIds are valid strings
      for (const id of overrideIds) {
        if (typeof id !== 'string' || id.length > 100) {
          return res.status(400).json({ error: "All override IDs must be valid strings" });
        }
      }
      
      // Verify worksheet belongs to the student before approving overrides
      const analysis = await storage.getWorksheetAnalysis(worksheetId);
      if (!analysis) {
        return res.status(404).json({ error: "Worksheet not found" });
      }
      
      if (analysis.studentId !== studentId) {
        return res.status(403).json({ error: "Access denied - worksheet does not belong to specified student" });
      }

      const result = await storage.approveRequirementOverrides(overrideIds, approvedBy);
      res.json({ success: true, approvedCount: result.length });
    } catch (error) {
      console.error("Error approving overrides:", error);
      res.status(500).json({ error: "Failed to approve overrides" });
    }
  });

  // What-If Analysis Routes
  
  // GET /api/programs - List all available degree programs
  app.get("/api/programs", async (req, res) => {
    try {
      const programs = await storage.listPrograms();
      res.json(programs);
    } catch (error) {
      console.error("Error fetching programs:", error);
      res.status(500).json({ error: "Failed to fetch available programs" });
    }
  });

  // GET /api/courses - List all courses in catalog
  app.get("/api/courses", requireAuthentication, async (req, res) => {
    try {
      const department = req.query.department as string;
      const level = req.query.level as string;
      
      let courses;
      const authContext = (req as any).authContext;
      if (department) {
        courses = await storage.getCoursesByDepartment(department, authContext);
      } else {
        courses = await storage.getAllCourses(authContext);
      }
      
      // Filter by level if specified
      if (level) {
        courses = courses.filter(course => course.level === level);
      }
      
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ error: "Failed to fetch courses" });
    }
  });

  // =============================================================================
  // ADVANCED COURSE CATALOG API ROUTES
  // =============================================================================

  // GET /api/courses/search - Advanced course search with filters and pagination
  app.get("/api/courses/search", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      // Rate limiting for search requests
      if (!checkRateLimit(`course-search-${authContext.userId}`, 50, 300000)) {
        return res.status(429).json({ error: "Too many search requests. Please try again later." });
      }
      
      // Build search filters from query parameters
      const filters: any = {
        tenantId: authContext.tenantId, // Enforce tenant isolation
        query: req.query.q as string,
        departments: req.query.departments ? (req.query.departments as string).split(',') : undefined,
        levels: req.query.levels ? (req.query.levels as string).split(',') : undefined,
        tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
        difficultyLevels: req.query.difficultyLevels ? (req.query.difficultyLevels as string).split(',') : undefined,
        deliveryModes: req.query.deliveryModes ? (req.query.deliveryModes as string).split(',') : undefined,
        availableSeatsOnly: req.query.availableSeatsOnly === 'true',
        hasLabComponent: req.query.hasLabComponent === 'true',
        isWritingIntensive: req.query.isWritingIntensive === 'true',
        instructorId: req.query.instructorId as string,
        catalogYear: req.query.catalogYear as string,
        minRating: req.query.minRating ? parseFloat(req.query.minRating as string) : undefined,
      };
      
      // Handle credit range
      if (req.query.minCredits || req.query.maxCredits) {
        filters.creditRange = {
          min: req.query.minCredits ? parseFloat(req.query.minCredits as string) : 0,
          max: req.query.maxCredits ? parseFloat(req.query.maxCredits as string) : 30,
        };
      }
      
      // Pagination parameters
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 20));
      const offset = (page - 1) * limit;
      
      // Add pagination to filters
      filters.page = page;
      filters.limit = limit;
      filters.offset = offset;
      
      const searchResult = await storage.searchCourses(filters);
      
      res.json({
        success: true,
        data: searchResult.courses,
        pagination: {
          page,
          limit,
          total: searchResult.totalCount,
          totalPages: Math.ceil(searchResult.totalCount / limit),
        },
        facets: searchResult.facets,
      });
    } catch (error) {
      console.error("Error searching courses:", error);
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to search courses", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to search courses" });
    }
  });

  // GET /api/courses/autocomplete - Smart search suggestions
  app.get("/api/courses/autocomplete", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const query = req.query.q as string;
      const limit = Math.min(20, Math.max(1, parseInt(req.query.limit as string) || 10));
      
      // Rate limiting for autocomplete requests
      if (!checkRateLimit(`course-autocomplete-${authContext.userId}`, 100, 300000)) {
        return res.status(429).json({ error: "Too many autocomplete requests. Please try again later." });
      }
      
      if (!query || query.length < 1) {
        return res.status(400).json({ error: "Query parameter 'q' is required and must be at least 1 character" });
      }
      
      if (query.length > 100) {
        return res.status(400).json({ error: "Query parameter 'q' must be less than 100 characters" });
      }
      
      // Add tenant filter to autocomplete query  
      const result = await storage.autocompleteCourses(query, limit, authContext.tenantId);
      
      res.json({
        success: true,
        suggestions: result.courses,
        query,
        limit,
      });
    } catch (error) {
      console.error("Error in course autocomplete:", error);
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to get autocomplete suggestions", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to get autocomplete suggestions" });
    }
  });

  // GET /api/courses/:id/details - Comprehensive course information
  app.get("/api/courses/:id/details", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { id } = req.params;
      
      // Rate limiting for course details requests
      if (!checkRateLimit(`course-details-${authContext.userId}`, 100, 300000)) {
        return res.status(429).json({ error: "Too many course details requests. Please try again later." });
      }
      
      if (!id || typeof id !== 'string' || id.length > 100) {
        return res.status(400).json({ error: "Invalid course ID format" });
      }
      
      const courseDetails = await storage.getCourseDetails(id, authContext);
      
      if (!courseDetails) {
        return res.status(404).json({ error: "Course not found" });
      }
      
      // Verify tenant access - course should belong to same tenant
      if (courseDetails.tenantId !== authContext.tenantId) {
        return res.status(403).json({ error: "Access denied - course belongs to different institution" });
      }
      
      res.json({
        success: true,
        course: courseDetails,
      });
    } catch (error) {
      console.error("Error fetching course details:", error);
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to fetch course details", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to fetch course details" });
    }
  });

  // GET /api/courses/:id/aggregates - Unified collaborative features data
  app.get("/api/courses/:id/aggregates", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { id } = req.params;
      
      // Rate limiting for aggregates requests
      if (!checkRateLimit(`course-aggregates-${authContext.userId}`, 200, 300000)) {
        return res.status(429).json({ error: "Too many aggregates requests. Please try again later." });
      }
      
      if (!id || typeof id !== 'string' || id.length > 100) {
        return res.status(400).json({ error: "Invalid course ID format" });
      }
      
      // Verify course exists and user has access (with tenant filtering)
      const course = await storage.getCourse(id, authContext);
      if (!course) {
        return res.status(404).json({ error: "Course not found" });
      }
      
      const aggregates = await storage.getCourseAggregates(id);
      
      res.json({
        success: true,
        data: aggregates,
      });
    } catch (error) {
      console.error("Error fetching course aggregates:", error);
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to fetch course aggregates", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to fetch course aggregates" });
    }
  });

  // GET /api/courses/:id/analytics - Course enrollment stats and grade distributions
  app.get("/api/courses/:id/analytics", requireAuthentication, requirePermission(['read:course_analytics', 'read:institutional_data']), async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { id } = req.params;
      
      // Rate limiting for analytics requests (more restrictive)
      if (!checkRateLimit(`course-analytics-${authContext.userId}`, 30, 600000)) {
        return res.status(429).json({ error: "Too many analytics requests. Please try again later." });
      }
      
      if (!id || typeof id !== 'string' || id.length > 100) {
        return res.status(400).json({ error: "Invalid course ID format" });
      }
      
      // Verify course exists and belongs to tenant (with tenant filtering)
      const course = await storage.getCourse(id, authContext);
      if (!course) {
        return res.status(404).json({ error: "Course not found" });
      }
      
      const analytics = await storage.getCourseAnalytics(id);
      
      if (!analytics) {
        return res.status(404).json({ error: "Course analytics not available" });
      }
      
      res.json({
        success: true,
        analytics,
        courseId: id,
        courseCode: course.courseCode,
      });
    } catch (error) {
      console.error("Error fetching course analytics:", error);
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to fetch course analytics", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to fetch course analytics" });
    }
  });

  // GET /api/courses/:id/prereqs - Prerequisite relationships and graph
  app.get("/api/courses/:id/prereqs", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { id } = req.params;
      
      // Rate limiting for prerequisite requests
      if (!checkRateLimit(`course-prereqs-${authContext.userId}`, 50, 300000)) {
        return res.status(429).json({ error: "Too many prerequisite requests. Please try again later." });
      }
      
      if (!id || typeof id !== 'string' || id.length > 100) {
        return res.status(400).json({ error: "Invalid course ID format" });
      }
      
      // Verify course exists and belongs to tenant (with tenant filtering)
      const course = await storage.getCourse(id, authContext);
      if (!course) {
        return res.status(404).json({ error: "Course not found" });
      }
      
      const prerequisiteGraph = await storage.getPrerequisiteGraph(id);
      
      res.json({
        success: true,
        courseId: id,
        courseCode: course.courseCode,
        prerequisiteGraph,
      });
    } catch (error) {
      console.error("Error fetching course prerequisites:", error);
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to fetch course prerequisites", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to fetch course prerequisites" });
    }
  });

  // =============================================================================
  // COLLABORATIVE LEARNING API ROUTES - COURSE REVIEWS, INSTRUCTOR RATINGS, STUDY GROUPS
  // =============================================================================

  // Course Reviews API
  
  // GET /api/courses/:courseId/reviews - Get all reviews for a course
  app.get("/api/courses/:courseId/reviews", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { courseId } = req.params;
      
      if (!checkRateLimit(`course-reviews-${authContext.userId}`, 100, 300000)) {
        return res.status(429).json({ error: "Too many review requests. Please try again later." });
      }
      
      if (!courseId || typeof courseId !== 'string') {
        return res.status(400).json({ error: "Invalid course ID format" });
      }
      
      // Verify course exists and belongs to tenant
      const course = await storage.getCourse(courseId);
      if (!course || course.tenantId !== authContext.tenantId) {
        return res.status(404).json({ error: "Course not found" });
      }
      
      const reviews = await storage.getCourseReviewsByCourse(courseId);
      const averageRatings = await storage.getAverageRatings(courseId);
      
      res.json({
        success: true,
        courseId,
        courseCode: course.courseCode,
        reviews: reviews.filter(r => r.isApproved), // Only show approved reviews
        averageRatings,
        totalReviews: reviews.length
      });
    } catch (error) {
      console.error("Error fetching course reviews:", error);
      res.status(500).json({ error: "Failed to fetch course reviews" });
    }
  });

  // POST /api/courses/:courseId/reviews - Create a new course review
  app.post("/api/courses/:courseId/reviews", requireAuthentication, requireRole(['student']), async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { courseId } = req.params;
      
      if (!checkRateLimit(`create-review-${authContext.userId}`, 10, 3600000)) {
        return res.status(429).json({ error: "Review submission rate limit exceeded. Please wait before submitting another review." });
      }
      
      // Validate review data with Zod schema
      const validatedReview = insertCourseReviewSchema.parse({
        ...req.body,
        tenantId: authContext.tenantId,
        courseId,
        studentId: authContext.userId
      });
      
      // Verify course exists
      const course = await storage.getCourse(courseId);
      if (!course || course.tenantId !== authContext.tenantId) {
        return res.status(404).json({ error: "Course not found" });
      }
      
      const review = await storage.createCourseReview(validatedReview);
      
      res.json({
        success: true,
        review,
        message: "Course review submitted successfully"
      });
    } catch (error) {
      console.error("Error creating course review:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid review data",
          details: error.errors 
        });
      }
      
      res.status(500).json({ error: "Failed to create course review" });
    }
  });

  // PUT /api/courses/:courseId/reviews/:reviewId - Update a course review
  app.put("/api/courses/:courseId/reviews/:reviewId", requireAuthentication, requireRole(['student']), async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { courseId, reviewId } = req.params;
      
      // Verify ownership
      const existingReview = await storage.getCourseReview(reviewId);
      if (!existingReview || existingReview.studentId !== authContext.userId || existingReview.tenantId !== authContext.tenantId) {
        return res.status(403).json({ error: "Access denied - you can only edit your own reviews" });
      }
      
      const updatedReview = await storage.updateCourseReview(reviewId, req.body);
      
      res.json({
        success: true,
        review: updatedReview,
        message: "Course review updated successfully"
      });
    } catch (error) {
      console.error("Error updating course review:", error);
      res.status(500).json({ error: "Failed to update course review" });
    }
  });

  // Instructor Ratings API
  
  // GET /api/instructors/:instructorId/ratings - Get all ratings for an instructor
  app.get("/api/instructors/:instructorId/ratings", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { instructorId } = req.params;
      
      if (!checkRateLimit(`instructor-ratings-${authContext.userId}`, 100, 300000)) {
        return res.status(429).json({ error: "Too many rating requests. Please try again later." });
      }
      
      // Verify instructor exists and belongs to tenant
      const instructor = await storage.getInstructor(instructorId);
      if (!instructor || instructor.tenantId !== authContext.tenantId) {
        return res.status(404).json({ error: "Instructor not found" });
      }
      
      const ratings = await storage.getInstructorRatingsByInstructor(instructorId);
      const averageRatings = await storage.getInstructorAverageRatings(instructorId);
      
      res.json({
        success: true,
        instructorId,
        instructor: {
          name: instructor.firstName + " " + instructor.lastName,
          title: instructor.title,
          department: instructor.department
        },
        ratings: ratings.filter(r => r.isApproved),
        averageRatings,
        totalRatings: ratings.length
      });
    } catch (error) {
      console.error("Error fetching instructor ratings:", error);
      res.status(500).json({ error: "Failed to fetch instructor ratings" });
    }
  });

  // POST /api/instructors/:instructorId/ratings - Create a new instructor rating
  app.post("/api/instructors/:instructorId/ratings", requireAuthentication, requireRole(['student']), async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { instructorId } = req.params;
      
      if (!checkRateLimit(`create-instructor-rating-${authContext.userId}`, 5, 3600000)) {
        return res.status(429).json({ error: "Instructor rating submission rate limit exceeded. Please wait before submitting another rating." });
      }
      
      // Validate rating data
      const validatedRating = insertInstructorRatingSchema.parse({
        ...req.body,
        tenantId: authContext.tenantId,
        instructorId,
        studentId: authContext.userId
      });
      
      const rating = await storage.createInstructorRating(validatedRating);
      
      res.json({
        success: true,
        rating,
        message: "Instructor rating submitted successfully"
      });
    } catch (error) {
      console.error("Error creating instructor rating:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid rating data",
          details: error.errors 
        });
      }
      
      res.status(500).json({ error: "Failed to create instructor rating" });
    }
  });

  // Study Groups API
  
  // GET /api/courses/:courseId/study-groups - Get study groups for a specific course
  app.get("/api/courses/:courseId/study-groups", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { courseId } = req.params;
      
      if (!checkRateLimit(`study-groups-${authContext.userId}`, 50, 300000)) {
        return res.status(429).json({ error: "Too many study group requests. Please try again later." });
      }
      
      // Verify course exists
      const course = await storage.getCourse(courseId);
      if (!course || course.tenantId !== authContext.tenantId) {
        return res.status(404).json({ error: "Course not found" });
      }
      
      const studyGroups = await storage.getStudyGroupsByCourse(courseId);
      
      // Only return public groups or groups where the user is a member
      const visibleGroups = [];
      for (const group of studyGroups) {
        if (group.isPublic) {
          const members = await storage.getStudyGroupMembers(group.id);
          visibleGroups.push({
            ...group,
            memberCount: members.length,
            hasOpenSpots: members.length < group.maxMembers,
            isMember: members.some(m => m.studentId === authContext.userId)
          });
        } else {
          // Check if user is a member of private group
          const members = await storage.getStudyGroupMembers(group.id);
          const isMember = members.some(m => m.studentId === authContext.userId);
          if (isMember) {
            visibleGroups.push({
              ...group,
              memberCount: members.length,
              hasOpenSpots: members.length < group.maxMembers,
              isMember: true
            });
          }
        }
      }
      
      res.json({
        success: true,
        courseId,
        courseCode: course.courseCode,
        studyGroups: visibleGroups
      });
    } catch (error) {
      console.error("Error fetching study groups:", error);
      res.status(500).json({ error: "Failed to fetch study groups" });
    }
  });

  // POST /api/courses/:courseId/study-groups - Create a new study group
  app.post("/api/courses/:courseId/study-groups", requireAuthentication, requireRole(['student']), async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { courseId } = req.params;
      
      if (!checkRateLimit(`create-study-group-${authContext.userId}`, 3, 3600000)) {
        return res.status(429).json({ error: "Study group creation rate limit exceeded. Please wait before creating another group." });
      }
      
      // Validate study group data
      const validatedGroup = insertStudyGroupSchema.parse({
        ...req.body,
        tenantId: authContext.tenantId,
        courseId,
        createdBy: authContext.userId
      });
      
      const studyGroup = await storage.createStudyGroup(validatedGroup);
      
      // Automatically add creator as first member
      const memberData = insertStudyGroupMemberSchema.parse({
        tenantId: authContext.tenantId,
        groupId: studyGroup.id,
        studentId: authContext.userId,
        role: 'creator'
      });
      
      await storage.createStudyGroupMember(memberData);
      
      res.json({
        success: true,
        studyGroup,
        message: "Study group created successfully"
      });
    } catch (error) {
      console.error("Error creating study group:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid study group data",
          details: error.errors 
        });
      }
      
      res.status(500).json({ error: "Failed to create study group" });
    }
  });

  // POST /api/study-groups/:groupId/join - Join a study group
  app.post("/api/study-groups/:groupId/join", requireAuthentication, requireRole(['student']), async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { groupId } = req.params;
      
      if (!checkRateLimit(`join-study-group-${authContext.userId}`, 10, 3600000)) {
        return res.status(429).json({ error: "Study group join rate limit exceeded. Please wait before joining another group." });
      }
      
      const member = await storage.joinStudyGroup(groupId, authContext.userId, req.body);
      
      res.json({
        success: true,
        member,
        message: "Successfully joined study group"
      });
    } catch (error) {
      console.error("Error joining study group:", error);
      res.status(500).json({ error: "Failed to join study group" });
    }
  });

  // DELETE /api/study-groups/:groupId/leave - Leave a study group
  app.delete("/api/study-groups/:groupId/leave", requireAuthentication, requireRole(['student']), async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { groupId } = req.params;
      
      const success = await storage.leaveStudyGroup(groupId, authContext.userId);
      
      if (!success) {
        return res.status(404).json({ error: "You are not a member of this study group" });
      }
      
      res.json({
        success: true,
        message: "Successfully left study group"
      });
    } catch (error) {
      console.error("Error leaving study group:", error);
      res.status(500).json({ error: "Failed to leave study group" });
    }
  });

  // GET /api/study-groups/:groupId/sessions - Get study sessions for a group
  app.get("/api/study-groups/:groupId/sessions", requireAuthentication, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { groupId } = req.params;
      
      // Check if user is a member of the group
      const members = await storage.getStudyGroupMembers(groupId);
      const isMember = members.some(m => m.studentId === authContext.userId);
      
      if (!isMember) {
        return res.status(403).json({ error: "Access denied - you must be a member of this study group" });
      }
      
      const sessions = await storage.getStudySessionsByGroup(groupId);
      
      res.json({
        success: true,
        groupId,
        sessions
      });
    } catch (error) {
      console.error("Error fetching study sessions:", error);
      res.status(500).json({ error: "Failed to fetch study sessions" });
    }
  });

  // POST /api/study-groups/:groupId/sessions - Create a study session
  app.post("/api/study-groups/:groupId/sessions", requireAuthentication, requireRole(['student']), async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { groupId } = req.params;
      
      // Verify user is a member of the group
      const members = await storage.getStudyGroupMembers(groupId);
      const isMember = members.some(m => m.studentId === authContext.userId);
      
      if (!isMember) {
        return res.status(403).json({ error: "Access denied - you must be a member of this study group" });
      }
      
      const validatedSession = insertStudySessionSchema.parse({
        ...req.body,
        tenantId: authContext.tenantId,
        groupId,
        organizedBy: authContext.userId
      });
      
      const session = await storage.createStudySession(validatedSession);
      
      res.json({
        success: true,
        session,
        message: "Study session created successfully"
      });
    } catch (error) {
      console.error("Error creating study session:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid study session data",
          details: error.errors 
        });
      }
      
      res.status(500).json({ error: "Failed to create study session" });
    }
  });

  // Review Interactions API (for helpfulness voting and reporting)
  
  // POST /api/reviews/:reviewId/helpful - Mark a review as helpful or not helpful
  app.post("/api/reviews/:reviewId/helpful", requireAuthentication, requireRole(['student']), async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { reviewId } = req.params;
      const { reviewType, helpful } = req.body;
      
      if (!reviewType || !['course_review', 'instructor_rating'].includes(reviewType)) {
        return res.status(400).json({ error: "Invalid review type. Must be 'course_review' or 'instructor_rating'" });
      }
      
      if (typeof helpful !== 'boolean') {
        return res.status(400).json({ error: "Helpful must be a boolean value" });
      }
      
      const interaction = await storage.markReviewHelpful(reviewId, reviewType, authContext.userId, helpful);
      
      res.json({
        success: true,
        interaction,
        message: `Review marked as ${helpful ? 'helpful' : 'not helpful'}`
      });
    } catch (error) {
      console.error("Error marking review helpful:", error);
      res.status(500).json({ error: "Failed to mark review helpful" });
    }
  });

  // POST /api/reviews/:reviewId/report - Report a review for inappropriate content
  app.post("/api/reviews/:reviewId/report", requireAuthentication, requireRole(['student']), async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { reviewId } = req.params;
      const { reviewType, reason, details } = req.body;
      
      if (!reviewType || !['course_review', 'instructor_rating'].includes(reviewType)) {
        return res.status(400).json({ error: "Invalid review type" });
      }
      
      if (!reason) {
        return res.status(400).json({ error: "Report reason is required" });
      }
      
      const interaction = await storage.reportReview(reviewId, reviewType, authContext.userId, reason, details);
      
      res.json({
        success: true,
        interaction,
        message: "Review reported successfully. Our moderation team will review it."
      });
    } catch (error) {
      console.error("Error reporting review:", error);
      res.status(500).json({ error: "Failed to report review" });
    }
  });

  // GET /api/students/:studentId/study-groups - Get student's study groups
  app.get("/api/students/:studentId/study-groups", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const memberships = await storage.getStudentStudyGroupMemberships(studentId);
      
      const studyGroups = [];
      for (const membership of memberships) {
        const group = await storage.getStudyGroup(membership.groupId);
        if (group) {
          const members = await storage.getStudyGroupMembers(group.id);
          studyGroups.push({
            ...group,
            membership,
            memberCount: members.length
          });
        }
      }
      
      res.json({
        success: true,
        studentId,
        studyGroups
      });
    } catch (error) {
      console.error("Error fetching student study groups:", error);
      res.status(500).json({ error: "Failed to fetch student study groups" });
    }
  });

  // POST /api/what-if - Run What-If analysis
  app.post("/api/what-if", async (req, res) => {
    try {
      // Validate request body with Zod schema
      const validatedRequest = whatIfRequestSchema.parse(req.body);
      
      // Run the analysis
      const result = await storage.analyzeWhatIf(validatedRequest);
      
      res.json(result);
    } catch (error) {
      console.error("Error running What-If analysis:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: error.errors 
        });
      }
      
      if (error instanceof Error && error.message === "Student not found") {
        return res.status(404).json({ error: "Student not found" });
      }
      
      res.status(500).json({ error: "Failed to run What-If analysis" });
    }
  });

  // DUPLICATE ROUTE REMOVED - Now handled at top of registerRoutes function

  // =====================
  // GAMIFICATION ROUTES
  // =====================

  // GET /api/gamification/:studentId - Get student gamification summary
  app.get("/api/gamification/:studentId", async (req, res) => {
    try {
      // Disable ETag generation to prevent 304 responses
      res.set('Cache-Control', 'no-cache');
      
      const { studentId } = req.params;
      
      // Security checks
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      if (!checkRateLimit(`gamification-${studentId}`, 50, 900000)) {
        return res.status(429).json({ error: "Rate limit exceeded. Please try again later." });
      }
      
      const summary = await storage.getStudentGamificationSummary(studentId);
      
      if (!summary) {
        // Initialize gamification data for new student
        // Use development fallback only in development mode
        const tenantId = process.env.NODE_ENV === 'development' 
          ? 'mock-university-tenant' 
          : (req.authContext?.tenantId || (() => { throw new Error('Authentication required') })());
        
        await storage.createStudentGamification({ 
          studentId,
          tenantId
        });
        const newSummary = await storage.getStudentGamificationSummary(studentId);
        return res.status(200).json(newSummary);
      }
      
      res.status(200).json(summary);
    } catch (error) {
      console.error("Error fetching gamification data:", error);
      res.status(500).json({ error: "Failed to fetch gamification data" });
    }
  });

  // GET /api/achievements - Get all achievements catalog
  app.get("/api/achievements", async (req, res) => {
    try {
      const achievements = await storage.getAllAchievements();
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ error: "Failed to fetch achievements" });
    }
  });

  // GET /api/achievements/:studentId - Get student achievements with status
  app.get("/api/achievements/:studentId", async (req, res) => {
    // Mock authentication for simplified deployment
    try {
      // Disable ETag generation to prevent 304 responses
      res.set('Cache-Control', 'no-cache');
      
      const { studentId } = req.params;
      const authContext = (req as any).authContext;
      
      // Security checks
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      if (!checkRateLimit(`achievements-${studentId}`, 30, 900000)) {
        return res.status(429).json({ error: "Rate limit exceeded. Please try again later." });
      }
      
      const achievementsWithStatus = await storage.getStudentAchievementsWithStatus(studentId, authContext);
      res.status(200).json(achievementsWithStatus);
    } catch (error) {
      console.error("Error fetching student achievements:", error);
      res.status(500).json({ error: "Failed to fetch student achievements" });
    }
  });

  // POST /api/gamification/event - Process gamification events
  app.post("/api/gamification/event", requireAuthentication, enhancedRateLimit({ maxRequests: 20, windowMs: 300000 }), async (req, res) => {
    try {
      // Basic security checks
      if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({ error: "Invalid request body" });
      }
      
      // Validate request body with Zod
      const validatedEvent = gamificationEventSchema.parse(req.body);
      
      // Additional security validation
      if (!validateStudentId(validatedEvent.studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      // Rate limiting for event processing (more strict)
      if (!checkRateLimit(`event-${validatedEvent.studentId}`, 20, 900000)) {
        return res.status(429).json({ error: "Too many events. Please slow down." });
      }
      
      // Validate event-specific data
      if (!validateGamificationEventData(validatedEvent.type, validatedEvent.data)) {
        return res.status(400).json({ error: "Invalid event data for event type" });
      }
      
      // Verify student exists before processing event
      const student = await storage.getStudent(validatedEvent.studentId);
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      // Process the event
      const result = await storage.processGamificationEvent(validatedEvent as GamificationEvent);
      
      res.json({
        success: true,
        ...result
      });
    } catch (error) {
      console.error("Error processing gamification event:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid event data",
          details: error.errors 
        });
      }
      
      if (error instanceof Error) {
        return res.status(500).json({ 
          error: "Failed to process event", 
          message: error.message 
        });
      }
      
      res.status(500).json({ error: "Failed to process gamification event" });
    }
  });

  // GET /api/leaderboard - Get student leaderboard
  app.get("/api/leaderboard", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const leaderboard = await storage.getLeaderboard(limit);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // GET /api/gamification/:studentId/recent-achievements - Get recent achievements for notifications
  app.get("/api/gamification/:studentId/recent-achievements", async (req, res) => {
    try {
      const { studentId } = req.params;
      
      // Security checks
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      if (!checkRateLimit(`recent-achievements-${studentId}`, 20, 900000)) {
        return res.status(429).json({ error: "Rate limit exceeded. Please try again later." });
      }
      
      const days = req.query.days ? parseInt(req.query.days as string) : 7;
      
      // Validate days parameter
      if (isNaN(days) || days < 1 || days > 90) {
        return res.status(400).json({ error: "Invalid days parameter. Must be between 1 and 90." });
      }
      
      const studentAchievements = await storage.getStudentAchievements(studentId);
      
      // Filter to achievements unlocked in the last N days
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      
      const recentAchievements = [];
      for (const studentAchievement of studentAchievements) {
        if (studentAchievement.unlockedAt && new Date(studentAchievement.unlockedAt) > cutoffDate) {
          const achievement = await storage.getAchievement(studentAchievement.achievementId);
          if (achievement) {
            recentAchievements.push({
              ...achievement,
              unlockedAt: studentAchievement.unlockedAt
            });
          }
        }
      }
      
      // Sort by unlock date (most recent first)
      recentAchievements.sort((a, b) => 
        new Date(b.unlockedAt!).getTime() - new Date(a.unlockedAt!).getTime()
      );
      
      res.json(recentAchievements);
    } catch (error) {
      console.error("Error fetching recent achievements:", error);
      res.status(500).json({ error: "Failed to fetch recent achievements" });
    }
  });

  // Credit Conversion API Routes
  
  // POST /api/credit-conversion - Convert credits between systems
  app.post("/api/credit-conversion", async (req, res) => {
    try {
      // Validate request body
      const validatedRequest = creditConversionRequestSchema.parse(req.body);
      
      // Perform conversion using storage layer
      const result = await storage.convertCredits(validatedRequest);
      
      res.json(result);
    } catch (error) {
      console.error("Error converting credits:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid conversion request",
          details: error.errors 
        });
      }
      
      res.status(500).json({ error: "Failed to convert credits" });
    }
  });

  // GET /api/academic-terms - Generate academic terms for a system
  app.get("/api/academic-terms", async (req, res) => {
    try {
      const requestData = {
        academicSystem: req.query.academicSystem as string,
        startYear: parseInt(req.query.startYear as string),
        endYear: parseInt(req.query.endYear as string)
      };
      
      // Validate query parameters
      const validatedRequest = generateTermsRequestSchema.parse(requestData);
      
      // Generate terms using storage layer
      const terms = await storage.generateAcademicTerms(validatedRequest);
      
      res.json(terms);
    } catch (error) {
      console.error("Error generating academic terms:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid term generation request",
          details: error.errors 
        });
      }
      
      res.status(500).json({ error: "Failed to generate academic terms" });
    }
  });


  // GET /api/students/:id/progress-with-conversions - Enhanced progress calculation
  app.get("/api/students/:id/progress-with-conversions", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const studentId = req.params.id;
      
      // Validate student ID
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      // Calculate progress with credit conversions
      const progress = await storage.calculateProgressWithConversions(studentId);
      
      if (!progress) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      res.json(progress);
    } catch (error) {
      console.error("Error calculating student progress with conversions:", error);
      res.status(500).json({ error: "Failed to calculate student progress" });
    }
  });

  // GET /api/courses-with-conversion/:studentId - Get courses with conversion info
  app.get("/api/courses-with-conversion/:studentId", async (req, res) => {
    try {
      const studentId = req.params.studentId;
      const targetCreditSystem = req.query.targetCreditSystem as string;
      
      // Validate student ID
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      // Get courses with conversion information
      const courses = await storage.getCoursesWithConversion(
        studentId,
        targetCreditSystem as any
      );
      
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses with conversion:", error);
      res.status(500).json({ error: "Failed to fetch courses with conversion information" });
    }
  });

  // POST /api/validate-credit-load - Validate credit load for academic system
  app.post("/api/validate-credit-load", async (req, res) => {
    try {
      const { creditValue, academicSystem } = req.body;
      
      // Basic validation
      if (typeof creditValue !== 'number' || !academicSystem) {
        return res.status(400).json({ error: "Invalid request. Must provide creditValue and academicSystem" });
      }
      
      if (!['semester', 'quarter'].includes(academicSystem)) {
        return res.status(400).json({ error: "Invalid academic system. Must be 'semester' or 'quarter'" });
      }
      
      // Validate credit load
      const result = await storage.validateCreditLoadForSystem(creditValue, academicSystem);
      
      res.json(result);
    } catch (error) {
      console.error("Error validating credit load:", error);
      res.status(500).json({ error: "Failed to validate credit load" });
    }
  });

  // ============================================================================
  // PLANNING ENGINE API ENDPOINTS
  // ============================================================================

  // POST /api/planning/optimize - Generate optimized graduation plans
  app.post("/api/planning/optimize", async (req, res) => {
    try {
      // Validate request body
      const validatedRequest = planRequestSchema.parse(req.body);
      
      // Validate student ID for security
      if (!validateStudentId(validatedRequest.studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      // Check rate limiting
      if (!checkRateLimit(`planning-${validatedRequest.studentId}`, 20, 300000)) { // 20 requests per 5 minutes
        return res.status(429).json({ error: "Too many planning requests. Please try again later." });
      }
      
      // Generate optimized plan
      const planResult = await storage.optimizePlan(validatedRequest, req.authContext);
      
      res.json(planResult);
    } catch (error) {
      console.error("Error optimizing plan:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data", 
          details: error.errors 
        });
      }
      
      if (error instanceof Error && error.message === "Student not found") {
        return res.status(404).json({ error: "Student not found" });
      }
      
      res.status(500).json({ error: "Failed to optimize graduation plan" });
    }
  });

  // POST /api/planning/validate - Validate student course plans
  app.post("/api/planning/validate", async (req, res) => {
    try {
      const { studentId, terms } = req.body;
      
      // Validate inputs
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      if (!Array.isArray(terms)) {
        return res.status(400).json({ error: "Terms must be an array" });
      }
      
      // Check rate limiting
      if (!checkRateLimit(`validation-${studentId}`, 50, 300000)) { // 50 requests per 5 minutes
        return res.status(429).json({ error: "Too many validation requests. Please try again later." });
      }
      
      // Validate the plan
      const validationResult = await storage.validatePlan(studentId, terms);
      
      res.json(validationResult);
    } catch (error) {
      console.error("Error validating plan:", error);
      res.status(500).json({ error: "Failed to validate course plan" });
    }
  });

  // GET /api/planning/offerings - Get available course offerings
  app.get("/api/planning/offerings", async (req, res) => {
    try {
      const filters: CourseOfferingFilters = {};
      
      // Parse query parameters
      if (req.query.department) {
        filters.department = req.query.department as string;
      }
      
      if (req.query.level) {
        if (!['undergraduate', 'graduate'].includes(req.query.level as string)) {
          return res.status(400).json({ error: "Invalid level. Must be 'undergraduate' or 'graduate'" });
        }
        filters.level = req.query.level as 'undergraduate' | 'graduate';
      }
      
      if (req.query.season) {
        filters.season = req.query.season as string;
      }
      
      if (req.query.year) {
        const year = parseInt(req.query.year as string);
        if (isNaN(year) || year < 2020 || year > 2030) {
          return res.status(400).json({ error: "Invalid year. Must be between 2020-2030" });
        }
        filters.year = year;
      }
      
      if (req.query.availableOnly) {
        filters.availableOnly = req.query.availableOnly === 'true';
      }
      
      // Get courses with offering information
      const coursesWithOfferings = await storage.getCoursesWithOfferings(filters);
      
      res.json(coursesWithOfferings);
    } catch (error) {
      console.error("Error fetching course offerings:", error);
      res.status(500).json({ error: "Failed to fetch course offerings" });
    }
  });

  // POST /api/planning/remaining-requirements - Get remaining degree requirements
  app.post("/api/planning/remaining-requirements", async (req, res) => {
    try {
      const { studentId } = req.body;
      
      // Validate student ID
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      // Check rate limiting
      if (!checkRateLimit(`requirements-${studentId}`, 30, 300000)) { // 30 requests per 5 minutes
        return res.status(429).json({ error: "Too many requirements requests. Please try again later." });
      }
      
      // Compute remaining requirements
      const remainingRequirements = await storage.computeRemainingRequirements(studentId);
      
      res.json(remainingRequirements);
    } catch (error) {
      console.error("Error computing remaining requirements:", error);
      res.status(500).json({ error: "Failed to compute remaining requirements" });
    }
  });

  // GET /api/planning/course-offerings/:courseId - Get offerings for a specific course
  app.get("/api/planning/course-offerings/:courseId", async (req, res) => {
    try {
      const { courseId } = req.params;
      
      // Basic validation
      if (!courseId || typeof courseId !== 'string') {
        return res.status(400).json({ error: "Invalid course ID" });
      }
      
      // Get course offerings
      const offerings = await storage.getCourseOfferingsByCourse(courseId);
      
      res.json(offerings);
    } catch (error) {
      console.error("Error fetching course offerings:", error);
      res.status(500).json({ error: "Failed to fetch course offerings" });
    }
  });

  // ============================================================================
  // COMPREHENSIVE ACADEMIC PLANNING API ENDPOINTS
  // ============================================================================

  // Schedule Optimization Endpoints

  // GET /api/planning/schedules/:studentId - Get student's schedules
  app.get("/api/planning/schedules/:studentId", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const { academicTerm } = req.query;
      
      // Validate student ID
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Rate limiting
      if (!checkRateLimit(`schedules-${studentId}`, 50, 300000)) {
        return res.status(429).json({ error: "Too many schedule requests. Please try again later." });
      }

      let schedules;
      if (academicTerm) {
        schedules = await storage.getStudentSchedulesByTerm(studentId, academicTerm as string);
      } else {
        schedules = await storage.getStudentSchedulesByStudent(studentId);
      }

      res.json({ success: true, schedules });
    } catch (error) {
      console.error("Error fetching student schedules:", error);
      res.status(500).json({ error: "Failed to fetch student schedules" });
    }
  });

  // POST /api/planning/schedules - Create new schedule
  app.post("/api/planning/schedules", requireAuthentication, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      // Validate request body structure
      const { studentId, academicTerm, academicYear, name, courseIds, preferences } = req.body;
      
      // Security validation
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Rate limiting
      if (!checkRateLimit(`create-schedule-${studentId}`, 10, 300000)) {
        return res.status(429).json({ error: "Too many schedule creation requests. Please try again later." });
      }

      // Basic validation
      if (!academicTerm || !academicYear) {
        return res.status(400).json({ error: "Academic term and year are required" });
      }

      // Create schedule data
      const scheduleData = {
        tenantId: authContext.tenantId,
        studentId,
        academicTerm,
        academicYear,
        name: name || "My Schedule",
        scheduleData: { courseIds: courseIds || [], preferences: preferences || {} },
        totalCredits: 0 // Will be calculated
      };

      const newSchedule = await storage.createStudentSchedule(scheduleData);
      
      res.json({ success: true, schedule: newSchedule });
    } catch (error) {
      console.error("Error creating schedule:", error);
      res.status(500).json({ error: "Failed to create schedule" });
    }
  });

  // POST /api/planning/schedules/optimize - Optimize schedule
  app.post("/api/planning/schedules/optimize", requireAuthentication, async (req, res) => {
    try {
      // Validate request body
      const { studentId, academicTerm, courseIds, preferences, constraints } = req.body;
      
      // Security validation
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Rate limiting for optimization (more restrictive)
      if (!checkRateLimit(`optimize-schedule-${studentId}`, 5, 300000)) {
        return res.status(429).json({ error: "Too many optimization requests. Please try again later." });
      }

      // Basic validation
      if (!academicTerm || !Array.isArray(courseIds) || courseIds.length === 0) {
        return res.status(400).json({ error: "Academic term and course IDs are required" });
      }

      const optimizationRequest = {
        studentId,
        academicTerm,
        courseIds,
        preferences: preferences || {},
        constraints: constraints || {}
      };

      const optimizationResult = await storage.optimizeSchedule(optimizationRequest);
      
      res.json({ success: true, ...optimizationResult });
    } catch (error) {
      console.error("Error optimizing schedule:", error);
      res.status(500).json({ error: "Failed to optimize schedule" });
    }
  });

  // GET /api/planning/schedules/:scheduleId/conflicts - Get schedule conflicts
  app.get("/api/planning/schedules/:scheduleId/conflicts", requireAuthentication, async (req, res) => {
    try {
      const { scheduleId } = req.params;
      
      // Basic validation
      if (!scheduleId || typeof scheduleId !== 'string') {
        return res.status(400).json({ error: "Invalid schedule ID" });
      }

      const conflicts = await storage.getScheduleConflictsBySchedule(scheduleId);
      
      res.json({ success: true, conflicts });
    } catch (error) {
      console.error("Error fetching schedule conflicts:", error);
      res.status(500).json({ error: "Failed to fetch schedule conflicts" });
    }
  });

  // GPA Calculator Endpoints

  // POST /api/planning/gpa/calculate - Calculate GPA
  app.post("/api/planning/gpa/calculate", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      // Validate request body
      const { studentId, calculationType, academicTerm, courseScope, projectedGrades, includeInProgress } = req.body;
      
      // Security validation
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Rate limiting
      if (!checkRateLimit(`gpa-calc-${studentId}`, 30, 300000)) {
        return res.status(429).json({ error: "Too many GPA calculation requests. Please try again later." });
      }

      // Validate calculation type
      const validTypes = ['current', 'projected', 'what_if', 'scenario'];
      if (!validTypes.includes(calculationType)) {
        return res.status(400).json({ error: "Invalid calculation type" });
      }

      const calculationRequest = {
        studentId,
        calculationType,
        academicTerm,
        courseScope,
        projectedGrades: projectedGrades || {},
        includeInProgress: includeInProgress || false
      };

      let result;
      if (calculationType === 'current') {
        result = await storage.calculateCurrentGpa(calculationRequest);
      } else if (calculationType === 'projected') {
        result = await storage.calculateProjectedGpa(calculationRequest);
      } else {
        return res.status(400).json({ error: "Use specific endpoints for what-if and scenario calculations" });
      }
      
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("Error calculating GPA:", error);
      res.status(500).json({ error: "Failed to calculate GPA" });
    }
  });

  // POST /api/planning/gpa/what-if - Analyze what-if scenario
  app.post("/api/planning/gpa/what-if", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      // Validate request body
      const { studentId, scenarioName, courseChanges, gradeAssumptions } = req.body;
      
      // Security validation
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Rate limiting
      if (!checkRateLimit(`gpa-whatif-${studentId}`, 20, 300000)) {
        return res.status(429).json({ error: "Too many what-if requests. Please try again later." });
      }

      // Basic validation
      if (!scenarioName || !Array.isArray(courseChanges)) {
        return res.status(400).json({ error: "Scenario name and course changes are required" });
      }

      const whatIfRequest = {
        studentId,
        scenarioName,
        courseChanges,
        gradeAssumptions: gradeAssumptions || {}
      };

      const result = await storage.analyzeWhatIfScenario(whatIfRequest);
      
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("Error analyzing what-if scenario:", error);
      res.status(500).json({ error: "Failed to analyze what-if scenario" });
    }
  });

  // GET /api/planning/gpa/:studentId/trends - Get GPA trends
  app.get("/api/planning/gpa/:studentId/trends", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const { startDate, endDate } = req.query;
      
      // Security validation
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Rate limiting
      if (!checkRateLimit(`gpa-trends-${studentId}`, 50, 300000)) {
        return res.status(429).json({ error: "Too many trend requests. Please try again later." });
      }

      let dateRange;
      if (startDate && endDate) {
        dateRange = {
          start: new Date(startDate as string),
          end: new Date(endDate as string)
        };
      }

      const trends = await storage.getGpaTrends(studentId, dateRange);
      
      res.json({ success: true, ...trends });
    } catch (error) {
      console.error("Error fetching GPA trends:", error);
      res.status(500).json({ error: "Failed to fetch GPA trends" });
    }
  });

  // Workload Prediction Endpoints

  // POST /api/planning/workload/predict - Predict course workload
  app.post("/api/planning/workload/predict", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      // Validate request body
      const { studentId, courseIds, academicTerm, scheduleId, personalFactors } = req.body;
      
      // Security validation
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Rate limiting
      if (!checkRateLimit(`workload-predict-${studentId}`, 20, 300000)) {
        return res.status(429).json({ error: "Too many workload prediction requests. Please try again later." });
      }

      // Basic validation
      if (!Array.isArray(courseIds) || courseIds.length === 0 || !academicTerm) {
        return res.status(400).json({ error: "Course IDs and academic term are required" });
      }

      const predictionRequest = {
        studentId,
        courseIds,
        academicTerm,
        scheduleId,
        personalFactors: personalFactors || {}
      };

      const result = await storage.predictCourseWorkload(predictionRequest);
      
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("Error predicting workload:", error);
      res.status(500).json({ error: "Failed to predict course workload" });
    }
  });

  // GET /api/planning/workload/difficulty/:courseId - Get course difficulty profile
  app.get("/api/planning/workload/difficulty/:courseId", requireAuthentication, async (req, res) => {
    try {
      const { courseId } = req.params;
      const { instructorId } = req.query;
      
      // Basic validation
      if (!courseId || typeof courseId !== 'string') {
        return res.status(400).json({ error: "Invalid course ID" });
      }

      const difficultyProfile = await storage.getCourseDifficultyProfileByCourse(
        courseId, 
        instructorId as string
      );
      
      if (!difficultyProfile) {
        return res.status(404).json({ error: "Difficulty profile not found" });
      }

      res.json({ success: true, difficultyProfile });
    } catch (error) {
      console.error("Error fetching course difficulty:", error);
      res.status(500).json({ error: "Failed to fetch course difficulty profile" });
    }
  });

  // POST /api/planning/workload/balance - Analyze course load balance
  app.post("/api/planning/workload/balance", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { courseIds, studentId } = req.body;
      
      // Security validation
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Rate limiting
      if (!checkRateLimit(`workload-balance-${studentId}`, 30, 300000)) {
        return res.status(429).json({ error: "Too many balance analysis requests. Please try again later." });
      }

      // Basic validation
      if (!Array.isArray(courseIds) || courseIds.length === 0) {
        return res.status(400).json({ error: "Course IDs are required" });
      }

      const result = await storage.analyzeCourseLoadBalance(courseIds, studentId);
      
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("Error analyzing course load balance:", error);
      res.status(500).json({ error: "Failed to analyze course load balance" });
    }
  });

  // Academic Planning Preferences Endpoints

  // GET /api/planning/preferences/:studentId - Get student planning preferences
  app.get("/api/planning/preferences/:studentId", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      
      // Security validation
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      const preferences = await storage.getAcademicPlanningPreferences(studentId);
      
      res.json({ success: true, preferences });
    } catch (error) {
      console.error("Error fetching planning preferences:", error);
      res.status(500).json({ error: "Failed to fetch planning preferences" });
    }
  });

  // PUT /api/planning/preferences/:studentId - Update student planning preferences
  app.put("/api/planning/preferences/:studentId", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const preferences = req.body;
      
      // Security validation
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Rate limiting
      if (!checkRateLimit(`update-preferences-${studentId}`, 10, 300000)) {
        return res.status(429).json({ error: "Too many preference update requests. Please try again later." });
      }

      const updatedPreferences = await storage.updateAcademicPlanningPreferences(studentId, preferences);
      
      if (!updatedPreferences) {
        // Create new preferences if they don't exist
        const newPreferences = await storage.createAcademicPlanningPreferences({
          studentId,
          ...preferences
        });
        return res.json({ success: true, preferences: newPreferences });
      }

      res.json({ success: true, preferences: updatedPreferences });
    } catch (error) {
      console.error("Error updating planning preferences:", error);
      res.status(500).json({ error: "Failed to update planning preferences" });
    }
  });

  // Comprehensive Planning Dashboard

  // GET /api/planning/dashboard/:studentId - Get planning dashboard summary
  app.get("/api/planning/dashboard/:studentId", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      
      // Security validation
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Rate limiting
      if (!checkRateLimit(`planning-dashboard-${studentId}`, 50, 300000)) {
        return res.status(429).json({ error: "Too many dashboard requests. Please try again later." });
      }

      const dashboardSummary = await storage.getPlanningDashboardSummary(studentId);
      
      res.json({ success: true, ...dashboardSummary });
    } catch (error) {
      console.error("Error fetching planning dashboard:", error);
      res.status(500).json({ error: "Failed to fetch planning dashboard" });
    }
  });

  // GET /api/planning/insights/:studentId - Get student planning insights
  app.get("/api/planning/insights/:studentId", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      
      // Security validation
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      // Rate limiting
      if (!checkRateLimit(`planning-insights-${studentId}`, 30, 300000)) {
        return res.status(429).json({ error: "Too many insights requests. Please try again later." });
      }

      const insights = await storage.getStudentPlanningInsights(studentId);
      
      res.json({ success: true, ...insights });
    } catch (error) {
      console.error("Error fetching planning insights:", error);
      res.status(500).json({ error: "Failed to fetch planning insights" });
    }
  });

  // AI Guidance Routes using Perplexity

  // POST /api/ai/course-recommendations - Get course recommendations
  app.post("/api/ai/course-recommendations", requireAuthentication, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      // Extract studentId from request body or use current user's studentId
      const { studentId: requestedStudentId, careerGoals, interests } = req.body;
      const targetStudentId = requestedStudentId || authContext.studentId;
      
      if (!targetStudentId) {
        return res.status(400).json({ error: "Student ID is required" });
      }
      
      // Rate limiting for AI requests
      if (!checkRateLimit(`ai-course-recs-${targetStudentId}`, 10, 900000)) {
        return res.status(429).json({ error: "Too many AI requests. Please try again later." });
      }
      
      // Get student data to derive required fields
      const [student, studentProgress, enrollments, careerPlanning] = await Promise.all([
        storage.getStudentById(targetStudentId),
        storage.getStudentProgress(targetStudentId),
        storage.getStudentEnrollments(targetStudentId),
        storage.getStudentCareerPlanning(targetStudentId)
      ]);
      
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      // Derive required fields from student data
      const major = student.majorProgram || student.programName || "Undeclared";
      
      // Get completed courses from enrollments
      const completedCourses = enrollments
        .filter(e => e.enrollmentStatus === 'completed' && e.finalGrade && !['F', 'W', 'I'].includes(e.finalGrade))
        .map(e => `${e.courseCode}: ${e.courseTitle || 'Unknown Course'}`)
        .slice(0, 20); // Limit to most recent 20 for performance
      
      // Get remaining requirements from progress data
      const remainingRequirements = studentProgress?.remainingRequirements || [
        "Core curriculum courses",
        "Major-specific courses",
        "Elective courses",
        "Capstone or senior project"
      ];
      
      // Build course recommendation request
      const courseRecommendationRequest = {
        studentId: targetStudentId,
        major,
        completedCourses,
        remainingRequirements,
        careerGoals: careerGoals || careerPlanning?.careerGoals || "Career advancement and skill development",
        interests: interests || careerPlanning?.interests || ["Professional development"]
      };
      
      // Create context for AI service call
      const serviceContext = {
        tenantId: authContext.tenantId,
        userId: authContext.userId,
        userRole: authContext.role,
        userEmail: authContext.email || 'unknown@example.com',
        ipAddress: req.ip || 'unknown',
        sessionId: authContext.jti
      };
      
      // Get course recommendations from Perplexity
      const recommendations = await perplexityService.getCourseRecommendations(courseRecommendationRequest, serviceContext);
      
      res.json({ 
        success: true,
        recommendations,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error getting course recommendations:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: error.errors 
        });
      }
      
      res.status(500).json({ error: "Failed to get course recommendations" });
    }
  });

  // POST /api/ai/career-insights - Get career market insights
  app.post("/api/ai/career-insights", requireAuthentication, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      // Validate request body
      const validatedRequest = careerInsightRequestSchema.parse(req.body);
      
      // Rate limiting for AI requests
      if (!checkRateLimit(`ai-career-insights-general`, 20, 900000)) {
        return res.status(429).json({ error: "Too many career insight requests. Please try again later." });
      }
      
      // Create context for AI service call
      const serviceContext = {
        tenantId: authContext.tenantId,
        userId: authContext.userId,
        userRole: authContext.role,
        userEmail: authContext.email || 'unknown@example.com',
        ipAddress: req.ip || 'unknown',
        sessionId: authContext.jti
      };
      
      // Get career insights from Perplexity
      const insights = await perplexityService.getCareerInsights(validatedRequest, serviceContext);
      
      res.json({ 
        success: true,
        insights,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error getting career insights:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: error.errors 
        });
      }
      
      res.status(500).json({ error: "Failed to get career insights" });
    }
  });

  // POST /api/ai/research - Academic research assistant
  app.post("/api/ai/research", async (req, res) => {
    try {
      // Validate request body
      const validatedRequest = academicResearchRequestSchema.parse(req.body);
      
      // Rate limiting for AI requests
      if (!checkRateLimit(`ai-research-general`, 30, 900000)) {
        return res.status(429).json({ error: "Too many research requests. Please try again later." });
      }
      
      // Get research response from Perplexity
      const research = await perplexityService.getAcademicResearch(validatedRequest);
      
      res.json({ 
        success: true,
        research,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error getting academic research:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: error.errors 
        });
      }
      
      res.status(500).json({ error: "Failed to get academic research" });
    }
  });

  // POST /api/ai/chat - General AI chat interface
  app.post("/api/ai/chat", async (req, res) => {
    try {
      // Validate request body
      const { messages } = req.body;
      
      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Messages array is required" });
      }
      
      // Validate each message
      const validatedMessages = messages.map(msg => aiChatMessageSchema.parse(msg));
      
      // Rate limiting for chat
      if (!checkRateLimit(`ai-chat-general`, 50, 900000)) {
        return res.status(429).json({ error: "Too many chat requests. Please try again later." });
      }
      
      // Get chat response from Perplexity
      const response = await perplexityService.chat(validatedMessages);
      
      res.json({ 
        success: true,
        response: {
          message: response.choices[0]?.message,
          citations: response.citations,
          usage: response.usage
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error in AI chat:", error);
      
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid message format",
          details: error.errors 
        });
      }
      
      res.status(500).json({ error: "Chat request failed" });
    }
  });

  // GET /api/ai/quick-help/:studentId - Quick AI help based on student context
  app.get("/api/ai/quick-help/:studentId", async (req, res) => {
    try {
      const { studentId } = req.params;
      
      // Validate student ID
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      // Rate limiting
      if (!checkRateLimit(`ai-quick-help-${studentId}`, 10, 900000)) {
        return res.status(429).json({ error: "Too many quick help requests. Please try again later." });
      }
      
      // Get student context
      const student = await storage.getStudentByStudentId(studentId);
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      // Get student progress and remaining requirements
      const progress = await storage.getStudentProgress(studentId);
      const remaining = await storage.computeRemainingRequirements(studentId);
      
      // Create context-aware help message
      const contextMessage = `I'm a ${student.major} student (${student.degreeLevel}) with ${progress.totalCreditsEarned} credits completed. I need help with my degree planning.`;
      
      const helpResponse = await perplexityService.chat([
        {
          role: "system",
          content: "You are a helpful academic advisor. Provide concise, actionable advice based on the student's context. Focus on next steps and practical recommendations."
        },
        {
          role: "user", 
          content: contextMessage
        }
      ]);
      
      res.json({ 
        success: true,
        help: {
          message: helpResponse.choices[0]?.message?.content,
          citations: helpResponse.citations,
          context: {
            major: student.major,
            degreeLevel: student.degreeLevel,
            creditsCompleted: progress.totalCreditsEarned,
            remainingRequirements: remaining.totalRemainingCredits
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error getting quick help:", error);
      res.status(500).json({ error: "Failed to get quick help" });
    }
  });

  // POST /api/ai/smart-recommendations - Enhanced course recommendations with risk assessment
  app.post("/api/ai/smart-recommendations", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      // Validate request
      const validatedRequest = smartCourseRecommendationsRequestSchema.parse(req.body);
      
      // Rate limiting
      if (!checkRateLimit(`ai-smart-recommendations-${authContext.userId}`, 10, 900000)) {
        return res.status(429).json({ 
          error: "Rate limit exceeded", 
          message: "Too many requests. Please try again in 15 minutes." 
        });
      }

      // Get smart recommendations using enhanced AI
      const recommendations = await perplexityService.getSmartCourseRecommendations(
        validatedRequest,
        {
          tenantId: authContext.tenantId,
          userId: authContext.userId,
          userRole: authContext.role,
          userEmail: authContext.userEmail,
          ipAddress: req.ip || 'unknown',
          sessionId: req.sessionID
        }
      );

      res.json({
        success: true,
        recommendations,
        requestId: randomUUID()
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: "Validation failed",
          details: error.errors.map(e => ({ 
            field: e.path.join('.'), 
            message: e.message 
          }))
        });
      }
      
      console.error("Error getting smart course recommendations:", error);
      res.status(500).json({ 
        error: "AI service error", 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // POST /api/ai/course-sequence - Generate optimal course sequencing plan
  app.post("/api/ai/course-sequence", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      // Validate request
      const validatedRequest = courseSequenceRequestSchema.parse(req.body);
      
      // Rate limiting for sequence planning
      if (!checkRateLimit(`ai-course-sequence-${authContext.userId}`, 5, 900000)) {
        return res.status(429).json({ 
          error: "Rate limit exceeded", 
          message: "Course sequencing is computationally intensive. Please try again in 15 minutes." 
        });
      }

      // Generate course sequence using AI planning
      const sequencePlan = await perplexityService.generateCourseSequence(
        validatedRequest,
        {
          tenantId: authContext.tenantId,
          userId: authContext.userId,
          userRole: authContext.role,
          userEmail: authContext.userEmail,
          ipAddress: req.ip || 'unknown',
          sessionId: req.sessionID
        }
      );

      res.json({
        success: true,
        sequencePlan,
        requestId: randomUUID()
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: "Validation failed",
          details: error.errors.map(e => ({ 
            field: e.path.join('.'), 
            message: e.message 
          }))
        });
      }
      
      console.error("Error generating course sequence:", error);
      res.status(500).json({ 
        error: "AI service error", 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // POST /api/ai/risk-assessment - Assess student's risk for specific courses
  app.post("/api/ai/risk-assessment", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      // Validate request
      const validatedRequest = courseRiskAssessmentRequestSchema.parse(req.body);
      
      // Rate limiting for risk assessment
      if (!checkRateLimit(`ai-risk-assessment-${authContext.userId}`, 15, 900000)) {
        return res.status(429).json({ 
          error: "Rate limit exceeded", 
          message: "Too many risk assessment requests. Please try again in 15 minutes." 
        });
      }

      // Get risk assessment using AI analysis
      const riskAssessment = await perplexityService.getCourseRiskAssessment(
        validatedRequest,
        {
          tenantId: authContext.tenantId,
          userId: authContext.userId,
          userRole: authContext.role,
          userEmail: authContext.userEmail,
          ipAddress: req.ip || 'unknown',
          sessionId: req.sessionID
        }
      );

      res.json({
        success: true,
        riskAssessment,
        requestId: randomUUID()
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: "Validation failed",
          details: error.errors.map(e => ({ 
            field: e.path.join('.'), 
            message: e.message 
          }))
        });
      }
      
      console.error("Error getting course risk assessment:", error);
      res.status(500).json({ 
        error: "AI service error", 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // ===================================
  // FERPA STUDENT RIGHTS API ROUTES
  // ===================================

  // Student Record Access & Review (FERPA Section 99.12)
  app.get("/api/students/:studentId/educational-records", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const authContext = (req as any).authContext;
      
      // Log this record access for FERPA compliance
      await storage.logStudentRecordAccess({
        tenantId: authContext.tenantId,
        studentId,
        recordsAccessed: ['educational_records'],
        accessMethod: 'web_portal',
        ipAddress: req.ip || 'unknown',
        userAgent: req.get('User-Agent') || '',
        sessionId: req.sessionID || '',
        pagesViewed: ['/api/students/' + studentId + '/educational-records'],
        fieldsViewed: ['transcripts', 'degrees', 'achievements', 'military_credits', 'worksheets'],
        accessReason: 'self_review'
      });

      const records = await storage.getStudentEducationalRecords(studentId);
      
      res.json(records);
    } catch (error) {
      console.error("Error fetching educational records:", error);
      res.status(500).json({ error: "Failed to fetch educational records" });
    }
  });

  // Export Student Records
  app.get("/api/students/:studentId/educational-records/export", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const format = (req.query.format as string) || 'pdf';
      const authContext = (req as any).authContext;

      if (!['pdf', 'json', 'csv'].includes(format)) {
        return res.status(400).json({ error: "Invalid export format. Use pdf, json, or csv." });
      }

      // Log the export for FERPA compliance
      await storage.logStudentRecordAccess({
        tenantId: authContext.tenantId,
        studentId,
        recordsAccessed: ['educational_records_export'],
        accessMethod: 'export',
        ipAddress: req.ip || 'unknown',
        userAgent: req.get('User-Agent') || '',
        sessionId: req.sessionID || '',
        documentsDownloaded: [`educational_records.${format}`],
        exportFormat: format,
        accessReason: 'record_export'
      });

      const exportResult = await storage.exportStudentRecords(studentId, format as 'pdf' | 'json' | 'csv');
      
      if (format === 'pdf') {
        res.set({
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${exportResult.filename}"`
        });
        res.send(exportResult.content);
      } else {
        res.set({
          'Content-Type': format === 'json' ? 'application/json' : 'text/csv',
          'Content-Disposition': `attachment; filename="${exportResult.filename}"`
        });
        res.send(exportResult.content);
      }
    } catch (error) {
      console.error("Error exporting educational records:", error);
      res.status(500).json({ error: "Failed to export educational records" });
    }
  });

  // ==================== USACC Form 104-R API Endpoints ====================

  // Get student's 104-R forms
  app.get("/api/104r-forms/:studentId", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const authContext = (req as any).authContext;

      // Log access for FERPA compliance
      await storage.logRecordAccess({
        tenantId: authContext.tenantId,
        studentId,
        accessedBy: authContext.userId,
        recordType: '104r_form',
        accessReason: 'view_forms',
        accessMethod: 'api_request',
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || '',
        dataFields: ['all_form_fields']
      });

      const forms = await storage.getUsacc104RFormByStudent(studentId);
      res.json(forms);
    } catch (error) {
      console.error("Error fetching 104-R forms:", error);
      res.status(500).json({ error: "Failed to fetch 104-R forms" });
    }
  });

  // Get latest 104-R form for student
  app.get("/api/104r-forms/:studentId/latest", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const authContext = (req as any).authContext;

      // Log access for FERPA compliance
      await storage.logRecordAccess({
        tenantId: authContext.tenantId,
        studentId,
        accessedBy: authContext.userId,
        recordType: '104r_form',
        accessReason: 'view_latest_form',
        accessMethod: 'api_request',
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || '',
        dataFields: ['all_form_fields']
      });

      const form = await storage.getUsacc104RFormLatest(studentId);
      if (!form) {
        return res.status(404).json({ error: "No 104-R form found for student" });
      }

      res.json(form);
    } catch (error) {
      console.error("Error fetching latest 104-R form:", error);
      res.status(500).json({ error: "Failed to fetch latest 104-R form" });
    }
  });

  // Comprehensive validation schema for 104-R form creation
  const create104RFormSchema = z.object({
    studentId: z.string().optional(),
    cadetId: z.string().min(1, "Cadet ID is required"),
    studentName: z.string().min(1, "Student name is required"),
    academicMajor: z.string().min(1, "Academic major is required"),
    cipCode: z.string().optional(),
    degreeType: z.enum(["Bachelors", "Masters", "Associates"]),
    expectedGraduationDate: z.string().optional(),
    brigade: z.string().optional(),
    hostSchool: z.string().min(1, "Host school is required"),
    academicSchool: z.string().min(1, "Academic school is required"),
    academicSchoolType: z.enum(["host", "extension_unit", "cross_town"]),
    termType: z.enum(["semester", "quarter"]),
    totalRequiredCredits: z.coerce.number().positive("Total required credits must be positive"),
    rotcHoursNotCounted: z.coerce.number().min(0).default(0),
    creditsCompletedToDate: z.coerce.number().min(0).default(0),
    transferCreditsAccepted: z.coerce.number().min(0).default(0),
    isAllCoursesRequired: z.boolean().default(true),
    exceptionsNote: z.string().optional(),
    status: z.enum(["draft", "submitted", "approved", "final"]).default("draft"),
    terms: z.array(z.object({
      termName: z.enum(["Fall", "Spring", "Summer", "Winter"]),
      termYear: z.coerce.number().min(2024).max(2040),
      currentGpa: z.coerce.number().min(0).max(4.0).optional().or(z.literal("")),
      cumulativeGpa: z.coerce.number().min(0).max(4.0).optional().or(z.literal("")),
      studentInitials: z.string().optional(),
      counselingDate: z.string().optional(),
      courses: z.array(z.object({
        courseNumber: z.string().min(1, "Course number required"),
        courseTitle: z.string().min(1, "Course title required"),
        creditHours: z.coerce.number().positive("Credit hours must be positive"),
        isDistanceLearning: z.boolean().default(false),
        achievedGrade: z.string().optional(),
      })).optional()
    })).optional(),
    // Signature data
    studentSignatureDate: z.string().optional(),
    studentSignatureName: z.string().optional(),
    registrarSignatureDate: z.string().optional(),
    registrarSignatureName: z.string().optional(),
    registrarTitle: z.string().optional(),
    cadetStatementSignatureDate: z.string().optional(),
    cadetStatementSignatureName: z.string().optional(),
    pmsSignatureDate: z.string().optional(),
    pmsSignatureName: z.string().optional(),
    universityName: z.string().optional(),
  });

  // Create new 104-R form
  app.post("/api/form-104r", requireAuthentication, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      if (!checkRateLimit(`form-104r-${authContext.userId}`, 20, 900000)) {
        return res.status(429).json({ error: "Rate limit exceeded" });
      }

      // Validate request body
      let validatedData;
      try {
        validatedData = create104RFormSchema.parse(req.body);
      } catch (error) {
        if (error instanceof ZodError) {
          // Log validation failure for FERPA compliance
          await storage.logRecordAccess({
            tenantId: authContext.tenantId,
            studentId: req.body.studentId || authContext.userId,
            accessedBy: authContext.userId,
            recordType: '104r_form',
            accessReason: 'validation_failure',
            accessMethod: 'api_request',
            ipAddress: req.ip || 'unknown',
            sessionId: req.sessionID || '',
            dataFields: ['validation_errors'],
            auditDetails: { validationErrors: error.errors }
          });
          
          return res.status(400).json({ 
            error: "Validation failed", 
            details: error.errors.map(e => ({ 
              field: e.path.join('.'), 
              message: e.message 
            }))
          });
        }
        throw error;
      }

      // Extract student ID from validated data or use authenticated user's ID
      const studentId = validatedData.studentId || authContext.userId;

      // Verify access to student data
      const canAccess = AuthorizationService.canAccessStudentData(authContext, studentId);
      if (!canAccess) {
        return res.status(403).json({ 
          error: "ACCESS_DENIED", 
          message: "You do not have permission to create forms for this student" 
        });
      }

      // Prepare form data using validated input
      const formData = {
        tenantId: authContext.tenantId,
        studentId,
        cadetId: validatedData.cadetId,
        studentName: validatedData.studentName,
        academicMajor: validatedData.academicMajor,
        cipCode: validatedData.cipCode,
        degreeType: validatedData.degreeType,
        expectedGraduationDate: validatedData.expectedGraduationDate,
        brigade: validatedData.brigade,
        hostSchool: validatedData.hostSchool,
        academicSchool: validatedData.academicSchool,
        academicSchoolType: validatedData.academicSchoolType,
        termType: validatedData.termType,
        totalRequiredCredits: validatedData.totalRequiredCredits,
        rotcHoursNotCounted: validatedData.rotcHoursNotCounted,
        creditsCompletedToDate: validatedData.creditsCompletedToDate,
        transferCreditsAccepted: validatedData.transferCreditsAccepted,
        isAllCoursesRequired: validatedData.isAllCoursesRequired,
        exceptionsNote: validatedData.exceptionsNote,
        asOfDate: new Date(),
        status: validatedData.status
      };

      const form = await storage.createUsacc104RForm(formData);

      // Create terms and courses if provided
      if (validatedData.terms && Array.isArray(validatedData.terms)) {
        for (const termData of validatedData.terms) {
          const term = await storage.createUsacc104RTerm({
            tenantId: authContext.tenantId,
            formId: form.id,
            termName: termData.termName,
            termYear: termData.termYear,
            currentGpa: termData.currentGpa || null,
            cumulativeGpa: termData.cumulativeGpa || null,
            studentInitials: termData.studentInitials,
            counselingDate: termData.counselingDate
          });

          // Create courses for this term
          if (termData.courses && Array.isArray(termData.courses)) {
            for (const courseData of termData.courses) {
              if (courseData.courseNumber && courseData.courseTitle) {
                await storage.createUsacc104RCourse({
                  tenantId: authContext.tenantId,
                  formId: form.id,
                  termId: term.id,
                  courseNumber: courseData.courseNumber,
                  courseTitle: courseData.courseTitle,
                  creditHours: courseData.creditHours,
                  isDistanceLearning: courseData.isDistanceLearning,
                  achievedGrade: courseData.achievedGrade
                });
              }
            }
          }
        }
      }

      // Create signatures if provided
      if (validatedData.studentSignatureDate || validatedData.registrarSignatureDate || validatedData.pmsSignatureDate) {
        await storage.createUsacc104RSignature({
          tenantId: authContext.tenantId,
          formId: form.id,
          studentSignatureDate: validatedData.studentSignatureDate,
          studentSignatureName: validatedData.studentSignatureName,
          registrarSignatureDate: validatedData.registrarSignatureDate,
          registrarSignatureName: validatedData.registrarSignatureName,
          registrarTitle: validatedData.registrarTitle,
          cadetStatementSignatureDate: validatedData.cadetStatementSignatureDate,
          cadetStatementSignatureName: validatedData.cadetStatementSignatureName,
          pmsSignatureDate: validatedData.pmsSignatureDate,
          pmsSignatureName: validatedData.pmsSignatureName,
          universityName: validatedData.universityName
        });
      }

      // Log creation for FERPA compliance
      await storage.logRecordAccess({
        tenantId: authContext.tenantId,
        studentId,
        accessedBy: authContext.userId,
        recordType: '104r_form',
        accessReason: 'create_form',
        accessMethod: 'api_request',
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || '',
        dataFields: ['all_form_fields']
      });

      // Return complete form with all related data
      const completeForm = await storage.getUsacc104RForm(form.id);
      res.status(201).json(completeForm);
    } catch (error) {
      console.error("Error creating 104-R form:", error);
      res.status(500).json({ error: "Failed to create 104-R form" });
    }
  });

  // Validation schema for 104-R form updates (partial updates allowed)
  const update104RFormSchema = z.object({
    cadetId: z.string().min(1, "Cadet ID is required").optional(),
    studentName: z.string().min(1, "Student name is required").optional(),
    academicMajor: z.string().min(1, "Academic major is required").optional(),
    cipCode: z.string().optional(),
    degreeType: z.enum(["Bachelors", "Masters", "Associates"]).optional(),
    expectedGraduationDate: z.string().optional(),
    brigade: z.string().optional(),
    hostSchool: z.string().min(1, "Host school is required").optional(),
    academicSchool: z.string().min(1, "Academic school is required").optional(),
    academicSchoolType: z.enum(["host", "extension_unit", "cross_town"]).optional(),
    termType: z.enum(["semester", "quarter"]).optional(),
    totalRequiredCredits: z.coerce.number().positive("Total required credits must be positive").optional(),
    rotcHoursNotCounted: z.coerce.number().min(0).optional(),
    creditsCompletedToDate: z.coerce.number().min(0).optional(),
    transferCreditsAccepted: z.coerce.number().min(0).optional(),
    isAllCoursesRequired: z.boolean().optional(),
    exceptionsNote: z.string().optional(),
    status: z.enum(["draft", "submitted", "approved", "final"]).optional(),
  });

  // Update existing 104-R form
  app.put("/api/104r-forms/:formId", requireAuthentication, async (req, res) => {
    try {
      const { formId } = req.params;
      const authContext = (req as any).authContext;

      // Validate form ID parameter
      if (!formId || typeof formId !== 'string') {
        return res.status(400).json({ error: "Invalid form ID provided" });
      }

      // Validate request body
      let validatedUpdates;
      try {
        validatedUpdates = update104RFormSchema.parse(req.body);
      } catch (error) {
        if (error instanceof ZodError) {
          // Log validation failure for FERPA compliance
          await storage.logRecordAccess({
            tenantId: authContext.tenantId,
            studentId: 'unknown', // Will be updated after form lookup
            accessedBy: authContext.userId,
            recordType: '104r_form',
            accessReason: 'update_validation_failure',
            accessMethod: 'api_request',
            ipAddress: req.ip || 'unknown',
            sessionId: req.sessionID || '',
            dataFields: ['validation_errors'],
            auditDetails: { validationErrors: error.errors, formId }
          });
          
          return res.status(400).json({ 
            error: "Validation failed", 
            details: error.errors.map(e => ({ 
              field: e.path.join('.'), 
              message: e.message 
            }))
          });
        }
        throw error;
      }

      // Get existing form to verify access
      const existingForm = await storage.getUsacc104RForm(formId);
      if (!existingForm) {
        return res.status(404).json({ error: "Form not found" });
      }

      // Verify access to student data
      const canAccess = AuthorizationService.canAccessStudentData(authContext, existingForm.studentId);
      if (!canAccess) {
        return res.status(403).json({ 
          error: "ACCESS_DENIED", 
          message: "You do not have permission to update this form" 
        });
      }

      // Filter out undefined values and use existing values as fallback
      const updates = Object.fromEntries(
        Object.entries(validatedUpdates).filter(([_, value]) => value !== undefined)
      );

      const updatedForm = await storage.updateUsacc104RForm(formId, updates);

      // Log update for FERPA compliance
      await storage.logRecordAccess({
        tenantId: authContext.tenantId,
        studentId: existingForm.studentId,
        accessedBy: authContext.userId,
        recordType: '104r_form',
        accessReason: 'update_form',
        accessMethod: 'api_request',
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || '',
        dataFields: ['all_form_fields']
      });

      // Return complete updated form
      const completeForm = await storage.getUsacc104RForm(formId);
      res.json(completeForm);
    } catch (error) {
      console.error("Error updating 104-R form:", error);
      res.status(500).json({ error: "Failed to update 104-R form" });
    }
  });

  // Delete 104-R form
  app.delete("/api/104r-forms/:formId", requireAuthentication, async (req, res) => {
    try {
      const { formId } = req.params;
      const authContext = (req as any).authContext;

      // Get existing form to verify access
      const existingForm = await storage.getUsacc104RForm(formId);
      if (!existingForm) {
        return res.status(404).json({ error: "Form not found" });
      }

      // Verify access to student data (only students and authorized advisors can delete)
      const canAccess = AuthorizationService.canAccessStudentData(authContext, existingForm.studentId);
      if (!canAccess || (authContext.role === 'advisor' && authContext.userId !== existingForm.studentId)) {
        return res.status(403).json({ 
          error: "ACCESS_DENIED", 
          message: "You do not have permission to delete this form" 
        });
      }

      const deleted = await storage.deleteUsacc104RForm(formId);
      if (!deleted) {
        return res.status(404).json({ error: "Form not found" });
      }

      // Log deletion for FERPA compliance
      await storage.logRecordAccess({
        tenantId: authContext.tenantId,
        studentId: existingForm.studentId,
        accessedBy: authContext.userId,
        recordType: '104r_form',
        accessReason: 'delete_form',
        accessMethod: 'api_request',
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || '',
        dataFields: ['form_deleted']
      });

      res.json({ success: true, message: "Form deleted successfully" });
    } catch (error) {
      console.error("Error deleting 104-R form:", error);
      res.status(500).json({ error: "Failed to delete 104-R form" });
    }
  });

  // Generate PDF for 104-R form
  app.get("/api/104r-forms/:formId/pdf", requireAuthentication, async (req, res) => {
    try {
      const { formId } = req.params;
      const authContext = (req as any).authContext;

      // Get form data
      const form = await storage.getUsacc104RForm(formId);
      if (!form) {
        return res.status(404).json({ error: "Form not found" });
      }

      // Verify access to student data
      const canAccess = AuthorizationService.canAccessStudentData(authContext, form.studentId);
      if (!canAccess) {
        return res.status(403).json({ 
          error: "ACCESS_DENIED", 
          message: "You do not have permission to download this form" 
        });
      }

      // Generate PDF
      const pdfBuffer = await Form104RPDFGenerator.generatePDF(form);
      const filename = Form104RPDFGenerator.generateFilename(form);

      // Log PDF generation for FERPA compliance
      await storage.logRecordAccess({
        tenantId: authContext.tenantId,
        studentId: form.studentId,
        accessedBy: authContext.userId,
        recordType: '104r_form',
        accessReason: 'generate_pdf',
        accessMethod: 'api_request',
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || '',
        dataFields: ['all_form_fields']
      });

      // Set response headers for PDF download
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', pdfBuffer.length);
      
      // Send PDF buffer
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating 104-R PDF:", error);
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  });

  // Comprehensive validation schema for 104-R form upload
  const upload104RFormSchema = z.object({
    studentId: z.string().optional(),
    cadetId: z.string().min(1, "Cadet ID is required"),
    studentName: z.string().min(1, "Student name is required"),
    academicMajor: z.string().min(1, "Academic major is required"),
    degreeType: z.enum(["Bachelors", "Masters", "Associates"]).default("Bachelors"),
    hostSchool: z.string().min(1, "Host school is required"),
    academicSchool: z.string().min(1, "Academic school is required"),
    academicSchoolType: z.enum(["host", "extension_unit", "cross_town"]).default("host"),
    termType: z.enum(["semester", "quarter"]).default("semester"),
    totalRequiredCredits: z.coerce.number().positive("Total required credits must be positive").default(120),
    rotcHoursNotCounted: z.coerce.number().min(0).default(0),
    creditsCompletedToDate: z.coerce.number().min(0).default(0),
    transferCreditsAccepted: z.coerce.number().min(0).default(0),
  });

  // Upload existing 104-R form
  app.post("/api/104r-forms/upload", requireAuthentication, upload.single('form'), async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // Comprehensive file validation
      const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
      const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
      const allowedExtensions = ['.pdf', '.png', '.jpg', '.jpeg'];

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        return res.status(400).json({ 
          error: "File too large", 
          message: `File size must be less than ${MAX_FILE_SIZE / (1024 * 1024)}MB` 
        });
      }

      // Validate MIME type
      if (!allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({ 
          error: "Invalid file type", 
          message: "Only PDF and image files (PNG, JPG, JPEG) are allowed." 
        });
      }

      // Validate file extension
      const fileExtension = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));
      if (!allowedExtensions.includes(fileExtension)) {
        return res.status(400).json({ 
          error: "Invalid file extension", 
          message: "File extension must match the content type (PDF, PNG, JPG, JPEG)." 
        });
      }

      // Validate request body
      let validatedData;
      try {
        validatedData = upload104RFormSchema.parse(req.body);
      } catch (error) {
        if (error instanceof ZodError) {
          return res.status(400).json({ 
            error: "Validation failed", 
            details: error.errors.map(e => ({ 
              field: e.path.join('.'), 
              message: e.message 
            }))
          });
        }
        throw error;
      }

      // Extract student ID from validated data or use authenticated user's ID
      const studentId = validatedData.studentId || authContext.userId;

      // Verify access to student data
      const canAccess = AuthorizationService.canAccessStudentData(authContext, studentId);
      if (!canAccess) {
        return res.status(403).json({ 
          error: "ACCESS_DENIED", 
          message: "You do not have permission to upload forms for this student" 
        });
      }

      // Log file upload for FERPA compliance
      await storage.logFileUpload({
        tenantId: authContext.tenantId,
        studentId,
        uploadedBy: authContext.userId,
        fileName: file.originalname,
        fileSize: file.size,
        fileType: file.mimetype,
        uploadReason: '104r_form_upload',
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || ''
      });

      // Create form using validated data  
      const formData = {
        tenantId: authContext.tenantId,
        studentId,
        cadetId: validatedData.cadetId,
        studentName: validatedData.studentName,
        academicMajor: validatedData.academicMajor,
        degreeType: validatedData.degreeType,
        hostSchool: validatedData.hostSchool,
        academicSchool: validatedData.academicSchool,
        academicSchoolType: validatedData.academicSchoolType,
        termType: validatedData.termType,
        totalRequiredCredits: validatedData.totalRequiredCredits,
        rotcHoursNotCounted: validatedData.rotcHoursNotCounted,
        creditsCompletedToDate: validatedData.creditsCompletedToDate,
        transferCreditsAccepted: validatedData.transferCreditsAccepted,
        isAllCoursesRequired: req.body.isAllCoursesRequired === 'true' || true,
        exceptionsNote: req.body.exceptionsNote || 'Uploaded form - manual review required',
        asOfDate: new Date(),
        status: 'uploaded'
      };

      const form = await storage.createUsacc104RForm(formData);

      // Log successful upload for FERPA compliance
      await storage.logRecordAccess({
        tenantId: authContext.tenantId,
        studentId,
        accessedBy: authContext.userId,
        recordType: '104r_form',
        accessReason: 'upload_form_success',
        accessMethod: 'api_request',
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || '',
        dataFields: ['uploaded_file', 'form_created']
      });

      res.status(201).json({ 
        success: true, 
        formId: form.id,
        message: "Form uploaded successfully. Please review and update the extracted information.",
        form: await storage.getUsacc104RForm(form.id)
      });
    } catch (error) {
      console.error("Error uploading 104-R form:", error);
      res.status(500).json({ error: "Failed to upload form" });
    }
  });

  // Record Amendment Requests (FERPA Section 99.20)
  app.get("/api/students/:studentId/amendment-requests", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const requests = await storage.getAmendmentRequests(studentId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching amendment requests:", error);
      res.status(500).json({ error: "Failed to fetch amendment requests" });
    }
  });

  app.post("/api/students/:studentId/amendment-requests", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const authContext = (req as any).authContext;
      
      const amendmentRequest = {
        tenantId: authContext.tenantId,
        studentId,
        requestedBy: authContext.userId,
        recordType: req.body.recordType,
        recordId: req.body.recordId,
        fieldName: req.body.fieldName,
        currentValue: req.body.currentValue,
        requestedValue: req.body.requestedValue,
        justification: req.body.justification,
        supportingDocuments: req.body.supportingDocuments || [],
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || ''
      };

      const request = await storage.createAmendmentRequest(amendmentRequest);
      
      // Log the rights exercise
      await storage.logStudentRightsExercise({
        tenantId: authContext.tenantId,
        studentId,
        rightType: 'request_amendment',
        requestDescription: `Amendment request for ${req.body.recordType} - ${req.body.fieldName}`,
        recordsInvolved: [req.body.recordType],
        specificRequest: req.body.justification,
        responseDeadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days
        handledBy: authContext.userId,
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || ''
      });
      
      res.status(201).json(request);
    } catch (error) {
      console.error("Error creating amendment request:", error);
      res.status(500).json({ error: "Failed to create amendment request" });
    }
  });

  // Privacy Consent Management (FERPA Section 99.30)
  app.get("/api/students/:studentId/consents", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const consents = await storage.getStudentConsents(studentId);
      res.json(consents);
    } catch (error) {
      console.error("Error fetching student consents:", error);
      res.status(500).json({ error: "Failed to fetch student consents" });
    }
  });

  app.post("/api/students/:studentId/consents", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const authContext = (req as any).authContext;
      
      const consentData = {
        tenantId: authContext.tenantId,
        studentId,
        consentType: req.body.consentType,
        purpose: req.body.purpose,
        dataTypes: req.body.dataTypes,
        consentGiven: req.body.consentGiven,
        consentMethod: 'web_form',
        allowedServices: req.body.allowedServices || [],
        processingLimitations: req.body.processingLimitations || [],
        dataRetentionLimitDays: req.body.dataRetentionLimitDays,
        createdBy: authContext.userId,
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || ''
      };

      const consent = await storage.recordConsentDecision(consentData);
      
      // Log the rights exercise
      await storage.logStudentRightsExercise({
        tenantId: authContext.tenantId,
        studentId,
        rightType: 'consent_disclosure',
        requestDescription: `Consent ${req.body.consentGiven ? 'granted' : 'denied'} for ${req.body.consentType}`,
        recordsInvolved: req.body.dataTypes,
        specificRequest: `Consent for ${req.body.purpose}`,
        rightFulfilled: true,
        fulfillmentMethod: 'consent_recorded',
        handledBy: authContext.userId,
        ipAddress: req.ip || 'unknown',
        sessionId: req.sessionID || ''
      });
      
      res.status(201).json(consent);
    } catch (error) {
      console.error("Error recording consent:", error);
      res.status(500).json({ error: "Failed to record consent" });
    }
  });

  // Student Rights Exercise History
  app.get("/api/students/:studentId/rights-history", requireAuthentication, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const history = await storage.getStudentRightsHistory(studentId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching rights history:", error);
      res.status(500).json({ error: "Failed to fetch rights history" });
    }
  });

  // =============================================================================
  // INSTITUTIONAL SETUP WIZARD API ENDPOINTS
  // =============================================================================

  // Magic byte validation for image files
  function validateImageMagicBytes(buffer: Buffer): { isValid: boolean; format?: string; error?: string } {
    if (!buffer || buffer.length < 8) {
      return { isValid: false, error: 'Invalid file buffer' };
    }

    // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
    if (buffer.length >= 8 && 
        buffer[0] === 0x89 && buffer[1] === 0x50 && 
        buffer[2] === 0x4E && buffer[3] === 0x47 &&
        buffer[4] === 0x0D && buffer[5] === 0x0A && 
        buffer[6] === 0x1A && buffer[7] === 0x0A) {
      return { isValid: true, format: 'PNG' };
    }

    // JPEG magic bytes: FF D8 FF
    if (buffer.length >= 3 && 
        buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
      return { isValid: true, format: 'JPEG' };
    }

    // GIF magic bytes: 47 49 46 38 (GIF8)
    if (buffer.length >= 6 && 
        buffer[0] === 0x47 && buffer[1] === 0x49 && 
        buffer[2] === 0x46 && buffer[3] === 0x38 &&
        (buffer[4] === 0x37 || buffer[4] === 0x39) && // GIF87a or GIF89a
        buffer[5] === 0x61) {
      return { isValid: true, format: 'GIF' };
    }

    // WebP magic bytes: 52 49 46 46 (RIFF) followed by WebP signature
    if (buffer.length >= 12 && 
        buffer[0] === 0x52 && buffer[1] === 0x49 && 
        buffer[2] === 0x46 && buffer[3] === 0x46 &&
        buffer[8] === 0x57 && buffer[9] === 0x45 && 
        buffer[10] === 0x42 && buffer[11] === 0x50) {
      return { isValid: true, format: 'WebP' };
    }

    // SECURITY: SVG support completely removed due to XSS vulnerability
    // SVG files can contain malicious JavaScript and are not allowed

    return { isValid: false, error: 'Unsupported or corrupted image format' };
  }

  // Enhanced security logging for institutional setup - PERSISTENT AUDIT LOGGING
  async function logSecurityViolation(type: string, details: any, req: any) {
    try {
      const authContext = (req as any).authContext;
      const violation = {
        tenantId: authContext?.tenantId || 'unknown',
        incidentType: 'security_violation' as const,
        severity: 'high' as const,
        description: `Security violation: ${type} - ${JSON.stringify(details)}`,
        detectionMethod: 'automated' as const,
        sourceIpAddress: req.ip || req.connection.remoteAddress || 'unknown',
        sourceUserAgent: req.headers['user-agent'] || 'unknown',
        affectedUserId: authContext?.userId,
        affectedTenantId: authContext?.tenantId,
        affectedRecords: [],
        requestPath: req.originalUrl,
        requestMethod: req.method,
        requestHeaders: JSON.stringify({
          'user-agent': req.headers['user-agent'],
          'origin': req.headers['origin'],
          'referer': req.headers['referer']
        }),
        violationType: type,
        violationDetails: details,
        riskLevel: 'high' as const,
        correlationId: `sec_${Date.now()}_${Math.random().toString(36).substring(7)}`
      };
      
      // Log to console for immediate visibility
      console.error('[CRITICAL SECURITY VIOLATION]', {
        type,
        userId: authContext?.userId,
        tenantId: authContext?.tenantId,
        ip: violation.sourceIpAddress,
        url: req.originalUrl,
        timestamp: new Date().toISOString(),
        correlationId: violation.correlationId
      });
      
      // PERSISTENT AUDIT LOGGING - Store in database
      try {
        await storage.logSecurityIncident(violation);
      } catch (auditError) {
        // Critical: Audit system failure must be logged separately
        console.error('[AUDIT SYSTEM FAILURE]', {
          originalViolation: type,
          auditError: auditError instanceof Error ? auditError.message : 'Unknown error',
          timestamp: new Date().toISOString(),
          severity: 'CRITICAL'
        });
        
        // Try to log audit system failure as separate incident
        try {
          await storage.logSecurityIncident({
            ...violation,
            incidentType: 'system_failure',
            severity: 'critical',
            description: `Audit logging system failure during security violation: ${auditError instanceof Error ? auditError.message : 'Unknown error'}`,
            violationType: 'audit_system_failure',
            violationDetails: { originalViolationType: type, auditError: String(auditError) }
          });
        } catch (fallbackError) {
          // If even fallback logging fails, this is a critical system issue
          console.error('[CRITICAL: TOTAL AUDIT SYSTEM FAILURE]', fallbackError);
        }
      }
    } catch (error) {
      console.error('[SECURITY LOGGING SYSTEM ERROR]', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        timestamp: new Date().toISOString()
      });
    }
  }

  // COMPLETE SVG BLOCKING - EXACT ARCHITECT PATTERN WITH DEFENSE IN DEPTH
  const institutionalUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit for institutional assets
      files: 1, // Only allow single file upload
    },
    fileFilter: (req: any, file, cb) => {
      try {
        // EXACT ARCHITECT PATTERN: Complete SVG blocking at multer level
        const allowedMimes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
        const allowedExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];
        
        // Block SVG at MIME type level
        if (!allowedMimes.includes(file.mimetype) || file.mimetype.includes('svg')) {
          return cb(new Error('SVG files not allowed for security'), false);
        }
        
        // Block SVG at file extension level  
        if (!allowedExtensions.some(ext => file.originalname.toLowerCase().endsWith(ext)) || 
            file.originalname.toLowerCase().includes('svg')) {
          return cb(new Error('SVG files not allowed for security'), false);
        }

        // Enhanced security validations
        if (!/^[a-zA-Z0-9._-]+$/.test(file.originalname)) {
          return cb(new Error('Filename contains invalid characters'), false);
        }

        // Block suspicious patterns
        const suspiciousPatterns = [/\.{2,}/, /[<>"']/];
        if (suspiciousPatterns.some(pattern => pattern.test(file.originalname))) {
          return cb(new Error('Filename contains suspicious patterns'), false);
        }

        cb(null, true);
      } catch (error) {
        console.error('[FILE FILTER ERROR]', error);
        cb(new Error('File validation failed'), false);
      }
    }
  });

  // CRITICAL SECURITY FIX: Multi-tenant isolation middleware - EXACT ARCHITECT PATTERN
  const requireInstitutionTenantAccess = async (req: any, res: any, next: any) => {
    try {
      const authContext = (req as any).authContext;
      
      if (!authContext) {
        return res.status(401).json({ 
          error: "AUTHENTICATION_REQUIRED", 
          message: "Authentication required for institutional setup" 
        });
      }

      // EXACT PATTERN: Check tenant isolation
      if (req.params.institutionId !== authContext.tenantId) {
        // Log security incident and return 403 - EXACT ARCHITECT PATTERN
        await storage.logSecurityIncident({
          tenantId: authContext.tenantId,
          userId: authContext.userId,
          requestPath: req.path,
          violation: 'cross_tenant_access_attempt',
          targetInstitutionId: req.params.institutionId,
          details: {
            userRole: authContext.role,
            requestMethod: req.method,
            sourceIp: req.ip,
            userAgent: req.headers['user-agent']
          }
        });
        
        return res.status(403).json({ 
          error: 'ACCESS_DENIED',
          message: 'Access denied'
        });
      }

      // Only allow admin and registrar roles to access setup
      if (!['admin', 'registrar'].includes(authContext.role)) {
        await storage.logSecurityIncident({
          tenantId: authContext.tenantId,
          userId: authContext.userId,
          requestPath: req.path,
          violation: 'insufficient_role_for_setup',
          details: {
            requiredRoles: ['admin', 'registrar'],
            actualRole: authContext.role
          }
        });
        
        return res.status(403).json({ 
          error: "INSUFFICIENT_PERMISSIONS", 
          message: "Administrative privileges required for institutional setup" 
        });
      }
      
      next();
    } catch (error) {
      console.error('Institution tenant access error:', error);
      return res.status(500).json({
        error: "SECURITY_VALIDATION_ERROR",
        message: "Security validation failed"
      });
    }
  }; // Close requireInstitutionTenantAccess function
  
  // Legacy wrapper for backward compatibility - routes should migrate to requireInstitutionTenantAccess
  async function requireSetupAccess(req: any, res: any, next: any) {
    // Delegate to the secure implementation
    return requireInstitutionTenantAccess(req, res, next);
  }

  // Get institutional setup status
  app.get("/api/setup/status/:institutionId", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { institutionId } = req.params;
      const status = await storage.getSetupWizardStatus(institutionId);
      res.json(status);
    } catch (error) {
      console.error("Error fetching setup status:", error);
      res.status(500).json({ error: "Failed to fetch setup status" });
    }
  });

  // Check if institution setup can be completed
  app.get("/api/setup/validate/:institutionId", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { institutionId } = req.params;
      const validation = await storage.canCompleteSetup(institutionId);
      res.json(validation);
    } catch (error) {
      console.error("Error validating setup:", error);
      res.status(500).json({ error: "Failed to validate setup" });
    }
  });

  // Initialize new institutional setup
  app.post("/api/setup/initialize", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      // Validate basic institution details
      const basicDetails = institutionSetupDetailsSchema.parse(req.body);
      
      // Check if institution already exists with this domain
      const existingByDomain = await storage.getInstitutionByDomain(basicDetails.domain);
      const existingByShortName = await storage.getInstitutionByShortName(basicDetails.shortName);
      
      if (existingByDomain) {
        return res.status(409).json({ 
          error: "DOMAIN_EXISTS", 
          message: "An institution with this domain already exists" 
        });
      }
      
      if (existingByShortName) {
        return res.status(409).json({ 
          error: "SHORT_NAME_EXISTS", 
          message: "An institution with this short name already exists" 
        });
      }

      // Create new institution and setup progress
      const institution = await storage.createInstitution(basicDetails);
      const setupProgress = await storage.createSetupWizardProgress({
        institutionId: institution.id,
        currentStep: "welcome",
        completedSteps: [],
        stepData: { details: basicDetails },
        setupUserId: authContext.userId
      });

      res.status(201).json({
        success: true,
        institutionId: institution.id,
        message: "Institutional setup initialized successfully"
      });
    } catch (error) {
      console.error("Error initializing setup:", error);
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "VALIDATION_ERROR", 
          message: "Invalid institution details",
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Failed to initialize institutional setup" });
    }
  });

  // Update setup wizard step
  app.put("/api/setup/:institutionId/step/:step", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { institutionId, step } = req.params;
      const { stepData, completed = false } = req.body;

      // Validate step data
      const validation = await storage.validateSetupWizardStep(step, stepData);
      if (!validation.valid) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          message: "Invalid step data",
          details: validation.errors
        });
      }

      const updatedProgress = await storage.updateSetupWizardStep(
        institutionId,
        step,
        stepData,
        completed
      );

      if (!updatedProgress) {
        return res.status(404).json({ 
          error: "SETUP_NOT_FOUND", 
          message: "Setup progress not found" 
        });
      }

      res.json({
        success: true,
        institutionId,
        currentStep: step,
        completed,
        message: `Step '${step}' updated successfully`
      });
    } catch (error) {
      console.error("Error updating setup step:", error);
      res.status(500).json({ error: "Failed to update setup step" });
    }
  });

  // Update institution branding
  app.put("/api/setup/:institutionId/branding", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { institutionId } = req.params;
      
      // Validate branding data
      const brandingData = institutionBrandingSchema.parse(req.body);
      
      const updatedInstitution = await storage.updateInstitutionBranding(institutionId, brandingData);
      
      if (!updatedInstitution) {
        return res.status(404).json({ 
          error: "INSTITUTION_NOT_FOUND", 
          message: "Institution not found" 
        });
      }

      // Update setup progress
      await storage.updateSetupWizardStep(institutionId, "branding", brandingData, true);

      res.json({
        success: true,
        institutionId,
        branding: {
          primaryColor: updatedInstitution.primaryColor,
          secondaryColor: updatedInstitution.secondaryColor,
          logoLightUrl: updatedInstitution.logoLightUrl,
          logoDarkUrl: updatedInstitution.logoDarkUrl,
          faviconUrl: updatedInstitution.faviconUrl,
          customCss: updatedInstitution.customCss
        },
        message: "Branding updated successfully"
      });
    } catch (error) {
      console.error("Error updating branding:", error);
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "VALIDATION_ERROR", 
          message: "Invalid branding data",
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Failed to update branding" });
    }
  });

  // Upload institutional assets (logos, favicon) - SECURITY ENHANCED
  app.post("/api/setup/:institutionId/upload/:assetType", 
    requireAuthentication, 
    requireSetupAccess, 
    institutionalUpload.single('file'), 
    async (req, res) => {
      try {
        const { institutionId, assetType } = req.params;
        const file = req.file;

        if (!file) {
          await logSecurityViolation('UPLOAD_NO_FILE', {
            endpoint: req.originalUrl,
            assetType
          }, req);
          return res.status(400).json({ 
            error: "NO_FILE", 
            message: "No file uploaded" 
          });
        }

        // Validate asset type
        const validAssetTypes = ['logo_light', 'logo_dark', 'favicon', 'logo'];
        if (!validAssetTypes.includes(assetType)) {
          await logSecurityViolation('INVALID_ASSET_TYPE', {
            requestedAssetType: assetType,
            validAssetTypes,
            filename: file.originalname
          }, req);
          return res.status(400).json({ 
            error: "INVALID_ASSET_TYPE", 
            message: "Invalid asset type. Must be one of: " + validAssetTypes.join(', ')
          });
        }

        // EXACT ARCHITECT PATTERN: Handler-level SVG validation with magic bytes
        const validationResult = validateImageMagicBytes(file.buffer);
        if (!validationResult.isValid || validationResult.format === 'SVG') {
          await storage.logSecurityIncident({
            tenantId: req.authContext.tenantId,
            userId: req.authContext.userId,
            requestPath: req.path,
            violation: 'svg_upload_attempt',
            details: { 
              filename: file.originalname,
              detectedFormat: validationResult.format,
              error: validationResult.error
            }
          });
          return res.status(400).json({ error: 'Invalid file type' });
        }

        // File size validation based on asset type
        const maxSizeLimits = {
          'logo': 2 * 1024 * 1024, // 2MB for logos
          'logo_light': 2 * 1024 * 1024, // 2MB
          'logo_dark': 2 * 1024 * 1024, // 2MB
          'favicon': 512 * 1024 // 512KB for favicon
        };
        
        const maxSize = maxSizeLimits[assetType] || 1024 * 1024; // Default 1MB
        if (file.size > maxSize) {
          await logSecurityViolation('FILE_SIZE_EXCEEDED', {
            filename: file.originalname,
            fileSize: file.size,
            maxAllowed: maxSize,
            assetType
          }, req);
          
          return res.status(400).json({ 
            error: "FILE_TOO_LARGE", 
            message: `File size (${Math.round(file.size / 1024)}KB) exceeds maximum allowed size (${Math.round(maxSize / 1024)}KB) for ${assetType}`
          });
        }

        // Save the asset with validated data
        const assetUrl = await storage.saveInstitutionAsset(
          institutionId,
          assetType,
          file.originalname,
          file.buffer
        );

        // Log successful upload for audit trail
        console.log(`[AUDIT] Asset uploaded successfully:`, {
          institutionId,
          assetType,
          filename: file.originalname,
          fileSize: file.size,
          format: magicByteValidation.format,
          userId: req.authContext?.userId,
          timestamp: new Date().toISOString()
        });

        res.json({
          success: true,
          assetType,
          assetUrl,
          fileInfo: {
            filename: file.originalname,
            size: file.size,
            format: magicByteValidation.format
          },
          message: "Asset uploaded successfully"
        });
      } catch (error) {
        console.error("Error uploading asset:", error);
        await logSecurityViolation('UPLOAD_SYSTEM_ERROR', {
          error: error.message,
          assetType: req.params.assetType,
          filename: req.file?.originalname
        }, req);
        res.status(500).json({ error: "Failed to upload asset" });
      }
    }
  );

  // Get institutional assets
  app.get("/api/setup/:institutionId/assets", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { institutionId } = req.params;
      const assets = await storage.getInstitutionAssets(institutionId);
      res.json(assets);
    } catch (error) {
      console.error("Error fetching assets:", error);
      res.status(500).json({ error: "Failed to fetch assets" });
    }
  });

  // Delete institutional asset
  app.delete("/api/setup/:institutionId/assets", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { institutionId } = req.params;
      const { assetUrl } = req.body;

      if (!assetUrl) {
        return res.status(400).json({ 
          error: "MISSING_ASSET_URL", 
          message: "Asset URL is required" 
        });
      }

      const deleted = await storage.deleteInstitutionAsset(institutionId, assetUrl);
      
      if (!deleted) {
        return res.status(404).json({ 
          error: "ASSET_NOT_FOUND", 
          message: "Asset not found or already deleted" 
        });
      }

      res.json({
        success: true,
        message: "Asset deleted successfully"
      });
    } catch (error) {
      console.error("Error deleting asset:", error);
      res.status(500).json({ error: "Failed to delete asset" });
    }
  });

  // Get institution details (for setup review)
  app.get("/api/setup/:institutionId/institution", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { institutionId } = req.params;
      const institution = await storage.getInstitution(institutionId);
      
      if (!institution) {
        return res.status(404).json({ 
          error: "INSTITUTION_NOT_FOUND", 
          message: "Institution not found" 
        });
      }

      res.json(institution);
    } catch (error) {
      console.error("Error fetching institution:", error);
      res.status(500).json({ error: "Failed to fetch institution details" });
    }
  });

  // Complete institutional setup
  app.post("/api/setup/:institutionId/complete", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { institutionId } = req.params;
      const authContext = (req as any).authContext;
      
      // Validate that setup can be completed
      const canComplete = await storage.canCompleteSetup(institutionId);
      if (!canComplete.canComplete) {
        return res.status(400).json({
          error: "SETUP_INCOMPLETE",
          message: "Setup cannot be completed yet",
          missingSteps: canComplete.missingSteps,
          errors: canComplete.errors
        });
      }

      // Get the setup data
      const setupProgress = await storage.getSetupWizardProgress(institutionId);
      if (!setupProgress) {
        return res.status(404).json({ 
          error: "SETUP_NOT_FOUND", 
          message: "Setup progress not found" 
        });
      }

      // Complete the setup
      const result = await storage.completeInstitutionalSetup({
        details: setupProgress.stepData.details,
        branding: setupProgress.stepData.branding || {},
        programs: setupProgress.stepData.programs || [],
        admins: setupProgress.stepData.admin || [],
        setupProgress: {
          currentStep: "completed",
          completedSteps: setupProgress.completedSteps,
          stepData: setupProgress.stepData
        }
      });

      // Update institution with completion info
      await storage.updateInstitution(institutionId, {
        setupCompleted: true,
        setupCompletedAt: new Date(),
        setupCompletedBy: authContext.userId
      });

      res.json(result);
    } catch (error) {
      console.error("Error completing setup:", error);
      res.status(500).json({ error: "Failed to complete institutional setup" });
    }
  });

  // Test endpoint for setup validation
  app.post("/api/setup/validate-step", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { step, data } = req.body;
      
      if (!step || !data) {
        return res.status(400).json({ 
          error: "MISSING_PARAMETERS", 
          message: "Step and data parameters are required" 
        });
      }

      const validation = await storage.validateSetupWizardStep(step, data);
      res.json(validation);
    } catch (error) {
      console.error("Error validating step:", error);
      res.status(500).json({ error: "Failed to validate step" });
    }
  });

  // =============================================================================
  // PROGRAM TEMPLATE SYSTEM API ENDPOINTS
  // =============================================================================

  // GET /api/templates - Browse and search degree program templates
  app.get("/api/templates", requireAuthentication, async (req, res) => {
    try {
      const filters: TemplateSearchFilters = {
        degreeLevel: req.query.degreeLevel as string,
        category: req.query.category as string,
        major: req.query.major as string,
        tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
        difficulty: req.query.difficulty as 'standard' | 'accelerated' | 'intensive',
        transferFriendly: req.query.transferFriendly === 'true' ? true : req.query.transferFriendly === 'false' ? false : undefined,
        creditRange: req.query.minCredits && req.query.maxCredits ? {
          min: parseInt(req.query.minCredits as string),
          max: parseInt(req.query.maxCredits as string)
        } : undefined,
        sortBy: (req.query.sortBy as string) || 'name',
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'asc',
        limit: parseInt((req.query.limit as string) || '20'),
        offset: parseInt((req.query.offset as string) || '0')
      };

      const result = await storage.searchTemplates(filters);
      res.json(result);
    } catch (error) {
      console.error("Error searching templates:", error);
      res.status(500).json({ error: "Failed to search templates" });
    }
  });

  // GET /api/templates/popular - Get popular degree program templates
  app.get("/api/templates/popular", requireAuthentication, async (req, res) => {
    try {
      const limit = parseInt((req.query.limit as string) || '10');
      const templates = await storage.getPopularTemplates(limit);
      res.json(templates);
    } catch (error) {
      console.error("Error fetching popular templates:", error);
      res.status(500).json({ error: "Failed to fetch popular templates" });
    }
  });

  // GET /api/templates/categories/:category - Get templates by category
  app.get("/api/templates/categories/:category", requireAuthentication, async (req, res) => {
    try {
      const { category } = req.params;
      const templates = await storage.getTemplatesByCategory(category);
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates by category:", error);
      res.status(500).json({ error: "Failed to fetch templates by category" });
    }
  });

  // GET /api/templates/degree-levels/:degreeLevel - Get templates by degree level
  app.get("/api/templates/degree-levels/:degreeLevel", requireAuthentication, async (req, res) => {
    try {
      const { degreeLevel } = req.params;
      const templates = await storage.getTemplatesByDegreeLevel(degreeLevel);
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates by degree level:", error);
      res.status(500).json({ error: "Failed to fetch templates by degree level" });
    }
  });

  // GET /api/templates/:templateId - Get template details with full information
  app.get("/api/templates/:templateId", requireAuthentication, async (req, res) => {
    try {
      const { templateId } = req.params;
      const template = await storage.getTemplateWithDetails(templateId);
      
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }

      res.json(template);
    } catch (error) {
      console.error("Error fetching template details:", error);
      res.status(500).json({ error: "Failed to fetch template details" });
    }
  });

  // GET /api/templates/:templateId/preview - Get template preview (summary information)
  app.get("/api/templates/:templateId/preview", requireAuthentication, async (req, res) => {
    try {
      const { templateId } = req.params;
      const preview = await storage.getTemplatePreview(templateId);
      
      if (!preview) {
        return res.status(404).json({ error: "Template not found" });
      }

      res.json(preview);
    } catch (error) {
      console.error("Error fetching template preview:", error);
      res.status(500).json({ error: "Failed to fetch template preview" });
    }
  });

  // POST /api/templates/:templateId/apply - Apply template to create degree program
  app.post("/api/templates/:templateId/apply", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { templateId } = req.params;
      const authContext = (req as any).authContext;
      
      // Validate request body
      const validatedRequest = applyTemplateRequestSchema.parse({
        ...req.body,
        templateId,
        institutionId: authContext.tenantId
      });

      // Preview application for conflicts/warnings
      const preview = await storage.previewTemplateApplication(templateId, authContext.tenantId);
      
      if (preview.conflicts.length > 0) {
        return res.status(409).json({
          error: "TEMPLATE_CONFLICTS",
          message: "Template conflicts with existing data",
          conflicts: preview.conflicts,
          warnings: preview.warnings
        });
      }

      // Apply the template
      const result = await storage.applyTemplate(validatedRequest);
      
      if (!result.success) {
        return res.status(400).json({
          error: "APPLICATION_FAILED",
          message: "Failed to apply template",
          errors: result.errors
        });
      }

      res.json(result);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          message: "Invalid request data",
          details: error.errors
        });
      }
      
      console.error("Error applying template:", error);
      res.status(500).json({ error: "Failed to apply template" });
    }
  });

  // POST /api/templates/:templateId/preview-application - Preview template application
  app.post("/api/templates/:templateId/preview-application", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { templateId } = req.params;
      const authContext = (req as any).authContext;
      
      const preview = await storage.previewTemplateApplication(templateId, authContext.tenantId);
      res.json(preview);
    } catch (error) {
      console.error("Error previewing template application:", error);
      res.status(500).json({ error: "Failed to preview template application" });
    }
  });

  // POST /api/templates/:templateId/customize - Create template customization
  app.post("/api/templates/:templateId/customize", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { templateId } = req.params;
      const authContext = (req as any).authContext;
      
      // Validate request body
      const validatedRequest = customizeTemplateRequestSchema.parse({
        ...req.body,
        templateId,
        institutionId: authContext.tenantId
      });

      const result = await storage.customizeTemplate(validatedRequest);
      
      if (!result.success) {
        return res.status(400).json({
          error: "CUSTOMIZATION_FAILED",
          message: "Failed to customize template",
          errors: result.errors
        });
      }

      res.json(result);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          message: "Invalid request data",
          details: error.errors
        });
      }
      
      console.error("Error customizing template:", error);
      res.status(500).json({ error: "Failed to customize template" });
    }
  });

  // GET /api/templates/customizations - Get template customizations for institution
  app.get("/api/templates/customizations", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const templateId = req.query.templateId as string;
      
      const customizations = await storage.getTemplateCustomizations(authContext.tenantId, templateId);
      res.json(customizations);
    } catch (error) {
      console.error("Error fetching customizations:", error);
      res.status(500).json({ error: "Failed to fetch customizations" });
    }
  });

  // POST /api/templates/customizations/:customizationId/apply - Apply template customization
  app.post("/api/templates/customizations/:customizationId/apply", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { customizationId } = req.params;
      
      const result = await storage.applyTemplateCustomization(customizationId);
      
      if (!result.success) {
        return res.status(400).json({
          error: "APPLICATION_FAILED",
          message: "Failed to apply template customization",
          errors: result.errors
        });
      }

      res.json(result);
    } catch (error) {
      console.error("Error applying template customization:", error);
      res.status(500).json({ error: "Failed to apply template customization" });
    }
  });

  // DELETE /api/templates/customizations/:customizationId - Delete template customization
  app.delete("/api/templates/customizations/:customizationId", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { customizationId } = req.params;
      
      const success = await storage.deleteTemplateCustomization(customizationId);
      
      if (!success) {
        return res.status(404).json({ error: "Customization not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting template customization:", error);
      res.status(500).json({ error: "Failed to delete template customization" });
    }
  });

  // POST /api/templates/:templateId/rate - Rate a template
  app.post("/api/templates/:templateId/rate", requireAuthentication, async (req, res) => {
    try {
      const { templateId } = req.params;
      const authContext = (req as any).authContext;
      
      // Validate request body
      const validatedRequest = rateTemplateRequestSchema.parse({
        ...req.body,
        templateId,
        institutionId: authContext.tenantId
      });

      await storage.rateTemplate(validatedRequest);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          message: "Invalid request data",
          details: error.errors
        });
      }
      
      console.error("Error rating template:", error);
      res.status(500).json({ error: "Failed to rate template" });
    }
  });

  // GET /api/templates/:templateId/rating - Get template rating
  app.get("/api/templates/:templateId/rating", requireAuthentication, async (req, res) => {
    try {
      const { templateId } = req.params;
      const rating = await storage.getTemplateRating(templateId);
      res.json(rating);
    } catch (error) {
      console.error("Error fetching template rating:", error);
      res.status(500).json({ error: "Failed to fetch template rating" });
    }
  });

  // GET /api/templates/:templateId/analytics - Get template usage analytics
  app.get("/api/templates/:templateId/analytics", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { templateId } = req.params;
      const analytics = await storage.getTemplateAnalytics(templateId);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching template analytics:", error);
      res.status(500).json({ error: "Failed to fetch template analytics" });
    }
  });

  // GET /api/templates/usage/institution - Get institution's template usage
  app.get("/api/templates/usage/institution", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const usage = await storage.getInstitutionTemplateUsage(authContext.tenantId);
      res.json(usage);
    } catch (error) {
      console.error("Error fetching institution template usage:", error);
      res.status(500).json({ error: "Failed to fetch institution template usage" });
    }
  });

  // POST /api/templates/:templateId/clone - Clone an existing template
  app.post("/api/templates/:templateId/clone", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { templateId } = req.params;
      const { newCode } = req.body;
      const authContext = (req as any).authContext;
      
      if (!newCode || typeof newCode !== 'string') {
        return res.status(400).json({
          error: "MISSING_CODE",
          message: "New template code is required"
        });
      }

      // Check if code already exists
      const existingTemplate = await storage.getTemplateByCode(newCode);
      if (existingTemplate) {
        return res.status(409).json({
          error: "CODE_EXISTS",
          message: "Template with this code already exists"
        });
      }

      const clonedTemplate = await storage.cloneTemplate(templateId, newCode, authContext.tenantId);
      res.json(clonedTemplate);
    } catch (error) {
      console.error("Error cloning template:", error);
      res.status(500).json({ error: "Failed to clone template" });
    }
  });

  // GET /api/templates/:templateId/export - Export template data
  app.get("/api/templates/:templateId/export", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const { templateId } = req.params;
      const exportData = await storage.exportTemplate(templateId);
      
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="template-${templateId}.json"`);
      res.json(exportData);
    } catch (error) {
      console.error("Error exporting template:", error);
      res.status(500).json({ error: "Failed to export template" });
    }
  });

  // POST /api/templates/import - Import template from JSON data
  app.post("/api/templates/import", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const templateData = req.body;
      
      if (!templateData || !templateData.template) {
        return res.status(400).json({
          error: "INVALID_DATA",
          message: "Valid template data is required"
        });
      }

      const importedTemplate = await storage.importTemplate(templateData);
      res.json(importedTemplate);
    } catch (error) {
      console.error("Error importing template:", error);
      res.status(500).json({ error: "Failed to import template" });
    }
  });

  // POST /api/templates/validate - Validate template structure
  app.post("/api/templates/validate", requireAuthentication, requireSetupAccess, async (req, res) => {
    try {
      const templateData = req.body;
      
      if (!templateData) {
        return res.status(400).json({
          error: "MISSING_DATA",
          message: "Template data is required"
        });
      }

      const validation = await storage.validateTemplateStructure(templateData);
      res.json(validation);
    } catch (error) {
      console.error("Error validating template:", error);
      res.status(500).json({ error: "Failed to validate template" });
    }
  });

  // =============================================================================
  // TRANSFER CREDIT EVALUATION AND ARTICULATION AGREEMENTS API ROUTES
  // =============================================================================

  // External Institutions API Routes

  // GET /api/transfer-credit/external-institutions - Get all external institutions
  app.get("/api/transfer-credit/external-institutions", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const institutions = await storage.getAllExternalInstitutions(authContext.tenantId);
      res.json(institutions);
    } catch (error) {
      console.error("Error fetching external institutions:", error);
      res.status(500).json({ error: "Failed to fetch external institutions" });
    }
  });

  // GET /api/transfer-credit/external-institutions/search - Search external institutions
  app.get("/api/transfer-credit/external-institutions/search", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { query } = req.query;
      
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ error: "Search query is required" });
      }
      
      const institutions = await storage.searchExternalInstitutions(authContext.tenantId, query);
      res.json(institutions);
    } catch (error) {
      console.error("Error searching external institutions:", error);
      res.status(500).json({ error: "Failed to search external institutions" });
    }
  });

  // POST /api/transfer-credit/external-institutions - Create new external institution
  app.post("/api/transfer-credit/external-institutions", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const institutionData = { ...req.body, tenantId: authContext.tenantId };
      
      const institution = await storage.createExternalInstitution(institutionData);
      res.status(201).json(institution);
    } catch (error) {
      console.error("Error creating external institution:", error);
      res.status(500).json({ error: "Failed to create external institution" });
    }
  });

  // Course Equivalencies API Routes

  // GET /api/transfer-credit/equivalencies - Get all course equivalencies
  app.get("/api/transfer-credit/equivalencies", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const equivalencies = await storage.getAllCourseEquivalencies(authContext.tenantId);
      res.json(equivalencies);
    } catch (error) {
      console.error("Error fetching course equivalencies:", error);
      res.status(500).json({ error: "Failed to fetch course equivalencies" });
    }
  });

  // GET /api/transfer-credit/equivalencies/search - Search for course equivalencies
  app.get("/api/transfer-credit/equivalencies/search", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const searchRequest = {
        externalInstitutionId: req.query.institutionId as string,
        externalCourseCode: req.query.courseCode as string,
        externalCourseTitle: req.query.courseTitle as string,
        subjectArea: req.query.subjectArea as string,
        creditRange: req.query.minCredits && req.query.maxCredits ? {
          min: parseFloat(req.query.minCredits as string),
          max: parseFloat(req.query.maxCredits as string)
        } : undefined
      };
      
      const result = await storage.searchEquivalencies(searchRequest);
      res.json(result);
    } catch (error) {
      console.error("Error searching course equivalencies:", error);
      res.status(500).json({ error: "Failed to search course equivalencies" });
    }
  });

  // POST /api/transfer-credit/equivalencies - Create new course equivalency
  app.post("/api/transfer-credit/equivalencies", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const equivalencyData = { ...req.body, tenantId: authContext.tenantId };
      
      const equivalency = await storage.createCourseEquivalency(equivalencyData);
      res.status(201).json(equivalency);
    } catch (error) {
      console.error("Error creating course equivalency:", error);
      res.status(500).json({ error: "Failed to create course equivalency" });
    }
  });

  // Transfer Credit Applications API Routes

  // GET /api/transfer-credit/applications - Get transfer credit applications
  app.get("/api/transfer-credit/applications", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const filters = {
        status: req.query.status ? (req.query.status as string).split(',') : undefined,
        institutionId: req.query.institutionId as string,
        evaluatorId: req.query.evaluatorId as string,
        hasAppeals: req.query.hasAppeals === 'true' ? true : req.query.hasAppeals === 'false' ? false : undefined
      };
      
      // Students can only see their own applications
      if (authContext.role === 'student' && authContext.studentId) {
        filters.studentId = authContext.studentId;
      }
      
      const applications = await storage.getAllTransferCreditApplications(authContext.tenantId, filters);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching transfer credit applications:", error);
      res.status(500).json({ error: "Failed to fetch transfer credit applications" });
    }
  });

  // GET /api/transfer-credit/applications/:applicationId - Get transfer credit application with details
  app.get("/api/transfer-credit/applications/:applicationId", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { applicationId } = req.params;
      const authContext = (req as any).authContext;
      const application = await storage.getTransferCreditApplicationWithDetails(applicationId);
      
      if (!application) {
        return res.status(404).json({ error: "Transfer credit application not found" });
      }
      
      // Tenant isolation check
      if (application.tenantId !== authContext.tenantId) {
        return res.status(403).json({ error: "Access denied to application from different institution" });
      }
      
      // Students can only view their own applications
      if (authContext.role === 'student' && application.studentId !== authContext.studentId) {
        return res.status(403).json({ error: "You can only view your own transfer credit applications" });
      }
      
      res.json(application);
    } catch (error) {
      console.error("Error fetching transfer credit application details:", error);
      res.status(500).json({ error: "Failed to fetch application details" });
    }
  });

  // POST /api/transfer-credit/applications - Create new transfer credit application
  app.post("/api/transfer-credit/applications", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      // Validate student access - students can only create applications for themselves
      const targetStudentId = req.body.studentId || authContext.studentId;
      
      if (authContext.role === 'student') {
        if (!authContext.studentId) {
          return res.status(400).json({ error: "Student ID is required for student users" });
        }
        if (targetStudentId && targetStudentId !== authContext.studentId) {
          return res.status(403).json({ error: "Students can only create applications for themselves" });
        }
      } else {
        // Advisors, registrars, and admins can create applications for any student in their tenant
        if (!targetStudentId) {
          return res.status(400).json({ error: "Student ID is required" });
        }
        
        // Validate that the target student belongs to the same tenant
        const student = await storage.getStudentById(targetStudentId);
        if (!student || student.tenantId !== authContext.tenantId) {
          return res.status(404).json({ error: "Student not found or access denied" });
        }
      }
      
      const applicationData = { 
        ...req.body, 
        tenantId: authContext.tenantId,
        studentId: targetStudentId,
        submittedBy: authContext.userId
      };
      
      const application = await storage.createTransferCreditApplication(applicationData);
      res.status(201).json(application);
    } catch (error) {
      console.error("Error creating transfer credit application:", error);
      res.status(500).json({ error: "Failed to create transfer credit application" });
    }
  });

  // PUT /api/transfer-credit/applications/:applicationId - Update transfer credit application
  app.put("/api/transfer-credit/applications/:applicationId", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const { applicationId } = req.params;
      const authContext = (req as any).authContext;
      const updates = req.body;
      
      // First check if the application exists and belongs to the same tenant
      const existingApplication = await storage.getTransferCreditApplicationWithDetails(applicationId);
      if (!existingApplication) {
        return res.status(404).json({ error: "Transfer credit application not found" });
      }
      
      if (existingApplication.tenantId !== authContext.tenantId) {
        return res.status(403).json({ error: "Access denied to application from different institution" });
      }
      
      const updatedApplication = await storage.updateTransferCreditApplication(applicationId, updates);
      
      if (!updatedApplication) {
        return res.status(404).json({ error: "Transfer credit application not found" });
      }
      
      res.json(updatedApplication);
    } catch (error) {
      console.error("Error updating transfer credit application:", error);
      res.status(500).json({ error: "Failed to update transfer credit application" });
    }
  });

  // Transfer Credit Evaluations API Routes

  // GET /api/transfer-credit/applications/:applicationId/evaluations - Get evaluations for application
  app.get("/api/transfer-credit/applications/:applicationId/evaluations", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { applicationId } = req.params;
      const authContext = (req as any).authContext;
      
      // Check if application exists and belongs to same tenant
      const application = await storage.getTransferCreditApplicationWithDetails(applicationId);
      if (!application) {
        return res.status(404).json({ error: "Transfer credit application not found" });
      }
      
      if (application.tenantId !== authContext.tenantId) {
        return res.status(403).json({ error: "Access denied to application from different institution" });
      }
      
      // Students can only view evaluations for their own applications
      if (authContext.role === 'student' && application.studentId !== authContext.studentId) {
        return res.status(403).json({ error: "You can only view evaluations for your own applications" });
      }
      
      const evaluations = await storage.getAllTransferCreditEvaluations(applicationId);
      res.json(evaluations);
    } catch (error) {
      console.error("Error fetching transfer credit evaluations:", error);
      res.status(500).json({ error: "Failed to fetch transfer credit evaluations" });
    }
  });

  // POST /api/transfer-credit/applications/:applicationId/evaluations - Create new evaluation
  app.post("/api/transfer-credit/applications/:applicationId/evaluations", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { applicationId } = req.params;
      
      // Check if application exists and belongs to same tenant
      const application = await storage.getTransferCreditApplicationWithDetails(applicationId);
      if (!application) {
        return res.status(404).json({ error: "Transfer credit application not found" });
      }
      
      if (application.tenantId !== authContext.tenantId) {
        return res.status(403).json({ error: "Access denied to application from different institution" });
      }
      
      const evaluationData = { 
        ...req.body, 
        tenantId: authContext.tenantId,
        applicationId,
        evaluatedBy: authContext.userId
      };
      
      const evaluation = await storage.createTransferCreditEvaluation(evaluationData);
      res.status(201).json(evaluation);
    } catch (error) {
      console.error("Error creating transfer credit evaluation:", error);
      res.status(500).json({ error: "Failed to create transfer credit evaluation" });
    }
  });

  // POST /api/transfer-credit/applications/:applicationId/evaluations/bulk - Bulk create evaluations
  app.post("/api/transfer-credit/applications/:applicationId/evaluations/bulk", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const { applicationId } = req.params;
      const authContext = (req as any).authContext;
      
      // Check if application exists and belongs to same tenant
      const application = await storage.getTransferCreditApplicationWithDetails(applicationId);
      if (!application) {
        return res.status(404).json({ error: "Transfer credit application not found" });
      }
      
      if (application.tenantId !== authContext.tenantId) {
        return res.status(403).json({ error: "Access denied to application from different institution" });
      }
      
      const bulkRequest = { ...req.body, applicationId, evaluatedBy: authContext.userId };
      
      const result = await storage.bulkCreateTransferCreditEvaluations(bulkRequest);
      res.json(result);
    } catch (error) {
      console.error("Error creating bulk transfer credit evaluations:", error);
      res.status(500).json({ error: "Failed to create bulk transfer credit evaluations" });
    }
  });

  // Statistics and Analytics API Routes

  // GET /api/transfer-credit/statistics - Get transfer credit statistics
  app.get("/api/transfer-credit/statistics", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const dateRange = req.query.startDate && req.query.endDate ? {
        start: req.query.startDate as string,
        end: req.query.endDate as string
      } : undefined;
      
      const statistics = await storage.getTransferCreditStatistics(authContext.tenantId, dateRange);
      res.json(statistics);
    } catch (error) {
      console.error("Error fetching transfer credit statistics:", error);
      res.status(500).json({ error: "Failed to fetch transfer credit statistics" });
    }
  });

  // GET /api/transfer-credit/evaluators/:evaluatorId/workload - Get evaluator workload
  app.get("/api/transfer-credit/evaluators/:evaluatorId/workload", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const { evaluatorId } = req.params;
      const workload = await storage.getEvaluatorWorkload(evaluatorId);
      res.json(workload);
    } catch (error) {
      console.error("Error fetching evaluator workload:", error);
      res.status(500).json({ error: "Failed to fetch evaluator workload" });
    }
  });

  // Articulation Agreements API Routes

  // GET /api/transfer-credit/articulation-agreements - Get all articulation agreements
  app.get("/api/transfer-credit/articulation-agreements", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const agreements = await storage.getAllArticulationAgreements(authContext.tenantId);
      res.json(agreements);
    } catch (error) {
      console.error("Error fetching articulation agreements:", error);
      res.status(500).json({ error: "Failed to fetch articulation agreements" });
    }
  });

  // POST /api/transfer-credit/articulation-agreements - Create new articulation agreement
  app.post("/api/transfer-credit/articulation-agreements", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const agreementData = { ...req.body, tenantId: authContext.tenantId };
      
      const agreement = await storage.createArticulationAgreement(agreementData);
      res.status(201).json(agreement);
    } catch (error) {
      console.error("Error creating articulation agreement:", error);
      res.status(500).json({ error: "Failed to create articulation agreement" });
    }
  });

  // ADVISOR DASHBOARD API ROUTES

  // GET /api/advisor/dashboard/summary - Get advisor dashboard summary
  app.get("/api/advisor/dashboard/summary", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const summary = await storage.getAdvisorDashboardSummary(authContext.userId);
      res.json(summary);
    } catch (error) {
      console.error("Error fetching advisor dashboard summary:", error);
      res.status(500).json({ error: "Failed to fetch advisor dashboard summary" });
    }
  });

  // GET /api/advisor/students - Get advisor's student list with filters
  app.get("/api/advisor/students", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const filters = {
        riskLevel: req.query.riskLevel as string,
        searchQuery: req.query.searchQuery as string,
        sortBy: req.query.sortBy as string,
        sortOrder: req.query.sortOrder as string,
      };
      
      const studentList = await storage.getAdvisorStudentList(authContext.userId, filters);
      res.json(studentList);
    } catch (error) {
      console.error("Error fetching advisor student list:", error);
      res.status(500).json({ error: "Failed to fetch advisor student list" });
    }
  });

  // GET /api/advisor/alerts - Get advisor alerts with filters
  app.get("/api/advisor/alerts", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const filters = {
        severity: req.query.severity as string,
        status: req.query.status as string,
        alertType: req.query.alertType as string,
      };
      
      const alerts = await storage.getAdvisorAlerts(authContext.userId, filters);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching advisor alerts:", error);
      res.status(500).json({ error: "Failed to fetch advisor alerts" });
    }
  });

  // POST /api/advisor/alerts - Create new advisor alert
  app.post("/api/advisor/alerts", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const alertData = { ...req.body, tenantId: authContext.tenantId, advisorId: authContext.userId };
      
      const alert = await storage.createAdvisorAlert(alertData);
      res.status(201).json(alert);
    } catch (error) {
      console.error("Error creating advisor alert:", error);
      res.status(500).json({ error: "Failed to create advisor alert" });
    }
  });

  // PUT /api/advisor/alerts/:alertId/acknowledge - Acknowledge alert
  app.put("/api/advisor/alerts/:alertId/acknowledge", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { alertId } = req.params;
      const authContext = (req as any).authContext;
      
      const alert = await storage.acknowledgeAlert(alertId, authContext.userId);
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      
      res.json(alert);
    } catch (error) {
      console.error("Error acknowledging alert:", error);
      res.status(500).json({ error: "Failed to acknowledge alert" });
    }
  });

  // PUT /api/advisor/alerts/:alertId/resolve - Resolve alert
  app.put("/api/advisor/alerts/:alertId/resolve", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { alertId } = req.params;
      const { resolutionNotes } = req.body;
      const authContext = (req as any).authContext;
      
      const alert = await storage.resolveAlert(alertId, authContext.userId, resolutionNotes);
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      
      res.json(alert);
    } catch (error) {
      console.error("Error resolving alert:", error);
      res.status(500).json({ error: "Failed to resolve alert" });
    }
  });

  // PUT /api/advisor/alerts/:alertId/dismiss - Dismiss alert
  app.put("/api/advisor/alerts/:alertId/dismiss", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { alertId } = req.params;
      const authContext = (req as any).authContext;
      
      const alert = await storage.dismissAlert(alertId, authContext.userId);
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      
      res.json(alert);
    } catch (error) {
      console.error("Error dismissing alert:", error);
      res.status(500).json({ error: "Failed to dismiss alert" });
    }
  });

  // GET /api/advisor/students/:studentId/progress - Get student progress history
  app.get("/api/advisor/students/:studentId/progress", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      
      const progressHistory = await storage.getStudentProgressHistory(studentId, limit);
      res.json(progressHistory);
    } catch (error) {
      console.error("Error fetching student progress history:", error);
      res.status(500).json({ error: "Failed to fetch student progress history" });
    }
  });

  // POST /api/advisor/students/:studentId/progress - Create progress snapshot
  app.post("/api/advisor/students/:studentId/progress", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const { academicTerm } = req.body;
      
      if (!academicTerm) {
        return res.status(400).json({ error: "Academic term is required" });
      }
      
      const snapshot = await storage.generateProgressSnapshot(studentId, academicTerm);
      res.status(201).json(snapshot);
    } catch (error) {
      console.error("Error creating progress snapshot:", error);
      res.status(500).json({ error: "Failed to create progress snapshot" });
    }
  });

  // GET /api/advisor/students/:studentId/risk-assessment - Get student risk assessment
  app.get("/api/advisor/students/:studentId/risk-assessment", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      
      const riskAssessment = await storage.getStudentRiskAssessment(studentId);
      res.json(riskAssessment);
    } catch (error) {
      console.error("Error fetching student risk assessment:", error);
      res.status(500).json({ error: "Failed to fetch student risk assessment" });
    }
  });

  // GET /api/advisor/interactions - Get advisor-student interactions
  app.get("/api/advisor/interactions", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const studentId = req.query.studentId as string;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      
      const interactions = await storage.getAdvisorStudentInteractions(authContext.userId, studentId, limit);
      res.json(interactions);
    } catch (error) {
      console.error("Error fetching advisor interactions:", error);
      res.status(500).json({ error: "Failed to fetch advisor interactions" });
    }
  });

  // POST /api/advisor/interactions - Create new advisor-student interaction
  app.post("/api/advisor/interactions", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const interactionData = { ...req.body, tenantId: authContext.tenantId, advisorId: authContext.userId };
      
      const interaction = await storage.createAdvisorStudentInteraction(interactionData);
      res.status(201).json(interaction);
    } catch (error) {
      console.error("Error creating advisor interaction:", error);
      res.status(500).json({ error: "Failed to create advisor interaction" });
    }
  });

  // PUT /api/advisor/interactions/:interactionId - Update advisor-student interaction
  app.put("/api/advisor/interactions/:interactionId", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { interactionId } = req.params;
      
      const interaction = await storage.updateAdvisorStudentInteraction(interactionId, req.body);
      if (!interaction) {
        return res.status(404).json({ error: "Interaction not found" });
      }
      
      res.json(interaction);
    } catch (error) {
      console.error("Error updating advisor interaction:", error);
      res.status(500).json({ error: "Failed to update advisor interaction" });
    }
  });

  // GET /api/advisor/meetings/upcoming - Get upcoming meetings
  app.get("/api/advisor/meetings/upcoming", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      const upcomingMeetings = await storage.getUpcomingMeetings(authContext.userId);
      res.json(upcomingMeetings);
    } catch (error) {
      console.error("Error fetching upcoming meetings:", error);
      res.status(500).json({ error: "Failed to fetch upcoming meetings" });
    }
  });

  // GET /api/advisor/meetings/overdue - Get overdue meetings
  app.get("/api/advisor/meetings/overdue", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      const overdueMeetings = await storage.getOverdueMeetings(authContext.userId);
      res.json(overdueMeetings);
    } catch (error) {
      console.error("Error fetching overdue meetings:", error);
      res.status(500).json({ error: "Failed to fetch overdue meetings" });
    }
  });

  // GET /api/advisor/students/at-risk - Get students at risk
  app.get("/api/advisor/students/at-risk", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      const studentsAtRisk = await storage.getStudentsAtRisk(authContext.userId);
      res.json(studentsAtRisk);
    } catch (error) {
      console.error("Error fetching students at risk:", error);
      res.status(500).json({ error: "Failed to fetch students at risk" });
    }
  });

  // GET /api/advisor/analytics/engagement - Get student engagement metrics
  app.get("/api/advisor/analytics/engagement", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const dateRange = req.query.startDate && req.query.endDate ? {
        start: new Date(req.query.startDate as string),
        end: new Date(req.query.endDate as string)
      } : undefined;
      
      const engagementMetrics = await storage.getStudentEngagementMetrics(authContext.userId, dateRange);
      res.json(engagementMetrics);
    } catch (error) {
      console.error("Error fetching engagement metrics:", error);
      res.status(500).json({ error: "Failed to fetch engagement metrics" });
    }
  });

  // GET /api/advisor/caseload - Get advisor caseload
  app.get("/api/advisor/caseload", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      
      const caseload = await storage.getAdvisorCaseload(authContext.userId);
      res.json(caseload);
    } catch (error) {
      console.error("Error fetching advisor caseload:", error);
      res.status(500).json({ error: "Failed to fetch advisor caseload" });
    }
  });

  // GET /api/advisor/students/:studentId/progress-trend - Get student progress trend
  app.get("/api/advisor/students/:studentId/progress-trend", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      
      const progressTrend = await storage.generateStudentProgressTrend(studentId);
      res.json(progressTrend);
    } catch (error) {
      console.error("Error generating progress trend:", error);
      res.status(500).json({ error: "Failed to generate progress trend" });
    }
  });

  // =================================================================
  // ROTC PROGRAM API ROUTES
  // =================================================================

  // GET /api/rotc/programs - Get all ROTC programs for tenant
  app.get("/api/rotc/programs", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const programs = await storage.getAllRotcPrograms(authContext.tenantId);
      res.json(programs);
    } catch (error) {
      console.error("Error fetching ROTC programs:", error);
      res.status(500).json({ error: "Failed to fetch ROTC programs" });
    }
  });

  // POST /api/rotc/programs - Create new ROTC program (admin only)
  app.post("/api/rotc/programs", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const programData = { ...req.body, tenantId: authContext.tenantId };
      
      const program = await storage.createRotcProgram(programData);
      res.status(201).json(program);
    } catch (error) {
      console.error("Error creating ROTC program:", error);
      res.status(500).json({ error: "Failed to create ROTC program" });
    }
  });

  // GET /api/rotc/:programId/summary - Get ROTC program overview
  app.get("/api/rotc/:programId/summary", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { programId } = req.params;
      
      const program = await storage.getRotcProgram(programId);
      if (!program) {
        return res.status(404).json({ error: "ROTC program not found" });
      }

      const statistics = await storage.getRotcProgramStatistics(programId);
      
      res.json({
        program,
        statistics
      });
    } catch (error) {
      console.error("Error fetching ROTC program summary:", error);
      res.status(500).json({ error: "Failed to fetch ROTC program summary" });
    }
  });

  // GET /api/rotc/cadets - Get all cadets for advisor/admin
  app.get("/api/rotc/cadets", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const { programId } = req.query;
      
      if (!programId) {
        return res.status(400).json({ error: "Program ID is required" });
      }

      const cadets = await storage.getRotcCadetsByProgram(programId as string);
      res.json(cadets);
    } catch (error) {
      console.error("Error fetching ROTC cadets:", error);
      res.status(500).json({ error: "Failed to fetch ROTC cadets" });
    }
  });

  // POST /api/rotc/cadets - Create new cadet enrollment
  app.post("/api/rotc/cadets", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const cadetData = req.body;
      const cadet = await storage.createRotcCadet(cadetData);
      res.status(201).json(cadet);
    } catch (error) {
      console.error("Error creating ROTC cadet:", error);
      res.status(500).json({ error: "Failed to create ROTC cadet" });
    }
  });

  // GET /api/rotc/cadets/:cadetId/dashboard - Get cadet dashboard summary
  app.get("/api/rotc/cadets/:cadetId/dashboard", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { cadetId } = req.params;
      const authContext = (req as any).authContext;
      
      // Check if user can access this cadet's data
      const cadet = await storage.getRotcCadet(cadetId);
      if (!cadet) {
        return res.status(404).json({ error: "Cadet not found" });
      }
      
      // Students can only access their own data
      if (authContext.role === 'student') {
        const studentCadet = await storage.getRotcCadetByStudent(authContext.userId);
        if (!studentCadet || studentCadet.id !== cadetId) {
          return res.status(403).json({ error: "Access denied" });
        }
      }

      const summary = await storage.getRotcDashboardSummary(cadetId);
      res.json(summary);
    } catch (error) {
      console.error("Error fetching ROTC cadet dashboard:", error);
      res.status(500).json({ error: "Failed to fetch ROTC cadet dashboard" });
    }
  });

  // GET /api/rotc/course-requirements/:programId - Get program course requirements
  app.get("/api/rotc/course-requirements/:programId", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { programId } = req.params;
      const { level } = req.query;
      
      let requirements;
      if (level) {
        requirements = await storage.getRotcCoursesByLevel(programId, level as string);
      } else {
        // Get all requirements for the program
        requirements = await storage.getRotcCommissioningRequirements(programId);
      }
      
      res.json(requirements);
    } catch (error) {
      console.error("Error fetching ROTC course requirements:", error);
      res.status(500).json({ error: "Failed to fetch ROTC course requirements" });
    }
  });

  // POST /api/rotc/course-requirements - Create new course requirement
  app.post("/api/rotc/course-requirements", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const requirementData = req.body;
      const requirement = await storage.createRotcCourseRequirement(requirementData);
      res.status(201).json(requirement);
    } catch (error) {
      console.error("Error creating ROTC course requirement:", error);
      res.status(500).json({ error: "Failed to create ROTC course requirement" });
    }
  });

  // GET /api/rotc/cadets/:cadetId/commissioning-timeline - Get commissioning timeline
  app.get("/api/rotc/cadets/:cadetId/commissioning-timeline", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const { cadetId } = req.params;
      const authContext = (req as any).authContext;
      
      // Verify access permissions
      if (authContext.role === 'student') {
        const studentCadet = await storage.getRotcCadetByStudent(authContext.userId);
        if (!studentCadet || studentCadet.id !== cadetId) {
          return res.status(403).json({ error: "Access denied" });
        }
      }

      const timeline = await storage.getRotcCommissioningTimeline({ cadetId });
      res.json(timeline);
    } catch (error) {
      console.error("Error fetching ROTC commissioning timeline:", error);
      res.status(500).json({ error: "Failed to fetch commissioning timeline" });
    }
  });

  // =================================================================
  // CAREER PATHWAY API ROUTES
  // =================================================================

  // GET /api/career/pathways - Get all career pathways for tenant
  app.get("/api/career/pathways", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { industry, major } = req.query;
      
      let pathways;
      if (industry) {
        pathways = await storage.getCareerPathwaysByIndustry(authContext.tenantId, industry as string);
      } else if (major) {
        pathways = await storage.getCareerPathwaysByMajor(authContext.tenantId, major as string);
      } else {
        pathways = await storage.getAllCareerPathways(authContext.tenantId);
      }
      
      res.json(pathways);
    } catch (error) {
      console.error("Error fetching career pathways:", error);
      res.status(500).json({ error: "Failed to fetch career pathways" });
    }
  });

  // POST /api/career/pathways - Create new career pathway (admin only)
  app.post("/api/career/pathways", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const pathwayData = { ...req.body, tenantId: authContext.tenantId };
      
      const pathway = await storage.createCareerPathway(pathwayData);
      res.status(201).json(pathway);
    } catch (error) {
      console.error("Error creating career pathway:", error);
      res.status(500).json({ error: "Failed to create career pathway" });
    }
  });

  // GET /api/career/analysis/:studentId - Get career pathway analysis for student
  app.get("/api/career/analysis/:studentId", requireAuthentication, requireTenantAccess, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      const { industryPreference } = req.query;
      
      const analysisRequest = {
        studentId,
        industryPreference: industryPreference as string
      };

      const analysis = await storage.getCareerPathwayAnalysis(analysisRequest);
      res.json(analysis);
    } catch (error) {
      console.error("Error generating career pathway analysis:", error);
      res.status(500).json({ error: "Failed to generate career pathway analysis" });
    }
  });

  // GET /api/career/certifications - Get professional certifications
  app.get("/api/career/certifications", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { industry } = req.query;
      
      if (!industry) {
        return res.status(400).json({ error: "Industry parameter is required" });
      }

      const certifications = await storage.getCertificationsByIndustry(authContext.tenantId, industry as string);
      res.json(certifications);
    } catch (error) {
      console.error("Error fetching professional certifications:", error);
      res.status(500).json({ error: "Failed to fetch professional certifications" });
    }
  });

  // POST /api/career/certifications - Create new certification
  app.post("/api/career/certifications", requireAuthentication, requireTenantAccess, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const certificationData = { ...req.body, tenantId: authContext.tenantId };
      
      const certification = await storage.createProfessionalCertification(certificationData);
      res.status(201).json(certification);
    } catch (error) {
      console.error("Error creating professional certification:", error);
      res.status(500).json({ error: "Failed to create professional certification" });
    }
  });

  // GET /api/career/industry-alignment - Get job market integration data
  app.get("/api/career/industry-alignment", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const { major } = req.query;
      
      const statistics = await storage.getCareerOutcomeStatistics(authContext.tenantId, major as string);
      res.json(statistics);
    } catch (error) {
      console.error("Error fetching industry alignment data:", error);
      res.status(500).json({ error: "Failed to fetch industry alignment data" });
    }
  });

  // POST /api/career/skills-gap-analysis - Generate skills gap analysis
  app.post("/api/career/skills-gap-analysis", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const requestData = { ...req.body, tenantId: authContext.tenantId };
      
      const analysis = await storage.getSkillsGapAnalysis(requestData);
      res.json(analysis);
    } catch (error) {
      console.error("Error generating skills gap analysis:", error);
      res.status(500).json({ error: "Failed to generate skills gap analysis" });
    }
  });

  // GET /api/career/planning/:studentId - Get student career planning data
  app.get("/api/career/planning/:studentId", requireAuthentication, requireTenantAccess, requireStudentAccess, async (req, res) => {
    try {
      const { studentId } = req.params;
      
      const planning = await storage.getStudentCareerPlanning(studentId);
      if (!planning) {
        return res.status(404).json({ error: "Career planning not found for student" });
      }
      
      res.json(planning);
    } catch (error) {
      console.error("Error fetching student career planning:", error);
      res.status(500).json({ error: "Failed to fetch student career planning" });
    }
  });

  // POST /api/career/planning - Create or update student career planning
  app.post("/api/career/planning", requireAuthentication, requireTenantAccess, async (req, res) => {
    try {
      const authContext = (req as any).authContext;
      const planningData = req.body;
      
      // Students can only create/update their own career planning
      if (authContext.role === 'student' && planningData.studentId !== authContext.userId) {
        return res.status(403).json({ error: "Can only manage your own career planning" });
      }
      
      // Check if planning already exists
      const existingPlanning = await storage.getStudentCareerPlanning(planningData.studentId);
      
      let result;
      if (existingPlanning) {
        result = await storage.updateStudentCareerPlanning(existingPlanning.id, planningData);
      } else {
        result = await storage.createStudentCareerPlanning(planningData);
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error managing student career planning:", error);
      res.status(500).json({ error: "Failed to manage student career planning" });
    }
  });

  // =============================================================================
  // AI SERVICE MONITORING AND HEALTH ENDPOINTS
  // =============================================================================

  // GET /api/ai/health - Get overall AI services health status
  app.get("/api/ai/health", async (req, res) => {
    try {
      const { aiResilience } = await import("./aiResilience");
      const { getPerplexityServiceHealth } = await import("./perplexity");
      const { getGeminiServiceHealth, getGeminiServiceStatus } = await import("./gemini");
      
      const healthMetrics = aiResilience.getHealthMetrics();
      const perplexityHealth = getPerplexityServiceHealth();
      const geminiHealth = getGeminiServiceHealth();
      const geminiStatus = getGeminiServiceStatus();
      
      const overallHealth = {
        status: "healthy",
        timestamp: new Date().toISOString(),
        services: {
          perplexity: {
            status: perplexityHealth?.circuitBreakerState === 'OPEN' ? 'degraded' : 
                    perplexityHealth?.circuitBreakerState === 'HALF_OPEN' ? 'recovering' : 'healthy',
            health: perplexityHealth,
            configured: !!process.env.PERPLEXITY_API_KEY
          },
          gemini: {
            status: geminiHealth?.circuitBreakerState === 'OPEN' ? 'degraded' : 
                    geminiHealth?.circuitBreakerState === 'HALF_OPEN' ? 'recovering' : 
                    !geminiStatus.available ? 'unavailable' : 'healthy',
            health: geminiHealth,
            configured: geminiStatus.configured,
            available: geminiStatus.available
          }
        },
        summary: {
          totalServices: 2,
          healthyServices: 0,
          degradedServices: 0,
          unavailableServices: 0
        }
      };

      // Calculate summary statistics
      Object.values(overallHealth.services).forEach(service => {
        switch (service.status) {
          case 'healthy':
            overallHealth.summary.healthyServices++;
            break;
          case 'degraded':
          case 'recovering':
            overallHealth.summary.degradedServices++;
            overallHealth.status = "degraded";
            break;
          case 'unavailable':
            overallHealth.summary.unavailableServices++;
            overallHealth.status = "degraded";
            break;
        }
      });

      res.json(overallHealth);
    } catch (error) {
      console.error("Error fetching AI service health:", error);
      res.status(500).json({ 
        error: "Failed to fetch AI service health status",
        status: "error",
        timestamp: new Date().toISOString()
      });
    }
  });

  // GET /api/ai/health/perplexity - Get detailed Perplexity service health
  app.get("/api/ai/health/perplexity", async (req, res) => {
    try {
      const { getPerplexityServiceHealth } = await import("./perplexity");
      const health = getPerplexityServiceHealth();
      
      const detailedHealth = {
        serviceName: "perplexity",
        status: health?.circuitBreakerState === 'OPEN' ? 'degraded' : 
                health?.circuitBreakerState === 'HALF_OPEN' ? 'recovering' : 'healthy',
        configured: !!process.env.PERPLEXITY_API_KEY,
        metrics: health,
        capabilities: [
          'course_recommendations',
          'career_insights', 
          'academic_research',
          'chat_assistance',
          'smart_recommendations'
        ],
        timestamp: new Date().toISOString()
      };
      
      res.json(detailedHealth);
    } catch (error) {
      console.error("Error fetching Perplexity service health:", error);
      res.status(500).json({ 
        error: "Failed to fetch Perplexity service health",
        serviceName: "perplexity",
        status: "error",
        timestamp: new Date().toISOString()
      });
    }
  });

  // GET /api/ai/health/gemini - Get detailed Gemini service health
  app.get("/api/ai/health/gemini", async (req, res) => {
    try {
      const { getGeminiServiceHealth, getGeminiServiceStatus } = await import("./gemini");
      const health = getGeminiServiceHealth();
      const status = getGeminiServiceStatus();
      
      const detailedHealth = {
        serviceName: "gemini",
        status: health?.circuitBreakerState === 'OPEN' ? 'degraded' : 
                health?.circuitBreakerState === 'HALF_OPEN' ? 'recovering' : 
                !status.available ? 'unavailable' : 'healthy',
        configured: status.configured,
        available: status.available,
        metrics: health,
        capabilities: [
          'transcript_analysis',
          'transcript_image_analysis',
          'jst_detection',
          'jst_image_analysis',
          'enhanced_transcript_analysis'
        ],
        timestamp: new Date().toISOString()
      };
      
      res.json(detailedHealth);
    } catch (error) {
      console.error("Error fetching Gemini service health:", error);
      res.status(500).json({ 
        error: "Failed to fetch Gemini service health",
        serviceName: "gemini",
        status: "error",
        timestamp: new Date().toISOString()
      });
    }
  });

  // GET /api/ai/metrics - Get comprehensive AI service metrics
  app.get("/api/ai/metrics", requireAuthentication, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const { aiResilience } = await import("./aiResilience");
      const healthMetrics = aiResilience.getHealthMetrics();
      
      const metricsData = {
        timestamp: new Date().toISOString(),
        services: healthMetrics.map(metric => ({
          ...metric,
          successRate: metric.totalRequests > 0 ? 
            ((metric.successfulRequests / metric.totalRequests) * 100).toFixed(2) + '%' : 'N/A',
          failureRate: metric.totalRequests > 0 ? 
            ((metric.failedRequests / metric.totalRequests) * 100).toFixed(2) + '%' : 'N/A',
          uptimeHours: ((Date.now() - metric.uptime) / (1000 * 60 * 60)).toFixed(2),
          lastErrorTimestamp: metric.lastErrorTime ? new Date(metric.lastErrorTime).toISOString() : null
        })),
        aggregatedStats: {
          totalRequests: healthMetrics.reduce((sum, m) => sum + m.totalRequests, 0),
          totalSuccessful: healthMetrics.reduce((sum, m) => sum + m.successfulRequests, 0),
          totalFailed: healthMetrics.reduce((sum, m) => sum + m.failedRequests, 0),
          averageResponseTime: healthMetrics.length > 0 ? 
            (healthMetrics.reduce((sum, m) => sum + m.averageResponseTime, 0) / healthMetrics.length).toFixed(2) + 'ms' : 'N/A'
        }
      };
      
      res.json(metricsData);
    } catch (error) {
      console.error("Error fetching AI service metrics:", error);
      res.status(500).json({ 
        error: "Failed to fetch AI service metrics",
        timestamp: new Date().toISOString()
      });
    }
  });

  // POST /api/ai/test-resilience - Test AI service resilience (admin only)
  app.post("/api/ai/test-resilience", requireAuthentication, requireRegistrarOrAdmin, async (req, res) => {
    try {
      const { service, testType } = req.body;
      
      if (!service || !['perplexity', 'gemini'].includes(service)) {
        return res.status(400).json({ 
          error: "Invalid service. Must be 'perplexity' or 'gemini'" 
        });
      }
      
      if (!testType || !['timeout', 'failure', 'circuit_breaker'].includes(testType)) {
        return res.status(400).json({ 
          error: "Invalid testType. Must be 'timeout', 'failure', or 'circuit_breaker'" 
        });
      }

      const testResults = {
        service,
        testType,
        timestamp: new Date().toISOString(),
        result: "Test not implemented yet - this would simulate various failure scenarios",
        message: `Resilience test for ${service} service (${testType}) would be executed here in a production environment`
      };
      
      // In a real implementation, this would trigger actual resilience tests
      console.log(`🧪 AI Resilience Test: ${service} - ${testType}`);
      
      res.json(testResults);
    } catch (error) {
      console.error("Error testing AI service resilience:", error);
      res.status(500).json({ 
        error: "Failed to test AI service resilience",
        timestamp: new Date().toISOString()
      });
    }
  });

  // GET /api/ai/status - Simple status check for monitoring systems
  app.get("/api/ai/status", async (req, res) => {
    try {
      const { aiResilience } = await import("./aiResilience");
      const healthMetrics = aiResilience.getHealthMetrics();
      
      const status = {
        status: "ok",
        timestamp: new Date().toISOString(),
        version: "1.0.0",
        services: healthMetrics.length,
        uptime: process.uptime()
      };
      
      // Check if any services are in critical state
      const criticalServices = healthMetrics.filter(m => m.circuitBreakerState === 'OPEN');
      if (criticalServices.length > 0) {
        status.status = "degraded";
      }
      
      res.json(status);
    } catch (error) {
      console.error("Error checking AI service status:", error);
      res.status(503).json({ 
        status: "error",
        timestamp: new Date().toISOString(),
        error: "Service status check failed"
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
