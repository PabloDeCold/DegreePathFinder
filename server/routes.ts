import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { whatIfRequestSchema } from "@shared/schema";
import { ZodError } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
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
