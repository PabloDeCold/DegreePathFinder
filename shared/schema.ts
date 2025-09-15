import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { academicSystemSchema, creditSystemSchema, type AcademicSystem, type CreditSystem } from "./creditConversion";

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
  academicSystem: text("academic_system").notNull().default("semester"), // semester, quarter
  preferredCreditSystem: text("preferred_credit_system").notNull().default("credit_hours"), // credit_hours, units
  gpa: decimal("gpa", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Courses in the catalog
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseCode: text("course_code").notNull().unique(), // BUS101, ACCT201, etc.
  title: text("title").notNull(),
  description: text("description"),
  creditHours: integer("credit_hours").notNull(), // Legacy field for backward compatibility
  creditValue: decimal("credit_value", { precision: 3, scale: 1 }).notNull(), // New flexible credit value (can be fractional)
  creditSystem: text("credit_system").notNull().default("credit_hours"), // credit_hours, units
  prerequisites: text("prerequisites").array(), // Array of course codes
  corequisites: text("corequisites").array(), // Courses that must be taken together
  clinicalHours: integer("clinical_hours").default(0), // Clinical hours for nursing/healthcare courses
  labHours: integer("lab_hours").default(0), // Laboratory hours
  practicum: integer("practicum").default(0), // 0 or 1, indicates if course includes clinical practicum
  department: text("department").notNull(),
  level: text("level").notNull(), // undergraduate, graduate
  courseType: text("course_type").default("standard"), // standard, clinical, lab, practicum, thesis
  specialRequirements: text("special_requirements").array(), // Special requirements like "Nursing majors only"
  isActive: integer("is_active").notNull().default(1), // 0 or 1
});

// Degree requirement templates
export const degreeRequirements = pgTable("degree_requirements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  degreeLevel: text("degree_level").notNull(), // AA, BA, MA, PhD
  major: text("major").notNull(),
  concentration: text("concentration"),
  academicSystem: text("academic_system").notNull().default("semester"), // semester, quarter
  requirementType: text("requirement_type").notNull(), // core, elective, major, general_ed, clinical, practicum
  requiredCourses: text("required_courses").array(), // Specific course codes required
  alternativeCourses: text("alternative_courses").array(), // Alternative courses that can satisfy requirement
  creditHoursRequired: integer("credit_hours_required"), // Legacy field
  creditValueRequired: decimal("credit_value_required", { precision: 4, scale: 1 }), // New flexible requirement
  clinicalHoursRequired: integer("clinical_hours_required").default(0), // Required clinical hours
  creditSystem: text("credit_system").notNull().default("credit_hours"), // credit_hours, units
  description: text("description"),
  category: text("category"), // For grouping requirements
  sequenceOrder: integer("sequence_order"), // Order in which requirements should be completed
  minGradeRequired: text("min_grade_required"), // Minimum grade required (C, B, etc.)
  specialNotes: text("special_notes"), // Special notes for nursing programs
});

// Student course enrollments and grades
export const studentEnrollments = pgTable("student_enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  semester: text("semester").notNull(), // Fall 2024, Spring 2025, Winter 2025, etc.
  year: integer("year").notNull(),
  academicSystem: text("academic_system").notNull().default("semester"), // semester, quarter
  grade: text("grade"), // A, B+, C, etc.
  gradePoints: decimal("grade_points", { precision: 3, scale: 2 }), // 4.0, 3.7, etc.
  status: text("status").notNull().default("enrolled"), // enrolled, completed, dropped, in_progress
  transferCredit: integer("transfer_credit").notNull().default(0), // 0 or 1
  originalCreditValue: decimal("original_credit_value", { precision: 3, scale: 1 }), // Credit value as originally earned
  originalCreditSystem: text("original_credit_system"), // Original credit system for transfers
  clinicalHoursCompleted: integer("clinical_hours_completed").default(0), // Clinical hours completed
  clinicalSite: text("clinical_site"), // Clinical placement site
  preceptor: text("preceptor"), // Clinical preceptor/supervisor
  clinicalEvaluation: text("clinical_evaluation"), // Clinical performance evaluation (Pass/Fail/Satisfactory/etc)
  practiceHours: integer("practice_hours").default(0), // Additional practice hours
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
}).extend({
  academicSystem: academicSystemSchema.optional(),
  preferredCreditSystem: creditSystemSchema.optional(),
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
}).extend({
  creditSystem: creditSystemSchema.optional(),
  creditValue: z.number().min(0.5).max(20).optional(),
  clinicalHours: z.number().min(0).max(800).optional(), // Increased for student teaching (up to 800 hours)
  labHours: z.number().min(0).max(100).optional(),
  practicum: z.number().min(0).max(1).optional(),
});

