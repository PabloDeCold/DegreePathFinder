import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, jsonb, timestamp, boolean, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { academicSystemSchema, creditSystemSchema, type AcademicSystem, type CreditSystem } from "./creditConversion";

// Multi-tenant foundation tables

// Institutions/Tenants table - defines individual university/college configurations
export const institutions = pgTable("institutions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  shortName: text("short_name").notNull().unique(), // Used as tenant identifier
  domain: text("domain").notNull().unique(), // Primary domain for the institution
  logo: text("logo"), // URL to institution logo
  primaryColor: text("primary_color").notNull().default("#8B5CF6"), // Brand color
  secondaryColor: text("secondary_color").notNull().default("#06B6D4"), // Accent color
  
  // Academic Configuration
  academicSystem: text("academic_system").notNull().default("semester"), // semester, quarter, trimester
  defaultCreditSystem: text("default_credit_system").notNull().default("credit_hours"), // credit_hours, units
  gradeScale: jsonb("grade_scale").notNull().default({"A": 4.0, "B": 3.0, "C": 2.0, "D": 1.0, "F": 0.0}),
  creditLimits: jsonb("credit_limits").notNull().default({"min": 12, "max": 18, "warning": 15}),
  
  // Academic Calendar Settings
  academicCalendar: jsonb("academic_calendar").notNull().default({
    "Fall": {"startMonth": 8, "endMonth": 12},
    "Spring": {"startMonth": 1, "endMonth": 5},
    "Summer": {"startMonth": 6, "endMonth": 7}
  }),
  
  // Transfer Credit Policies
  transferPolicies: jsonb("transfer_policies").notNull().default({
    "maxTransferCredits": 60,
    "minGradeForTransfer": "C",
    "acceptableInstitutionTypes": ["regionally_accredited"]
  }),
  
  // Administrative Settings
  timezone: text("timezone").notNull().default("America/New_York"),
  isActive: boolean("is_active").notNull().default(true),
  metadata: jsonb("metadata"), // Additional institution-specific settings
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Users table - enhanced authentication with roles and tenant scoping
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Authentication
  email: text("email").notNull(),
  passwordHash: text("password_hash"), // For local auth
  externalId: text("external_id"), // For SSO integration
  authProvider: text("auth_provider").notNull().default("local"), // local, saml, oauth
  
  // Profile Information
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  displayName: text("display_name"),
  avatar: text("avatar"), // URL to profile image
  
  // Role and Permissions
  role: text("role").notNull().default("student"), // student, advisor, registrar, admin
  permissions: jsonb("permissions").notNull().default([]), // Array of specific permissions
  departmentAffiliation: text("department_affiliation"), // For advisors/faculty
  
  // Account Status
  isActive: boolean("is_active").notNull().default(true),
  emailVerified: boolean("email_verified").notNull().default(false),
  lastLoginAt: timestamp("last_login_at"),
  
  // Student-specific fields (nullable for non-students)
  studentId: text("student_id"), // Institution-specific student ID
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    // Unique email per tenant
    uniqueEmailPerTenant: unique("unique_email_per_tenant").on(table.tenantId, table.email),
    // Unique student ID per tenant
    uniqueStudentIdPerTenant: unique("unique_student_id_per_tenant").on(table.tenantId, table.studentId),
  };
});

// Degree Programs table - declarative degree specifications using DSL
export const degreePrograms = pgTable("degree_programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Program Identity
  code: text("code").notNull(), // "BBA", "BSN", "MA-ED", etc.
  name: text("name").notNull(), // "Bachelor of Business Administration"
  degreeLevel: text("degree_level").notNull(), // AA, BA, BSN, MA, PhD
  major: text("major").notNull(),
  concentration: text("concentration"),
  
  // Academic Configuration
  academicSystem: text("academic_system").notNull().default("semester"),
  creditSystem: text("credit_system").notNull().default("credit_hours"),
  totalCreditsRequired: decimal("total_credits_required", { precision: 4, scale: 1 }).notNull(),
  
  // Degree Requirements DSL - JSON specification
  requirementsSpec: jsonb("requirements_spec").notNull(), // Declarative requirements structure
  
  // Version Control
  catalogYear: text("catalog_year").notNull(), // "2024-2025"
  version: integer("version").notNull().default(1),
  effectiveDate: timestamp("effective_date").notNull(),
  expirationDate: timestamp("expiration_date"), // When this version expires
  
  // Administrative
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  metadata: jsonb("metadata"), // Additional program-specific data
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueProgramPerTenant: unique("unique_program_per_tenant").on(table.tenantId, table.code, table.catalogYear),
  };
});

