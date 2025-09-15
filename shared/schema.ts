import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Students table
export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  studentId: text("student_id").notNull().unique(),
  degreeLevel: text("degree_level").notNull(), // AA, BA, MA, PhD
  major: text("major").notNull(),
  concentration: text("concentration"),
  enrollmentYear: integer("enrollment_year").notNull(),
  expectedGraduation: text("expected_graduation"),
  academicStatus: text("academic_status").notNull().default("active"), // active, inactive, graduated
  gpa: decimal("gpa", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Courses in the catalog
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseCode: text("course_code").notNull().unique(), // BUS101, ACCT201, etc.
  title: text("title").notNull(),
  description: text("description"),
  creditHours: integer("credit_hours").notNull(),
  prerequisites: text("prerequisites").array(), // Array of course codes
  department: text("department").notNull(),
  level: text("level").notNull(), // undergraduate, graduate
  isActive: integer("is_active").notNull().default(1), // 0 or 1
});

// Degree requirement templates
export const degreeRequirements = pgTable("degree_requirements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  degreeLevel: text("degree_level").notNull(), // AA, BA, MA, PhD
  major: text("major").notNull(),
  concentration: text("concentration"),
  requirementType: text("requirement_type").notNull(), // core, elective, major, general_ed
  requiredCourses: text("required_courses").array(), // Specific course codes required
  creditHoursRequired: integer("credit_hours_required"),
  description: text("description"),
  category: text("category"), // For grouping requirements
});

// Student course enrollments and grades
export const studentEnrollments = pgTable("student_enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  semester: text("semester").notNull(), // Fall 2024, Spring 2025, etc.
  year: integer("year").notNull(),
  grade: text("grade"), // A, B+, C, etc.
  gradePoints: decimal("grade_points", { precision: 3, scale: 2 }), // 4.0, 3.7, etc.
  status: text("status").notNull().default("enrolled"), // enrolled, completed, dropped, in_progress
  transferCredit: integer("transfer_credit").notNull().default(0), // 0 or 1
});

// Achievement catalog
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(), // transcript_tamer, planner_pro, etc.
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(), // lucide icon name
  color: text("color").notNull(), // CSS color or gradient class
  points: integer("points").notNull(), // XP points awarded
  rarity: text("rarity").notNull(), // common, rare, epic, legendary
  criteriaType: text("criteria_type").notNull(), // transcript_uploaded, credits_milestone, etc.
  threshold: integer("threshold"), // Numeric threshold for criteria (optional)
  metadata: jsonb("metadata"), // Additional criteria data
  isActive: integer("is_active").notNull().default(1), // 0 or 1
});

// Student gamification data
export const studentGamification = pgTable("student_gamification", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id).unique(),
  xp: integer("xp").notNull().default(0),
  level: integer("level").notNull().default(1),
  streakDays: integer("streak_days").notNull().default(0),
  lastActiveAt: timestamp("last_active_at"),
  totalAchievements: integer("total_achievements").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Student achievements unlocked
export const studentAchievements = pgTable("student_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  achievementId: varchar("achievement_id").notNull().references(() => achievements.id),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
});

// Create insert schemas
export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
});

export const insertDegreeRequirementSchema = createInsertSchema(degreeRequirements).omit({
  id: true,
});

export const insertStudentEnrollmentSchema = createInsertSchema(studentEnrollments).omit({
  id: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
});

export const insertStudentGamificationSchema = createInsertSchema(studentGamification).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudentAchievementSchema = createInsertSchema(studentAchievements).omit({
  id: true,
  unlockedAt: true,
});

// Types
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;

export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;

export type DegreeRequirement = typeof degreeRequirements.$inferSelect;
export type InsertDegreeRequirement = z.infer<typeof insertDegreeRequirementSchema>;

export type StudentEnrollment = typeof studentEnrollments.$inferSelect;
export type InsertStudentEnrollment = z.infer<typeof insertStudentEnrollmentSchema>;

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;

export type StudentGamification = typeof studentGamification.$inferSelect;
export type InsertStudentGamification = z.infer<typeof insertStudentGamificationSchema>;

export type StudentAchievement = typeof studentAchievements.$inferSelect;
export type InsertStudentAchievement = z.infer<typeof insertStudentAchievementSchema>;

// Additional types for frontend
export type DegreeLevel = "AA" | "BA" | "MA" | "PhD";
export type AcademicStatus = "active" | "inactive" | "graduated";
export type EnrollmentStatus = "enrolled" | "completed" | "dropped" | "in_progress";
export type RequirementType = "core" | "elective" | "major" | "general_ed";

// Gamification types
export type AchievementRarity = "common" | "rare" | "epic" | "legendary";
export type AchievementCriteriaType = 
  | "transcript_uploaded" 
  | "credits_milestone" 
  | "category_complete" 
  | "gpa_milestone" 
  | "plan_created" 
  | "whatif_analysis" 
  | "course_completed" 
  | "streak_milestone" 
  | "perfect_term" 
  | "graduation";

export interface GamificationEvent {
  type: AchievementCriteriaType;
  studentId: string;
  data?: any; // Additional event data
}