export const insertDegreeRequirementSchema = createInsertSchema(degreeRequirements).omit({
  id: true,
}).extend({
  academicSystem: academicSystemSchema.optional(),
  creditSystem: creditSystemSchema.optional(),
  creditValueRequired: z.number().min(0).max(200).optional(),
  clinicalHoursRequired: z.number().min(0).max(2000).optional(),
  sequenceOrder: z.number().min(1).max(20).optional(),
});

export const insertStudentEnrollmentSchema = createInsertSchema(studentEnrollments).omit({
  id: true,
}).extend({
  academicSystem: academicSystemSchema.optional(),
  originalCreditValue: z.number().min(0).max(20).optional(),
  originalCreditSystem: creditSystemSchema.optional(),
  clinicalHoursCompleted: z.number().min(0).max(800).optional(), // Increased for student teaching
  practiceHours: z.number().min(0).max(200).optional(),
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
export type DegreeLevel = "AA" | "BA" | "BSN" | "MA" | "PhD";
export type AcademicStatus = "active" | "inactive" | "graduated";
export type EnrollmentStatus = "enrolled" | "completed" | "dropped" | "in_progress";
export type RequirementType = "core" | "elective" | "major" | "general_ed" | "clinical" | "practicum" | "prerequisites" | "science_foundation";

// Academic and credit system types (re-exported for convenience)
export type { AcademicSystem, CreditSystem } from "./creditConversion";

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
  academicSystem: AcademicSystem;
  preferredCreditSystem: CreditSystem;
  gpa: number;
  requirementProgress: {
    [key: string]: {
      required: number;
      completed: number;
      inProgress: number;
      courses: string[];
      creditSystem: CreditSystem;
    };
  };
  estimatedGraduation: string;
  creditConversions?: {
    totalCreditsInPreferredSystem: number;
    hasConversions: boolean;
  };
}

// Available degree programs for What-If analysis
export interface AvailableProgram {
  id: string;
  degreeLevel: DegreeLevel;
  major: string;
  concentration?: string;
  academicSystem: AcademicSystem;
  totalCreditsRequired: number;
  creditSystem: CreditSystem;
  description: string;
  isActive: boolean;
}

// Transcript analysis types
export const transcriptAnalysisSchema = z.object({
  institutionName: z.string(),
  studentName: z.string(),
  studentId: z.string(),
  degreeLevel: z.enum(["AA", "BA", "BSN", "MA", "PhD", "unknown"]),
  major: z.string(),
  concentration: z.string().optional(),
  academicSystem: academicSystemSchema.optional(),
  creditSystem: creditSystemSchema.optional(),
  gpa: z.number().optional(),
  totalCredits: z.number(),
  graduationDate: z.string().optional(),
  transferCredits: z.number().optional(),
  courses: z.array(z.object({
    courseCode: z.string(),
    title: z.string(),
    credits: z.number(),
    creditValue: z.number().optional(),
    creditSystem: creditSystemSchema.optional(),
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

// Credit conversion API schemas
export const creditConversionRequestSchema = z.object({
  value: z.number().min(0).max(30),
  fromSystem: creditSystemSchema,
  toSystem: creditSystemSchema,
});

export type CreditConversionRequest = z.infer<typeof creditConversionRequestSchema>;

export const creditConversionResponseSchema = z.object({
  originalValue: z.number(),
  convertedValue: z.number(),
  fromSystem: creditSystemSchema,
  toSystem: creditSystemSchema,
  conversionRate: z.number(),
  formatted: z.object({
    original: z.string(),
    converted: z.string(),
    conversionNote: z.string(),
  }),
});

export type CreditConversionResponse = z.infer<typeof creditConversionResponseSchema>;

// Academic term configuration
export const academicTermSchema = z.object({
  id: z.string(),
  name: z.string(),
  season: z.string(),
  year: z.number(),
  startMonth: z.number().min(1).max(12),
  endMonth: z.number().min(1).max(12),
  order: z.number(),
});

export type AcademicTerm = z.infer<typeof academicTermSchema>;

export const generateTermsRequestSchema = z.object({
  academicSystem: academicSystemSchema,
  startYear: z.number().min(2020).max(2040),
  endYear: z.number().min(2020).max(2040),
});

export type GenerateTermsRequest = z.infer<typeof generateTermsRequestSchema>;

// Credit overlap analysis for course mapping
export interface CreditOverlap {
  courseCode: string;
  courseTitle: string;
  creditHours: number; // Legacy field
  creditValue: number;
  originalCreditSystem: CreditSystem;
  targetCreditSystem: CreditSystem;
  convertedCreditValue?: number;
  currentRequirementCategory: string;
  targetRequirementCategory: string;
  transferable: boolean;
  reason?: string; // Why not transferable if applicable
  conversionNote?: string;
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
  targetDegreeLevel: z.enum(["AA", "BA", "MA", "PhD", "BSN"]),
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

// Course offerings table - tracks when courses are available
export const courseOfferings = pgTable("course_offerings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  seasons: text("seasons").array().notNull(), // ["Fall", "Spring", "Summer"]
  frequency: text("frequency").notNull().default("every_year"), // every_year, every_other_year, varies
  capacity: integer("capacity").default(30),
  isActive: integer("is_active").notNull().default(1),
  notes: text("notes"), // Special scheduling notes
});

// Academic planning scenarios
export type PlanningScenario = "early" | "on_time" | "part_time";

// Planned course in a specific term
export interface PlannedCourse {
  courseId: string;
  courseCode: string;
  title: string;
  creditValue: number;
  creditSystem: CreditSystem;
  isRequired: boolean;
  prerequisitesMet: boolean;
  availableInTerm: boolean;
  priority: "high" | "medium" | "low";
}

// Planned academic term
export interface PlannedTerm {
  id: string;
  name: string;
  season: string;
  year: number;
  startMonth: number;
  endMonth: number;
  courses: PlannedCourse[];
  totalCredits: number;
  maxCredits: number;
  minCredits: number;
  isOptional: boolean; // Summer terms might be optional
  warnings: string[];
}

// Planning request from frontend
export const planRequestSchema = z.object({
  studentId: z.string(),
  scenario: z.enum(["early", "on_time", "part_time"]),
  preferences: z.object({
    maxCreditsPerTerm: z.number().min(6).max(21).default(18),
    minCreditsPerTerm: z.number().min(3).max(18).default(12),
    includeSummerTerms: z.boolean().default(false),
    preferredStartTerm: z.string().optional(), // "Fall 2024"
    targetGraduation: z.string().optional(), // "Spring 2028"
    avoidCourseCodes: z.array(z.string()).default([]), // Courses to avoid
    prioritizeCourses: z.array(z.string()).default([]), // Courses to prioritize
  }),
  constraints: z.object({
    respectPrerequisites: z.boolean().default(true),
    respectCourseOfferings: z.boolean().default(true),
    balanceWorkload: z.boolean().default(true),
  }).default({})
});

export type PlanRequest = z.infer<typeof planRequestSchema>;

// Planning result with multiple scenarios
export interface PlanResult {
  requestId: string;
  studentId: string;
  scenarios: {
    [K in PlanningScenario]: {
      scenario: K;
      terms: PlannedTerm[];
      predictedGraduation: string;
      totalTerms: number;
      totalCredits: number;
      feasibilityScore: number; // 0-100
      bottlenecks: {
        term: string;
        issues: string[];
        suggestions: string[];
      }[];
      warnings: string[];
      confidence: "high" | "medium" | "low";
    };
  };
  currentProgress: {
    creditsEarned: number;
    creditsInProgress: number;
    creditsRemaining: number;
    requirementsFulfilled: string[];
    requirementsRemaining: RemainingRequirement[];
  };
  recommendations: {
    bestScenario: PlanningScenario;
    reasoning: string;
    alternativeActions: string[];
  };
  generatedAt: string;
}

// Planning validation result
export interface PlanValidationResult {
  isValid: boolean;
  warnings: {
    termId: string;
    courseCode: string;
    message: string;
    severity: "error" | "warning" | "info";
  }[];
  summary: {
    totalCredits: number;
    predictedGraduation: string;
    requirementsSatisfied: boolean;
    prerequisiteViolations: number;
    creditLoadViolations: number;
  };
}

// Course offering query filters
export interface CourseOfferingFilters {
  department?: string;
  level?: "undergraduate" | "graduate";
  season?: string;
  year?: number;
  availableOnly?: boolean;
}

// Enhanced course with offering information
export interface CourseWithOfferings extends Course {
  offerings: {
    seasons: string[];
    frequency: string;
    capacity: number;
    nextAvailable: string[]; // ["Fall 2024", "Spring 2025"]
  };
}

// Planning engine internal types
export interface PrerequisiteNode {
  courseCode: string;
  prerequisites: string[];
  dependents: string[];
  level: number; // Topological level
  earliestTerm: number; // Earliest possible term to take
}

export interface TermPacking {
  termId: string;
  courses: string[];
  totalCredits: number;
  hasSpace: boolean;
  conflicts: string[];
}

// Insert schemas for new tables
export const insertCourseOfferingSchema = createInsertSchema(courseOfferings).omit({
  id: true,
});

export type InsertCourseOffering = z.infer<typeof insertCourseOfferingSchema>;
export type CourseOffering = typeof courseOfferings.$inferSelect;

// Worksheet uploads table - tracks uploaded advisor worksheets
export const worksheetUploads = pgTable("worksheet_uploads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: text("mime_type").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  extractedText: text("extracted_text"), // Raw extracted text from PDF/image
  worksheetType: text("worksheet_type"), // Detected worksheet type (e.g., "BBA_SPSI", "BSN_Clinical")
  catalogYear: text("catalog_year"), // Extracted catalog year (e.g., "2025")
  institutionName: text("institution_name"), // Detected institution if available
  processingStatus: text("processing_status").notNull().default("pending"), // pending, processing, completed, failed
  processingError: text("processing_error"), // Error message if processing failed
  metadata: jsonb("metadata"), // Additional metadata from parsing
});

// Worksheet analyses table - stores parsed analysis results
export const worksheetAnalyses = pgTable("worksheet_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  worksheetUploadId: varchar("worksheet_upload_id").notNull().references(() => worksheetUploads.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  parsedStudentInfo: jsonb("parsed_student_info"), // Extracted student information
  parsedRequirements: jsonb("parsed_requirements"), // Requirement sections and courses
  parsedCourses: jsonb("parsed_courses"), // Individual course enrollments found
  parsedProgress: jsonb("parsed_progress"), // Progress/completion status
  creditAnalysis: jsonb("credit_analysis"), // Credit hour analysis and conversions
  transferCredits: jsonb("transfer_credits"), // Transfer credit information
  waiversSubstitutions: jsonb("waivers_substitutions"), // Approved alterations/substitutions
  validationResults: jsonb("validation_results"), // Validation against current catalog
  mappingResults: jsonb("mapping_results"), // Course code mappings and equivalencies
  confidenceScore: decimal("confidence_score", { precision: 3, scale: 2 }), // 0.00-1.00 confidence in parsing
  reviewRequired: integer("review_required").notNull().default(0), // 0 or 1, indicates human review needed
  reviewNotes: text("review_notes"), // Notes for human reviewers
  analyzedAt: timestamp("analyzed_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Requirement overrides table - tracks waivers, substitutions, and exceptions
export const requirementOverrides = pgTable("requirement_overrides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  worksheetAnalysisId: varchar("worksheet_analysis_id").references(() => worksheetAnalyses.id),
  requirementType: text("requirement_type").notNull(), // The type of requirement being overridden
  originalRequirement: text("original_requirement").notNull(), // Original course/requirement code
  substituteRequirement: text("substitute_requirement"), // What it was substituted with (if applicable)
  overrideType: text("override_type").notNull(), // waiver, substitution, transfer_credit, alteration
  overrideReason: text("override_reason"), // Reason for the override
  approvedBy: text("approved_by"), // Who approved this override
  approvalDate: timestamp("approval_date"),
  effectiveDate: timestamp("effective_date"),
  expirationDate: timestamp("expiration_date"), // If override has expiration
  creditValue: decimal("credit_value", { precision: 3, scale: 1 }), // Credit value if applicable
  isActive: integer("is_active").notNull().default(1), // 0 or 1
  notes: text("notes"), // Additional notes about the override
  sourceDocument: text("source_document"), // Reference to source (worksheet filename, etc.)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Create insert schemas for worksheet tables
export const insertWorksheetUploadSchema = createInsertSchema(worksheetUploads).omit({
  id: true,
  uploadedAt: true,
});

export const insertWorksheetAnalysisSchema = createInsertSchema(worksheetAnalyses).omit({
  id: true,
  analyzedAt: true,
  updatedAt: true,
});

export const insertRequirementOverrideSchema = createInsertSchema(requirementOverrides).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Define types for worksheet operations
export type InsertWorksheetUpload = z.infer<typeof insertWorksheetUploadSchema>;
export type WorksheetUpload = typeof worksheetUploads.$inferSelect;

export type InsertWorksheetAnalysis = z.infer<typeof insertWorksheetAnalysisSchema>;
export type WorksheetAnalysis = typeof worksheetAnalyses.$inferSelect;

export type InsertRequirementOverride = z.infer<typeof insertRequirementOverrideSchema>;
export type RequirementOverride = typeof requirementOverrides.$inferSelect;

// Worksheet processing request schema
export const worksheetUploadRequestSchema = z.object({
  studentId: z.string(),
  autoMapCourses: z.boolean().default(true),
  autoCreateOverrides: z.boolean().default(false),
  validateAgainstCatalog: z.boolean().default(true),
  forceReprocessing: z.boolean().default(false),
});

export type WorksheetUploadRequest = z.infer<typeof worksheetUploadRequestSchema>;

// Worksheet analysis result for API responses
export interface WorksheetAnalysisResult {
  worksheetUpload: WorksheetUpload;
  analysis: WorksheetAnalysis;
  mappedCourses: Array<{
    originalCode: string;
    mappedCode?: string;
    course?: Course;
    transferCredit: boolean;
    creditValue: number;
    status: "completed" | "in_progress" | "planned" | "not_found";
  }>;
  identifiedOverrides: RequirementOverride[];
  validationIssues: Array<{
    type: "warning" | "error" | "info";
    message: string;
    courseCode?: string;
    requirementType?: string;
  }>;
  recommendations: Array<{
    type: "course_mapping" | "requirement_override" | "credit_evaluation";
    message: string;
    actionRequired: boolean;
  }>;
  integrationSummary: {
    coursesIdentified: number;
    coursesMatched: number;
    transferCreditsFound: number;
    overridesDetected: number;
    requiresReview: boolean;
  };
}