// Students table - tenant-isolated student records
export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  
  // Student Identity (mirrored from users for convenience)
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  studentId: text("student_id").notNull(), // Institution-specific student ID
  
  // Current Program
  currentProgramId: varchar("current_program_id").references(() => degreePrograms.id),
  degreeLevel: text("degree_level").notNull(), // AA, BA, MA, PhD
  major: text("major").notNull(),
  concentration: text("concentration"),
  catalogYear: text("catalog_year").notNull(), // Which catalog requirements apply
  
  // Academic Status
  enrollmentYear: integer("enrollment_year").notNull(),
  expectedGraduation: text("expected_graduation"),
  academicStatus: text("academic_status").notNull().default("active"), // active, inactive, graduated
  academicSystem: text("academic_system").notNull().default("semester"), // semester, quarter
  preferredCreditSystem: text("preferred_credit_system").notNull().default("credit_hours"), // credit_hours, units
  gpa: decimal("gpa", { precision: 3, scale: 2 }),
  
  // Advisor Assignment
  assignedAdvisorId: varchar("assigned_advisor_id").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueStudentIdPerTenant: unique("unique_student_id_per_tenant_students").on(table.tenantId, table.studentId),
  };
});

// Courses in the catalog - tenant-isolated course catalog
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Course Identity
  courseCode: text("course_code").notNull(), // BUS101, ACCT201, etc.
  title: text("title").notNull(),
  description: text("description"),
  
  // Credit Configuration
  creditHours: integer("credit_hours").notNull(), // Legacy field for backward compatibility
  creditValue: decimal("credit_value", { precision: 3, scale: 1 }).notNull(), // New flexible credit value (can be fractional)
  creditSystem: text("credit_system").notNull().default("credit_hours"), // credit_hours, units
  
  // Course Relationships
  prerequisites: text("prerequisites").array(), // Array of course codes
  corequisites: text("corequisites").array(), // Courses that must be taken together
  
  // Specialized Hours
  clinicalHours: integer("clinical_hours").default(0), // Clinical hours for nursing/healthcare courses
  labHours: integer("lab_hours").default(0), // Laboratory hours
  practicum: integer("practicum").default(0), // 0 or 1, indicates if course includes clinical practicum
  
  // Classification
  department: text("department").notNull(),
  level: text("level").notNull(), // undergraduate, graduate
  courseType: text("course_type").default("standard"), // standard, clinical, lab, practicum, thesis
  specialRequirements: text("special_requirements").array(), // Special requirements like "Nursing majors only"
  
  // Catalog Versioning
  catalogYear: text("catalog_year").notNull(), // Which catalog this course appears in
  effectiveDate: timestamp("effective_date").notNull(),
  expirationDate: timestamp("expiration_date"), // When course is no longer offered
  
  // Administrative
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueCourseCodePerTenant: unique("unique_course_code_per_tenant").on(table.tenantId, table.courseCode, table.catalogYear),
  };
});

