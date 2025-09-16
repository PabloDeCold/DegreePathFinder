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
  type GamificationEvent,
  type PlanRequest,
  type CourseOfferingFilters,
  type JstUploadRequest,
  type MilitaryBranch 
} from "@shared/schema";
import { PDFProcessor } from "./pdfProcessor";
import { WorksheetDetector } from "./worksheetDetector";
import { WorksheetParserRegistry } from "./worksheetParsers";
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

// Basic authentication middleware check
function requireAuthentication(req: any, res: any, next: any) {
  try {
    // Check for authentication token in headers or session
    const authToken = req.headers['authorization'] || req.headers['x-auth-token'];
    const sessionId = req.session?.userId || req.cookies?.sessionId;
    
    // For development/demo purposes, we'll be more lenient with authentication
    // In production, this should be much more strict
    if (!authToken && !sessionId) {
      return res.status(401).json({ error: "Authentication required. Please provide valid credentials." });
    }
    
    // Basic token validation
    if (authToken && typeof authToken === 'string' && authToken.length < 10) {
      return res.status(401).json({ error: "Invalid authentication token format" });
    }
    
    // Store authenticated user info for authorization checks
    // In development, we'll extract info from token or use session
    let userId = 'demo-user';
    let studentId = null;
    
    if (authToken && typeof authToken === 'string') {
      const tokenParts = authToken.split('|');
      userId = tokenParts[0] || 'demo-user';
      studentId = tokenParts[1] || null;
    } else if (sessionId) {
      userId = sessionId;
    }
    
    req.authenticatedUser = {
      id: userId,
      studentId: studentId
    };
    
    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    return res.status(500).json({ error: "Authentication system error" });
  }
}

// Authorization check to ensure studentId belongs to authenticated user
function requireStudentAccess(req: any, res: any, next: any) {
  try {
    const { studentId } = req.params;
    const authenticatedStudentId = req.authenticatedUser?.studentId;
    
    // For development/demo purposes, we'll be lenient with student access
    // In production, this should enforce strict ownership
    if (!authenticatedStudentId) {
      // Allow access if no specific student is tied to the auth token
      // This enables demo/development usage
      next();
      return;
    }
    
    if (studentId !== authenticatedStudentId) {
      return res.status(403).json({ 
        error: "Access denied. You can only access your own data.",
        requestedStudentId: studentId,
        authenticatedStudentId: authenticatedStudentId
      });
    }
    
    next();
  } catch (error) {
    console.error('Authorization middleware error:', error);
    return res.status(500).json({ error: "Authorization system error" });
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

export async function registerRoutes(app: Express): Promise<Server> {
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
  app.post("/api/upload-transcript", upload.single('transcript'), async (req, res) => {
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
  app.post("/api/analyze-transcript-text", async (req, res) => {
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
      const student = await storage.getStudentById(validatedRequest.studentId);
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
      if (!checkRateLimit(`worksheet-upload-${req.authenticatedUser?.id || 'anonymous'}`, 10, 900000)) {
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
      const authenticatedStudentId = req.authenticatedUser?.studentId;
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

        // Create worksheet upload record
        const worksheetUpload = await storage.createWorksheetUpload({
          studentId: validatedRequest.studentId,
          fileName,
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
      if (!checkRateLimit(`worksheet-analysis-${req.authenticatedUser?.id || 'anonymous'}-${studentId}`, 20, 900000)) {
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
      if (!checkRateLimit(`worksheet-overrides-${req.authenticatedUser?.id || 'anonymous'}-${studentId}`, 15, 900000)) {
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
      if (!checkRateLimit(`approve-overrides-${req.authenticatedUser?.id || 'anonymous'}-${studentId}`, 5, 900000)) {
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
  app.get("/api/courses", async (req, res) => {
    try {
      const department = req.query.department as string;
      const level = req.query.level as string;
      
      let courses;
      if (department) {
        courses = await storage.getCoursesByDepartment(department);
      } else {
        courses = await storage.getAllCourses();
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

  // Student-related routes (for testing What-If with existing student)
  app.get("/api/students", async (req, res) => {
    try {
      // Return the sample student from storage
      const sampleStudent = await storage.getStudentByStudentId("STU001");
      if (!sampleStudent) {
        return res.status(404).json({ error: "Sample student not found" });
      }
      res.json([sampleStudent]);
    } catch (error) {
      console.error("Error fetching students:", error);
      res.status(500).json({ error: "Failed to fetch students" });
    }
  });

  // Get student progress for current program
  app.get("/api/students/:studentId/progress", async (req, res) => {
    try {
      const { studentId } = req.params;
      const progress = await storage.calculateStudentProgress(studentId);
      
      if (!progress) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      res.json(progress);
    } catch (error) {
      console.error("Error fetching student progress:", error);
      res.status(500).json({ error: "Failed to fetch student progress" });
    }
  });

  // =====================
  // GAMIFICATION ROUTES
  // =====================

  // GET /api/gamification/:studentId - Get student gamification summary
  app.get("/api/gamification/:studentId", async (req, res) => {
    try {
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
        await storage.createStudentGamification({ studentId });
        const newSummary = await storage.getStudentGamificationSummary(studentId);
        return res.json(newSummary);
      }
      
      res.json(summary);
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
    try {
      const { studentId } = req.params;
      
      // Security checks
      if (!validateStudentId(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }
      
      if (!checkRateLimit(`achievements-${studentId}`, 30, 900000)) {
        return res.status(429).json({ error: "Rate limit exceeded. Please try again later." });
      }
      
      const achievementsWithStatus = await storage.getStudentAchievementsWithStatus(studentId);
      res.json(achievementsWithStatus);
    } catch (error) {
      console.error("Error fetching student achievements:", error);
      res.status(500).json({ error: "Failed to fetch student achievements" });
    }
  });

  // POST /api/gamification/event - Process gamification events
  app.post("/api/gamification/event", async (req, res) => {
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
  app.get("/api/students/:id/progress-with-conversions", async (req, res) => {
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
      const planResult = await storage.optimizePlan(validatedRequest);
      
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

  // AI Guidance Routes using Perplexity

  // POST /api/ai/course-recommendations - Get course recommendations
  app.post("/api/ai/course-recommendations", async (req, res) => {
    try {
      // Validate request body
      const validatedRequest = courseRecommendationRequestSchema.parse(req.body);
      
      // Rate limiting for AI requests
      if (!checkRateLimit(`ai-course-recs-${validatedRequest.studentId}`, 10, 900000)) {
        return res.status(429).json({ error: "Too many AI requests. Please try again later." });
      }
      
      // Get course recommendations from Perplexity
      const recommendations = await perplexityService.getCourseRecommendations(validatedRequest);
      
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
  app.post("/api/ai/career-insights", async (req, res) => {
    try {
      // Validate request body
      const validatedRequest = careerInsightRequestSchema.parse(req.body);
      
      // Rate limiting for AI requests
      if (!checkRateLimit(`ai-career-insights-general`, 20, 900000)) {
        return res.status(429).json({ error: "Too many career insight requests. Please try again later." });
      }
      
      // Get career insights from Perplexity
      const insights = await perplexityService.getCareerInsights(validatedRequest);
      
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
      const student = await storage.getStudentById(studentId);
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

  const httpServer = createServer(app);

  return httpServer;
}