export interface StudentGamificationSummary {
  studentId: string;
  xp: number;
  level: number;
  xpToNextLevel: number;
  totalXpForNextLevel: number;
  streakDays: number;
  totalAchievements: number;
  recentAchievements: StudentAchievement[];
}

export interface AchievementWithStatus extends Achievement {
  unlocked: boolean;
  unlockedAt?: Date;
  progress?: number; // For milestone achievements (0-100)
}

export interface StudentProgress {
  totalCreditsRequired: number;
  totalCreditsEarned: number;
  totalCreditsInProgress: number;
  gpa: number;
  requirementProgress: {
    [key: string]: {
      required: number;
      completed: number;
      inProgress: number;
      courses: string[];
    };
  };
  estimatedGraduation: string;
}

// Available degree programs for What-If analysis
export interface AvailableProgram {
  id: string;
  degreeLevel: DegreeLevel;
  major: string;
  concentration?: string;
  totalCreditsRequired: number;
  description: string;
  isActive: boolean;
}

// Transcript analysis types
export const transcriptAnalysisSchema = z.object({
  institutionName: z.string(),
  studentName: z.string(),
  studentId: z.string(),
  degreeLevel: z.enum(["AA", "BA", "MA", "PhD", "unknown"]),
  major: z.string(),
  concentration: z.string().optional(),
  gpa: z.number().optional(),
  totalCredits: z.number(),
  graduationDate: z.string().optional(),
  transferCredits: z.number().optional(),
  courses: z.array(z.object({
    courseCode: z.string(),
    title: z.string(),
    credits: z.number(),
    grade: z.string(),
    gradePoints: z.number().optional(),
    semester: z.string(),
    year: z.number(),
    department: z.string(),
    transferCredit: z.boolean().optional(),
  })),
});

export type TranscriptAnalysis = z.infer<typeof transcriptAnalysisSchema>;

export const uploadTranscriptRequestSchema = z.object({
  studentId: z.string(),
  transcriptText: z.string().optional(),
  fileName: z.string().optional(),
  autoCreateStudent: z.boolean().default(true),
  autoCreateCourses: z.boolean().default(true),
  autoEnrollCourses: z.boolean().default(true),
});

export type UploadTranscriptRequest = z.infer<typeof uploadTranscriptRequestSchema>;

export const uploadTranscriptResultSchema = z.object({
  success: z.boolean(),
  analysis: transcriptAnalysisSchema.optional(),
  message: z.string(),
  createdStudent: z.boolean().default(false),
  createdCourses: z.number().default(0),
  enrolledCourses: z.number().default(0),
  errors: z.array(z.string()).default([]),
});

export type UploadTranscriptResult = z.infer<typeof uploadTranscriptResultSchema>;

// Credit overlap analysis for course mapping
export interface CreditOverlap {
  courseCode: string;
  courseTitle: string;
  creditHours: number;
  currentRequirementCategory: string;
  targetRequirementCategory: string;
  transferable: boolean;
  reason?: string; // Why not transferable if applicable
}

// Remaining requirements after credit transfer
export interface RemainingRequirement {
  requirementType: RequirementType;
  category: string;
  creditHoursRequired: number;
  creditHoursRemaining: number;
  requiredCourses: string[];
  suggestedCourses: string[];
  priority: "high" | "medium" | "low";
}

// Timeline impact analysis
export interface TimelineImpact {
  currentGraduation: string;
  targetGraduation: string;
  additionalSemesters: number;
  additionalCredits: number;
  feasibilityScore: number; // 0-100
  recommendedPath: "feasible" | "challenging" | "requires_summer" | "not_recommended";
}

// Actionable insights for decision making
export interface ActionableInsight {
  type: "gap" | "opportunity" | "prerequisite" | "timeline";
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  actionRequired: string;
  estimatedEffort: "minimal" | "moderate" | "significant";
}

// What-If analysis request
export const whatIfRequestSchema = z.object({
  studentId: z.string(),
  targetDegreeLevel: z.enum(["AA", "BA", "MA", "PhD"]),
  targetMajor: z.string(),
  targetConcentration: z.string().optional(),
  avgCreditsPerTerm: z.number().min(6).max(21).default(15),
  includeTimeline: z.boolean().default(true),
  includeInsights: z.boolean().default(true),
});

export type WhatIfRequest = z.infer<typeof whatIfRequestSchema>;

// What-If analysis result
export interface WhatIfResult {
  requestId: string;
  studentId: string;
  currentProgram: {
    degreeLevel: DegreeLevel;
    major: string;
    concentration?: string;
    creditsEarned: number;
    creditsInProgress: number;
    totalRequired: number;
    progressPercent: number;
  };
  targetProgram: {
    degreeLevel: DegreeLevel;
    major: string;
    concentration?: string;
    totalRequired: number;
  };
  creditAnalysis: {
    totalEarnedCredits: number;
    transferableCredits: number;
    nonTransferableCredits: number;
    additionalCreditsNeeded: number;
    transferEfficiency: number; // Percentage of credits that transfer
    overlaps: CreditOverlap[];
  };
  requirementAnalysis: {
    completedRequirements: RemainingRequirement[];
    remainingRequirements: RemainingRequirement[];
    totalRemainingCredits: number;
  };
  timelineImpact?: TimelineImpact;
  insights?: ActionableInsight[];
  generatedAt: string;
}