// Degree requirement templates - legacy table, kept for backward compatibility
// New programs should use degreePrograms.requirementsSpec instead
export const degreeRequirements = pgTable("degree_requirements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  programId: varchar("program_id").references(() => degreePrograms.id), // Link to formal program if available
  
  // Program Context
  degreeLevel: text("degree_level").notNull(), // AA, BA, MA, PhD
  major: text("major").notNull(),
  concentration: text("concentration"),
  catalogYear: text("catalog_year").notNull(),
  academicSystem: text("academic_system").notNull().default("semester"), // semester, quarter
  
  // Requirement Specification
  requirementType: text("requirement_type").notNull(), // core, elective, major, general_ed, clinical, practicum
  requiredCourses: text("required_courses").array(), // Specific course codes required
  alternativeCourses: text("alternative_courses").array(), // Alternative courses that can satisfy requirement
  creditHoursRequired: integer("credit_hours_required"), // Legacy field
  creditValueRequired: decimal("credit_value_required", { precision: 4, scale: 1 }), // New flexible requirement
  clinicalHoursRequired: integer("clinical_hours_required").default(0), // Required clinical hours
  creditSystem: text("credit_system").notNull().default("credit_hours"), // credit_hours, units
  
  // Descriptive Information
  description: text("description"),
  category: text("category"), // For grouping requirements
  sequenceOrder: integer("sequence_order"), // Order in which requirements should be completed
  minGradeRequired: text("min_grade_required"), // Minimum grade required (C, B, etc.)
  specialNotes: text("special_notes"), // Special notes for nursing programs
  
  // Administrative
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Student course enrollments and grades - tenant-isolated enrollment records
export const studentEnrollments = pgTable("student_enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  
  // Term Information
  semester: text("semester").notNull(), // Fall 2024, Spring 2025, Winter 2025, etc.
  year: integer("year").notNull(),
  academicSystem: text("academic_system").notNull().default("semester"), // semester, quarter
  
  // Grade Information
  grade: text("grade"), // A, B+, C, etc.
  gradePoints: decimal("grade_points", { precision: 3, scale: 2 }), // 4.0, 3.7, etc.
  status: text("status").notNull().default("enrolled"), // enrolled, completed, dropped, in_progress
  
  // Transfer Credit Handling
  transferCredit: boolean("transfer_credit").notNull().default(false),
  transferInstitution: text("transfer_institution"), // Source institution for transfers
  originalCreditValue: decimal("original_credit_value", { precision: 3, scale: 1 }), // Credit value as originally earned
  originalCreditSystem: text("original_credit_system"), // Original credit system for transfers
  
  // Clinical/Practicum Hours
  clinicalHoursCompleted: integer("clinical_hours_completed").default(0), // Clinical hours completed
  clinicalSite: text("clinical_site"), // Clinical placement site
  preceptor: text("preceptor"), // Clinical preceptor/supervisor
  clinicalEvaluation: text("clinical_evaluation"), // Clinical performance evaluation (Pass/Fail/Satisfactory/etc)
  practiceHours: integer("practice_hours").default(0), // Additional practice hours
  
  // Administrative
  instructorId: varchar("instructor_id").references(() => users.id), // Course instructor
  enrolledBy: varchar("enrolled_by").references(() => users.id), // Who enrolled the student
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Achievement catalog - can be global or tenant-specific
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => institutions.id), // NULL for global achievements
  
  // Achievement Identity
  code: text("code").notNull(), // transcript_tamer, planner_pro, etc.
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(), // lucide icon name
  color: text("color").notNull(), // CSS color or gradient class
  
  // Achievement Configuration
  points: integer("points").notNull(), // XP points awarded
  rarity: text("rarity").notNull(), // common, rare, epic, legendary
  criteriaType: text("criteria_type").notNull(), // transcript_uploaded, credits_milestone, etc.
  threshold: integer("threshold"), // Numeric threshold for criteria (optional)
  metadata: jsonb("metadata"), // Additional criteria data
  
  // Administrative
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueCodePerTenant: unique("unique_achievement_code_per_tenant").on(table.tenantId, table.code),
  };
});

// Student gamification data - tenant-isolated gamification records
export const studentGamification = pgTable("student_gamification", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Gamification Metrics
  xp: integer("xp").notNull().default(0),
  level: integer("level").notNull().default(1),
  streakDays: integer("streak_days").notNull().default(0),
  lastActiveAt: timestamp("last_active_at"),
  totalAchievements: integer("total_achievements").notNull().default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueStudentGamification: unique("unique_student_gamification").on(table.tenantId, table.studentId),
  };
});

// Student achievements unlocked - tenant-isolated achievement records
export const studentAchievements = pgTable("student_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  achievementId: varchar("achievement_id").notNull().references(() => achievements.id),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
});

// Create insert schemas for new tables

// Institution schemas
export const insertInstitutionSchema = createInsertSchema(institutions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// User schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  role: z.enum(["student", "advisor", "registrar", "admin"]).default("student"),
});

// Degree program schemas
export const insertDegreeProgramSchema = createInsertSchema(degreePrograms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  academicSystem: academicSystemSchema.optional(),
  creditSystem: creditSystemSchema.optional(),
  totalCreditsRequired: z.number().min(30).max(200),
});

// Updated student schema
export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  academicSystem: academicSystemSchema.optional(),
  preferredCreditSystem: creditSystemSchema.optional(),
});

// Updated course schema
export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  creditSystem: creditSystemSchema.optional(),
  creditValue: z.number().min(0.5).max(20).optional(),
  clinicalHours: z.number().min(0).max(800).optional(), // Increased for student teaching (up to 800 hours)
  labHours: z.number().min(0).max(100).optional(),
  practicum: z.number().min(0).max(1).optional(),
});

// Updated degree requirement schema
export const insertDegreeRequirementSchema = createInsertSchema(degreeRequirements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  academicSystem: academicSystemSchema.optional(),
  creditSystem: creditSystemSchema.optional(),
  creditValueRequired: z.number().min(0).max(200).optional(),
  clinicalHoursRequired: z.number().min(0).max(2000).optional(),
  sequenceOrder: z.number().min(1).max(20).optional(),
});

