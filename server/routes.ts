import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import * as fs from "fs";
import { storage } from "./storage";
import { analyzeTranscript, analyzeTranscriptImage } from "./gemini";
import { 
  whatIfRequestSchema, 
  uploadTranscriptRequestSchema, 
  creditConversionRequestSchema,
  generateTermsRequestSchema,
  planRequestSchema,
  type GamificationEvent,
  type PlanRequest,
  type CourseOfferingFilters 
} from "@shared/schema";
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

  const httpServer = createServer(app);

  return httpServer;
}
