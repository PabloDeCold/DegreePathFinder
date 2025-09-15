import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import * as fs from "fs";
import { storage } from "./storage";
import { analyzeTranscript, analyzeTranscriptImage } from "./gemini";
import { whatIfRequestSchema, uploadTranscriptRequestSchema } from "@shared/schema";
import { ZodError } from "zod";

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

  const httpServer = createServer(app);

  return httpServer;
}