// Updated student enrollment schema
export const insertStudentEnrollmentSchema = createInsertSchema(studentEnrollments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  academicSystem: academicSystemSchema.optional(),
  originalCreditValue: z.number().min(0).max(20).optional(),
  originalCreditSystem: creditSystemSchema.optional(),
  clinicalHoursCompleted: z.number().min(0).max(800).optional(), // Increased for student teaching
  practiceHours: z.number().min(0).max(200).optional(),
});

// Updated achievement schema
export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Updated student gamification schema
export const insertStudentGamificationSchema = createInsertSchema(studentGamification).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Updated student achievement schema
export const insertStudentAchievementSchema = createInsertSchema(studentAchievements).omit({
  id: true,
  unlockedAt: true,
});

// Multi-tenant foundation types
export type Institution = typeof institutions.$inferSelect;
export type InsertInstitution = z.infer<typeof insertInstitutionSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type DegreeProgram = typeof degreePrograms.$inferSelect;
export type InsertDegreeProgram = z.infer<typeof insertDegreeProgramSchema>;

// Updated existing types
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

// Multi-tenant and role types
export type UserRole = "student" | "advisor" | "registrar" | "admin";
export type AuthProvider = "local" | "saml" | "oauth";
export type OverrideType = "waiver" | "substitution" | "transfer_credit" | "alteration";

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

// Enhanced student progress with tenant context
export interface StudentProgress {
  studentId: string;
  tenantId: string;
  programId?: string; // Link to formal degree program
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
      categoryId?: string; // Links to DSL category
    };
  };
  estimatedGraduation: string;
  creditConversions?: {
    totalCreditsInPreferredSystem: number;
    hasConversions: boolean;
  };
  advisorNotes?: string[];
  lastUpdated: string;
}

// Available degree programs for What-If analysis (now includes tenant context)
export interface AvailableProgram {
  id: string;
  tenantId: string;
  degreeLevel: DegreeLevel;
  major: string;
  concentration?: string;
  academicSystem: AcademicSystem;
  totalCreditsRequired: number;
  creditSystem: CreditSystem;
  description: string;
  catalogYear: string;
  isActive: boolean;
}

// Degree Requirements DSL (Declarative Specification Language)
// This defines the JSON structure for specifying degree requirements
export interface DegreeRequirementsSpec {
  version: string; // DSL version for backwards compatibility
  totalCredits: number;
  categories: RequirementCategory[];
  globalRules?: GlobalRule[];
  metadata?: Record<string, any>;
}

export interface RequirementCategory {
  id: string;
  name: string;
  description?: string;
  type: RequirementType;
  credits: number;
  rules: CategoryRule[];
  subcategories?: RequirementCategory[];
  priority?: number; // For ordering in UI
}

export interface CategoryRule {
  type: "course_list" | "credit_minimum" | "gpa_requirement" | "prerequisite" | "corequisite" | "conditional";
  config: Record<string, any>;
  description?: string;
}

export interface GlobalRule {
  type: "residency" | "gpa_minimum" | "time_limit" | "transfer_limit";
  config: Record<string, any>;
  description?: string;
}

// Example DSL structures for different rule types
export interface CourseListRule extends CategoryRule {
  type: "course_list";
  config: {
    required?: string[]; // Specific courses required
    options?: string[][]; // Alternative course groups
    substitutions?: Record<string, string[]>; // Course substitution mappings
    exclusions?: string[]; // Courses that can't count toward this requirement
  };
}

export interface CreditMinimumRule extends CategoryRule {
  type: "credit_minimum";
  config: {
    minimumCredits: number;
    level?: "upper" | "lower" | "graduate"; // Credit level requirements
    departments?: string[]; // Departments courses must come from
    excludeDepartments?: string[]; // Departments to exclude
  };
}

export interface GPARequirementRule extends CategoryRule {
  type: "gpa_requirement";
  config: {
    minimumGPA: number;
    scope: "overall" | "major" | "category";
    courseCodes?: string[]; // Specific courses for GPA calculation
  };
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
// Enhanced What-If analysis with tenant context
export interface WhatIfResult {
  requestId: string;
  studentId: string;
  tenantId: string;
  currentProgram: {
    programId?: string;
    degreeLevel: DegreeLevel;
    major: string;
    concentration?: string;
    catalogYear: string;
    creditsEarned: number;
    creditsInProgress: number;
    totalRequired: number;
    progressPercent: number;
  };
  targetProgram: {
    programId: string;
    degreeLevel: DegreeLevel;
    major: string;
    concentration?: string;
    catalogYear: string;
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
  advisorRecommendations?: string[];
  generatedAt: string;
  generatedBy: string; // User who generated the analysis
}

// Course offerings table - tracks when courses are available (tenant-isolated)
export const courseOfferings = pgTable("course_offerings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  
  // Scheduling Information
  seasons: text("seasons").array().notNull(), // ["Fall", "Spring", "Summer"]
  frequency: text("frequency").notNull().default("every_year"), // every_year, every_other_year, varies
  capacity: integer("capacity").default(30),
  instructorId: varchar("instructor_id").references(() => users.id), // Primary instructor
  
  // Administrative
  isActive: boolean("is_active").notNull().default(true),
  notes: text("notes"), // Special scheduling notes
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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
// Updated course offering schema
export const insertCourseOfferingSchema = createInsertSchema(courseOfferings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCourseOffering = z.infer<typeof insertCourseOfferingSchema>;
export type CourseOffering = typeof courseOfferings.$inferSelect;

// Worksheet uploads table - tracks uploaded advisor worksheets (tenant-isolated)
export const worksheetUploads = pgTable("worksheet_uploads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id), // Who uploaded the worksheet
  
  // File Information
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: text("mime_type").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  
  // Processing Results
  extractedText: text("extracted_text"), // Raw extracted text from PDF/image
  worksheetType: text("worksheet_type"), // Detected worksheet type (e.g., "BBA_SPSI", "BSN_Clinical")
  catalogYear: text("catalog_year"), // Extracted catalog year (e.g., "2025")
  institutionName: text("institution_name"), // Detected institution if available
  processingStatus: text("processing_status").notNull().default("pending"), // pending, processing, completed, failed
  processingError: text("processing_error"), // Error message if processing failed
  metadata: jsonb("metadata"), // Additional metadata from parsing
});

// Worksheet analyses table - stores parsed analysis results (tenant-isolated)
export const worksheetAnalyses = pgTable("worksheet_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  worksheetUploadId: varchar("worksheet_upload_id").notNull().references(() => worksheetUploads.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  analyzedBy: varchar("analyzed_by").references(() => users.id), // Who performed/reviewed the analysis
  
  // Parsing Results
  parsedStudentInfo: jsonb("parsed_student_info"), // Extracted student information
  parsedRequirements: jsonb("parsed_requirements"), // Requirement sections and courses
  parsedCourses: jsonb("parsed_courses"), // Individual course enrollments found
  parsedProgress: jsonb("parsed_progress"), // Progress/completion status
  creditAnalysis: jsonb("credit_analysis"), // Credit hour analysis and conversions
  transferCredits: jsonb("transfer_credits"), // Transfer credit information
  waiversSubstitutions: jsonb("waivers_substitutions"), // Approved alterations/substitutions
  validationResults: jsonb("validation_results"), // Validation against current catalog
  mappingResults: jsonb("mapping_results"), // Course code mappings and equivalencies
  
  // Quality Metrics
  confidenceScore: decimal("confidence_score", { precision: 3, scale: 2 }), // 0.00-1.00 confidence in parsing
  reviewRequired: boolean("review_required").notNull().default(false), // Indicates human review needed
  reviewNotes: text("review_notes"), // Notes for human reviewers
  
  analyzedAt: timestamp("analyzed_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Requirement overrides table - tracks waivers, substitutions, and exceptions (tenant-isolated)
export const requirementOverrides = pgTable("requirement_overrides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  worksheetAnalysisId: varchar("worksheet_analysis_id").references(() => worksheetAnalyses.id),
  
  // Override Specification
  requirementType: text("requirement_type").notNull(), // The type of requirement being overridden
  originalRequirement: text("original_requirement").notNull(), // Original course/requirement code
  substituteRequirement: text("substitute_requirement"), // What it was substituted with (if applicable)
  overrideType: text("override_type").notNull(), // waiver, substitution, transfer_credit, alteration
  overrideReason: text("override_reason"), // Reason for the override
  
  // Approval Workflow
  requestedBy: varchar("requested_by").references(() => users.id), // Who requested the override
  approvedBy: varchar("approved_by").references(() => users.id), // Who approved this override
  approvalDate: timestamp("approval_date"),
  effectiveDate: timestamp("effective_date"),
  expirationDate: timestamp("expiration_date"), // If override has expiration
  
  // Credit Information
  creditValue: decimal("credit_value", { precision: 3, scale: 1 }), // Credit value if applicable
  
  // Administrative
  isActive: boolean("is_active").notNull().default(true),
  notes: text("notes"), // Additional notes about the override
  sourceDocument: text("source_document"), // Reference to source (worksheet filename, etc.)
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Create insert schemas for worksheet tables
// Updated worksheet upload schema
export const insertWorksheetUploadSchema = createInsertSchema(worksheetUploads).omit({
  id: true,
  uploadedAt: true,
});

// Updated worksheet analysis schema
export const insertWorksheetAnalysisSchema = createInsertSchema(worksheetAnalyses).omit({
  id: true,
  analyzedAt: true,
  updatedAt: true,
});

// Updated requirement override schema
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

// AI Guidance and Perplexity Integration Schemas

// Chat message schema
export const aiChatMessageSchema = z.object({
  role: z.enum(["system", "user", "assistant"]),
  content: z.string(),
  timestamp: z.date().optional(),
  citations: z.array(z.string()).optional(),
});

export type AiChatMessage = z.infer<typeof aiChatMessageSchema>;

// Course recommendation request schema
export const courseRecommendationRequestSchema = z.object({
  studentId: z.string(),
  major: z.string(),
  completedCourses: z.array(z.string()),
  remainingRequirements: z.array(z.string()),
  careerGoals: z.string().optional(),
  interests: z.array(z.string()).optional(),
});

export type CourseRecommendationRequest = z.infer<typeof courseRecommendationRequestSchema>;

// Career insight request schema
export const careerInsightRequestSchema = z.object({
  major: z.string(),
  degreeLevel: z.string(),
  location: z.string().optional(),
  specializations: z.array(z.string()).optional(),
});

export type CareerInsightRequest = z.infer<typeof careerInsightRequestSchema>;

// Academic research request schema
export const academicResearchRequestSchema = z.object({
  question: z.string(),
  context: z.object({
    major: z.string().optional(),
    degreeLevel: z.string().optional(),
    currentCourses: z.array(z.string()).optional(),
  }).optional(),
});

export type AcademicResearchRequest = z.infer<typeof academicResearchRequestSchema>;

// AI guidance session schema
export const aiGuidanceSessionSchema = z.object({
  studentId: z.string(),
  sessionType: z.enum(["course_recommendations", "career_insights", "academic_research", "general_chat"]),
  messages: z.array(aiChatMessageSchema),
  metadata: z.object({
    startTime: z.date(),
    endTime: z.date().optional(),
    tokensUsed: z.number().optional(),
    citationsCount: z.number().optional(),
  }).optional(),
});

export type AiGuidanceSession = z.infer<typeof aiGuidanceSessionSchema>;

// Course recommendation response types
export interface CourseRecommendation {
  courseCode: string;
  courseName: string;
  reason: string;
  priority: "high" | "medium" | "low";
  prerequisites: string[];
  careerRelevance: string;
  difficulty: string;
  citations: string[];
}

// Career insight response types
export interface CareerInsight {
  jobTitles: string[];
  averageSalary: string;
  jobGrowth: string;
  keySkills: string[];
  industryTrends: string;
  educationRequirements: string;
  citations: string[];
}

// Academic research response types
export interface AcademicResearchResponse {
  answer: string;
  citations: string[];
  relatedQuestions?: string[];
  confidence: "high" | "medium" | "low";
}

// ==================== JST (Joint Service Transcript) Extensions ====================

// Military branch enum
export type MilitaryBranch = "army" | "navy" | "air_force" | "marines" | "coast_guard" | "space_force";

export const militaryBranchSchema = z.enum([
  "army", "navy", "air_force", "marines", "coast_guard", "space_force"
]);

// Military Occupational Specialty (MOS) codes
export const mosCodeSchema = z.object({
  branch: militaryBranchSchema,
  code: z.string(), // e.g., "25B", "IT2", "3D1X2"
  title: z.string(), // e.g., "Information Technology Specialist"
  description: z.string().optional(),
});

export type MosCode = z.infer<typeof mosCodeSchema>;

// ACE (American Council on Education) credit recommendations
export const aceRecommendationSchema = z.object({
  courseTitle: z.string(),
  courseCode: z.string().optional(), // Military course code
  creditHours: z.number(),
  creditType: z.enum(["lower_division", "upper_division", "graduate", "vocational"]),
  subjectArea: z.string(), // e.g., "Computer Science", "Leadership", "Electronics"
  aceId: z.string().optional(), // ACE recommendation ID
  effectiveDate: z.string().optional(),
  expirationDate: z.string().optional(),
});

export type AceRecommendation = z.infer<typeof aceRecommendationSchema>;

// Military service information
export const militaryServiceSchema = z.object({
  branch: militaryBranchSchema,
  entryDate: z.string(), // ISO date string
  separationDate: z.string().optional(), // ISO date string
  rank: z.string().optional(), // Final rank achieved
  primaryMos: mosCodeSchema,
  secondaryMos: z.array(mosCodeSchema).default([]),
  serviceComponent: z.enum(["active_duty", "reserve", "national_guard"]).optional(),
  veteranStatus: z.boolean().default(false),
});

export type MilitaryService = z.infer<typeof militaryServiceSchema>;

// JST course record
export const jstCourseSchema = z.object({
  courseCode: z.string(), // Military course code
  courseTitle: z.string(),
  institutionName: z.string(), // Military training institution
  completionDate: z.string(), // ISO date string
  contactHours: z.number().optional(), // Training hours
  creditHours: z.number().optional(), // If already converted
  grade: z.string().optional(), // Pass/Fail, letter grade, etc.
  aceRecommendation: aceRecommendationSchema.optional(),
  branch: militaryBranchSchema,
  trainingLocation: z.string().optional(),
  certificationsEarned: z.array(z.string()).default([]),
});

export type JstCourse = z.infer<typeof jstCourseSchema>;

// Enhanced JST transcript analysis
export const jstAnalysisSchema = z.object({
  serviceMember: z.object({
    name: z.string(),
    serviceNumber: z.string().optional(), // SSN/Service Number (partially redacted)
    branch: militaryBranchSchema,
    entryDate: z.string().optional(),
    separationDate: z.string().optional(),
    finalRank: z.string().optional(),
  }),
  militaryEducation: z.array(jstCourseSchema),
  totalMilitaryCredits: z.number().optional(),
  aceRecommendedCredits: z.number().optional(),
  transferableCredits: z.number().optional(),
  majorCredits: z.object({
    lowerDivision: z.number().default(0),
    upperDivision: z.number().default(0),
    graduate: z.number().default(0),
    vocational: z.number().default(0),
  }).optional(),
  creditsBySubject: z.record(z.number()).optional(), // Subject area -> credit hours
  evaluationDate: z.string().optional(),
  evaluatedBy: z.string().optional(), // Institution/evaluator
});

export type JstAnalysis = z.infer<typeof jstAnalysisSchema>;

// JST upload request schema
export const jstUploadRequestSchema = z.object({
  studentId: z.string(),
  militaryService: militaryServiceSchema.optional(),
  jstText: z.string().optional(), // For text-based JST input
  autoCreateMilitaryCredits: z.boolean().default(true),
  autoApplyAceRecommendations: z.boolean().default(true),
  institutionTransferPolicy: z.object({
    maxMilitaryCredits: z.number().default(60),
    aceRecommendationsRequired: z.boolean().default(false),
    minimumContactHours: z.number().default(15), // Min hours for 1 credit
  }).optional(),
});

export type JstUploadRequest = z.infer<typeof jstUploadRequestSchema>;

// JST upload result
export const jstUploadResultSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  jstAnalysis: jstAnalysisSchema.optional(),
  creditEvaluation: z.object({
    totalMilitaryCredits: z.number(),
    aceRecommendedCredits: z.number(),
    transferableCredits: z.number(),
    nonTransferableCredits: z.number(),
    creditsBySubject: z.record(z.number()),
    warnings: z.array(z.string()).default([]),
    aceGaps: z.array(z.object({
      courseTitle: z.string(),
      reason: z.string(),
      suggestion: z.string().optional(),
    })).default([]),
  }).optional(),
  degreeApplications: z.array(z.object({
    requirementCategory: z.string(),
    coursesApplied: z.array(z.string()),
    creditsApplied: z.number(),
  })).default([]),
  nextSteps: z.array(z.string()).default([]),
  warnings: z.array(z.string()).default([]),
  errors: z.array(z.string()).default([]),
});

export type JstUploadResult = z.infer<typeof jstUploadResultSchema>;

// Military credit conversion mappings table (tenant-isolated)
export const militaryCreditMappings = pgTable("military_credit_mappings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Military Course Information
  branch: text("branch").notNull(), // Military branch
  militaryCourseCode: text("military_course_code").notNull(),
  militaryCourseTitle: text("military_course_title").notNull(),
  contactHours: integer("contact_hours").default(0),
  
  // Civilian Equivalent Mapping
  equivalentCourseId: varchar("equivalent_course_id").references(() => courses.id),
  equivalentCourseCode: text("equivalent_course_code"), // If no direct course match
  subjectArea: text("subject_area").notNull(), // General education category
  creditValue: decimal("credit_value", { precision: 3, scale: 1 }).notNull(),
  creditLevel: text("credit_level").notNull().default("lower_division"), // lower_division, upper_division, graduate
  
  // ACE Recommendation Info
  aceRecommended: boolean("ace_recommended").default(false),
  aceId: text("ace_id"), // ACE recommendation ID
  aceEffectiveDate: timestamp("ace_effective_date"),
  aceExpirationDate: timestamp("ace_expiration_date"),
  
  // Institution-specific settings
  acceptedByInstitution: boolean("accepted_by_institution").default(true),
  requiresAdditionalEvaluation: boolean("requires_additional_evaluation").default(false),
  notes: text("notes"), // Special notes about the mapping
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueMilitaryCourseMappingPerTenant: unique("unique_military_course_mapping_per_tenant")
      .on(table.tenantId, table.branch, table.militaryCourseCode),
  };
});

// Student military service records (tenant-isolated)
export const studentMilitaryRecords = pgTable("student_military_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Military Service Information
  branch: text("branch").notNull(),
  entryDate: timestamp("entry_date").notNull(),
  separationDate: timestamp("separation_date"),
  finalRank: text("final_rank"),
  primaryMos: text("primary_mos").notNull(),
  primaryMosTitle: text("primary_mos_title").notNull(),
  secondaryMos: text("secondary_mos").array().default([]),
  serviceComponent: text("service_component").default("active_duty"), // active_duty, reserve, national_guard
  
  // Education Benefits
  veteranStatus: boolean("veteran_status").default(false),
  giBillEligible: boolean("gi_bill_eligible").default(false),
  yellowRibbonEligible: boolean("yellow_ribbon_eligible").default(false),
  
  // JST Information
  jstUploaded: boolean("jst_uploaded").default(false),
  jstUploadDate: timestamp("jst_upload_date"),
  jstAnalysisData: jsonb("jst_analysis_data"), // Stores JstAnalysis
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueStudentMilitaryRecord: unique("unique_student_military_record")
      .on(table.tenantId, table.studentId),
  };
});

// Student military credits earned (tenant-isolated)
export const studentMilitaryCredits = pgTable("student_military_credits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  militaryRecordId: varchar("military_record_id").notNull().references(() => studentMilitaryRecords.id),
  
  // Military Course Information
  militaryCourseCode: text("military_course_code").notNull(),
  militaryCourseTitle: text("military_course_title").notNull(),
  completionDate: timestamp("completion_date").notNull(),
  contactHours: integer("contact_hours").default(0),
  institutionName: text("institution_name"), // Military training institution
  
  // Credit Evaluation
  creditMappingId: varchar("credit_mapping_id").references(() => militaryCreditMappings.id),
  evaluatedCreditValue: decimal("evaluated_credit_value", { precision: 3, scale: 1 }).notNull(),
  creditLevel: text("credit_level").notNull(), // lower_division, upper_division, graduate
  subjectArea: text("subject_area").notNull(),
  aceRecommended: boolean("ace_recommended").default(false),
  
  // Transfer Status
  acceptedForTransfer: boolean("accepted_for_transfer").default(true),
  appliedToDegree: boolean("applied_to_degree").default(false),
  degreeRequirementCategory: text("degree_requirement_category"), // Which requirement this satisfies
  
  // Administrative
  evaluatedBy: varchar("evaluated_by").references(() => users.id), // Registrar/advisor who evaluated
  evaluationDate: timestamp("evaluation_date").defaultNow(),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas for JST tables
export const insertMilitaryCreditMappingSchema = createInsertSchema(militaryCreditMappings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudentMilitaryRecordSchema = createInsertSchema(studentMilitaryRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudentMilitaryCreditSchema = createInsertSchema(studentMilitaryCredits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Type exports for JST tables
export type InsertMilitaryCreditMapping = z.infer<typeof insertMilitaryCreditMappingSchema>;
export type MilitaryCreditMapping = typeof militaryCreditMappings.$inferSelect;

export type InsertStudentMilitaryRecord = z.infer<typeof insertStudentMilitaryRecordSchema>;
export type StudentMilitaryRecord = typeof studentMilitaryRecords.$inferSelect;

export type InsertStudentMilitaryCredit = z.infer<typeof insertStudentMilitaryCreditSchema>;
export type StudentMilitaryCredit = typeof studentMilitaryCredits.$inferSelect;

// Enhanced transcript analysis that includes JST data
export interface EnhancedTranscriptAnalysis extends TranscriptAnalysis {
  jstAnalysis?: JstAnalysis;
  militaryCreditsEvaluated?: boolean;
  totalMilitaryCredits?: number;
  militaryCreditsTransferred?: number;
}
