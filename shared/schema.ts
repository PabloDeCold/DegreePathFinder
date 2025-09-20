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
  
  // Setup Wizard Tracking
  setupCompleted: boolean("setup_completed").notNull().default(false),
  setupCompletedAt: timestamp("setup_completed_at"),
  setupCompletedBy: varchar("setup_completed_by"),
  currentSetupStep: text("current_setup_step").default("welcome"), // welcome, details, branding, programs, admin, review
  setupProgress: jsonb("setup_progress").notNull().default({
    "welcome": false,
    "details": false,
    "branding": false,
    "programs": false,
    "admin": false,
    "review": false
  }),
  
  // Custom Branding Assets
  faviconUrl: text("favicon_url"),
  logoLightUrl: text("logo_light_url"), // Light theme logo
  logoDarkUrl: text("logo_dark_url"), // Dark theme logo
  customCss: text("custom_css"), // Custom CSS for advanced branding
  
  // Student ID Configuration
  studentIdFormat: text("student_id_format").default("YYYY-NNNNNN"), // Format pattern for student IDs
  studentIdPrefix: text("student_id_prefix"), // Optional prefix for student IDs
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Setup Wizard Progress Tracking - separate table for detailed wizard state
export const setupWizardProgress = pgTable("setup_wizard_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  institutionId: varchar("institution_id").notNull().references(() => institutions.id),
  
  // Step tracking
  currentStep: text("current_step").notNull().default("welcome"),
  completedSteps: text("completed_steps").array().notNull().default([]),
  stepData: jsonb("step_data").notNull().default({}), // Store form data for each step
  
  // Session and user tracking
  setupUserId: varchar("setup_user_id"), // User performing the setup
  sessionId: text("session_id"), // Track setup session
  
  // Timing
  startedAt: timestamp("started_at").defaultNow(),
  lastActivityAt: timestamp("last_activity_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  
  // Configuration snapshots
  brandingSnapshot: jsonb("branding_snapshot"), // Store branding config during setup
  programsSnapshot: jsonb("programs_snapshot"), // Store programs config during setup
  adminSnapshot: jsonb("admin_snapshot"), // Store admin config during setup
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueSetupPerInstitution: unique("unique_setup_per_institution").on(table.institutionId),
  };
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
  
  // Enhanced Course Features - NEW FIELDS FOR ADVANCED CATALOG
  tags: text("tags").array(), // Searchable tags for course discovery
  difficultyLevel: text("difficulty_level").default("intermediate"), // beginner, intermediate, advanced
  maxEnrollment: integer("max_enrollment").default(25), // Maximum class size
  availableSeats: integer("available_seats").default(25), // Currently available seats
  
  // Course Outcomes and Resources
  learningOutcomes: text("learning_outcomes").array(), // What students will learn
  syllabusUrl: text("syllabus_url"), // Link to course syllabus
  textbooks: jsonb("textbooks").default([]), // Required textbooks with ISBN, title, author
  
  // Course Schedule and Format
  meetingPattern: jsonb("meeting_pattern").default({}), // Days/times course meets
  deliveryMode: text("delivery_mode").default("in_person"), // in_person, online, hybrid
  location: text("location"), // Classroom/building location
  
  // Enhanced Prerequisites
  strongPrerequisites: text("strong_prerequisites").array(), // Must have these
  recommendedPrerequisites: text("recommended_prerequisites").array(), // Should have these
  concurrentEnrollment: text("concurrent_enrollment").array(), // Can take simultaneously
  
  // Course Attributes
  gradeType: text("grade_type").default("letter"), // letter, pass_fail, credit_no_credit
  repeatableCredits: integer("repeatable_credits").default(0), // Max credits if repeatable
  hasLabComponent: boolean("has_lab_component").default(false),
  hasFieldWork: boolean("has_field_work").default(false),
  isWritingIntensive: boolean("is_writing_intensive").default(false),
  isServiceLearning: boolean("is_service_learning").default(false),
  
  // Analytics and Metadata
  totalEnrollments: integer("total_enrollments").default(0), // Historical total
  averageGrade: decimal("average_grade", { precision: 3, scale: 2 }), // Historical average
  completionRate: decimal("completion_rate", { precision: 5, scale: 4 }), // Success rate
  lastReviewed: timestamp("last_reviewed"), // Last curriculum review date
  
  // Administrative
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueCourseCodePerTenant: unique("unique_course_code_per_tenant").on(table.tenantId, table.courseCode, table.catalogYear),
  };
});

// =============================================================================
// ADVANCED COURSE CATALOG MODELS - NEW ENTITIES FOR ENHANCED FEATURES
// =============================================================================

// Instructors table - faculty and staff who teach courses
export const instructors = pgTable("instructors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Personal Information
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  title: text("title"), // Professor, Associate Professor, Assistant Professor, Lecturer
  
  // Professional Information
  department: text("department").notNull(),
  officeLocation: text("office_location"),
  officeHours: jsonb("office_hours").default([]), // Array of day/time objects
  phoneNumber: text("phone_number"),
  biography: text("biography"),
  
  // Academic Credentials
  degrees: jsonb("degrees").default([]), // Array of degree objects
  specializations: text("specializations").array(),
  researchInterests: text("research_interests").array(),
  
  // Teaching Information
  coursesTeaching: text("courses_teaching").array(), // Current course codes
  maximumCourseLoad: integer("maximum_course_load").default(4),
  preferredSchedule: jsonb("preferred_schedule").default({}),
  
  // Contact and Availability
  isActive: boolean("is_active").notNull().default(true),
  availableForAdvising: boolean("available_for_advising").default(true),
  profileImageUrl: text("profile_image_url"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueEmailPerTenant: unique("unique_instructor_email_per_tenant").on(table.tenantId, table.email),
  };
});

// Course Sections - specific instances of courses with schedule and instructor
export const courseSections = pgTable("course_sections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  instructorId: varchar("instructor_id").references(() => instructors.id),
  
  // Section Identity
  sectionNumber: text("section_number").notNull(), // 001, 002, A, B, etc.
  crn: text("crn"), // Course Reference Number (if used by institution)
  
  // Enrollment Management
  maxEnrollment: integer("max_enrollment").notNull().default(25),
  currentEnrollment: integer("current_enrollment").notNull().default(0),
  waitlistSize: integer("waitlist_size").default(0),
  
  // Schedule Information
  semester: text("semester").notNull(), // Fall 2024, Spring 2025, etc.
  year: integer("year").notNull(),
  meetingPattern: jsonb("meeting_pattern").notNull(), // Days, times, frequency
  location: text("location"), // Room/building
  
  // Section Attributes
  deliveryMode: text("delivery_mode").default("in_person"), // in_person, online, hybrid
  specialNotes: text("special_notes"), // Section-specific notes
  prerequisites: text("prerequisites").array(), // Section-specific prerequisites
  
  // Status
  status: text("status").default("active"), // active, cancelled, full, waitlist_only
  registrationStatus: text("registration_status").default("open"), // open, closed, restricted
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueSectionPerCourse: unique("unique_section_per_course").on(table.courseId, table.sectionNumber, table.semester, table.year),
  };
});

// Course Statistics - analytics and historical data
export const courseStatistics = pgTable("course_statistics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  
  // Time Period
  academicTerm: text("academic_term").notNull(), // Fall 2024, Spring 2025
  year: integer("year").notNull(),
  
  // Enrollment Statistics
  totalSections: integer("total_sections").default(0),
  totalEnrollment: integer("total_enrollment").default(0),
  averageEnrollmentPerSection: decimal("avg_enrollment_per_section", { precision: 5, scale: 2 }),
  capacityUtilization: decimal("capacity_utilization", { precision: 5, scale: 4 }), // Percentage
  
  // Academic Performance
  gradeDistribution: jsonb("grade_distribution").default({}), // A, B, C, D, F counts
  averageGpa: decimal("average_gpa", { precision: 3, scale: 2 }),
  passRate: decimal("pass_rate", { precision: 5, scale: 4 }), // Percentage passing (A-D)
  withdrawalRate: decimal("withdrawal_rate", { precision: 5, scale: 4 }),
  
  // Instructor Performance
  averageInstructorRating: decimal("avg_instructor_rating", { precision: 3, scale: 2 }),
  instructorRatingCount: integer("instructor_rating_count").default(0),
  
  // Course Difficulty Metrics
  averageTimeToCompletion: decimal("avg_time_to_completion", { precision: 4, scale: 1 }), // weeks
  averageStudyHoursPerWeek: decimal("avg_study_hours_per_week", { precision: 4, scale: 1 }),
  difficultyRating: decimal("difficulty_rating", { precision: 3, scale: 2 }), // 1-5 scale
  
  // Metadata
  lastCalculated: timestamp("last_calculated").defaultNow(),
  sampleSize: integer("sample_size").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueStatsPerCourseTerm: unique("unique_stats_per_course_term").on(table.courseId, table.academicTerm, table.year),
  };
});

// Course Reviews - student feedback and ratings
export const courseReviews = pgTable("course_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  instructorId: varchar("instructor_id").references(() => instructors.id),
  sectionId: varchar("section_id").references(() => courseSections.id),
  
  // Review Content
  overallRating: integer("overall_rating").notNull(), // 1-5 stars
  difficultyRating: integer("difficulty_rating").notNull(), // 1-5 scale
  workloadRating: integer("workload_rating").notNull(), // 1-5 scale
  recommendationRating: integer("recommendation_rating").notNull(), // 1-5 scale
  
  // Written Reviews
  reviewText: text("review_text"),
  instructorFeedback: text("instructor_feedback"),
  courseworkFeedback: text("coursework_feedback"),
  
  // Context Information
  semesterTaken: text("semester_taken").notNull(),
  yearTaken: integer("year_taken").notNull(),
  gradeReceived: text("grade_received"),
  attendancePattern: text("attendance_pattern"), // regular, occasional, minimal
  
  // Review Metadata
  isVerifiedEnrollment: boolean("is_verified_enrollment").default(true),
  helpfulVotes: integer("helpful_votes").default(0),
  reportCount: integer("report_count").default(0),
  isAnonymous: boolean("is_anonymous").default(false),
  
  // Moderation
  isApproved: boolean("is_approved").default(true),
  moderatedBy: varchar("moderated_by").references(() => users.id),
  moderationNotes: text("moderation_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueReviewPerStudentCourse: unique("unique_review_per_student_course").on(table.studentId, table.courseId, table.semesterTaken, table.yearTaken),
  };
});

// Prerequisite Edges - explicit prerequisite relationships for graph analysis
export const prerequisiteEdges = pgTable("prerequisite_edges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Graph Relationship
  fromCourseId: varchar("from_course_id").notNull().references(() => courses.id), // Prerequisite course
  toCourseId: varchar("to_course_id").notNull().references(() => courses.id), // Course that requires prerequisite
  
  // Relationship Types
  relationshipType: text("relationship_type").notNull(), // prerequisite, corequisite, recommended
  strength: text("strength").default("required"), // required, recommended, suggested
  
  // Constraint Information
  minimumGrade: text("minimum_grade"), // Minimum grade required in prerequisite
  allowConcurrent: boolean("allow_concurrent").default(false), // Can be taken simultaneously
  
  // Conditional Logic
  isAlternative: boolean("is_alternative").default(false), // Part of "either/or" group
  alternativeGroup: text("alternative_group"), // Groups alternatives together
  conditions: jsonb("conditions").default({}), // Additional conditions (credit level, etc.)
  
  // Metadata
  catalogYear: text("catalog_year").notNull(),
  lastVerified: timestamp("last_verified").defaultNow(),
  isActive: boolean("is_active").notNull().default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniquePrereqEdge: unique("unique_prereq_edge").on(table.fromCourseId, table.toCourseId, table.relationshipType, table.catalogYear),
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

// Program Template System - Universal degree program templates

// Degree Program Templates table - pre-configured degree program templates
export const degreeProgramTemplates = pgTable("degree_program_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Template Identity
  code: text("code").notNull().unique(), // "AA-LIBERAL-ARTS", "BS-COMPUTER-SCIENCE", etc.
  name: text("name").notNull(), // "Associate of Arts - Liberal Arts"
  description: text("description").notNull(),
  
  // Academic Classification
  degreeLevel: text("degree_level").notNull(), // AA, AS, BA, BS, BFA, BSN, MA, MS, MEd, MBA, PhD, JD
  major: text("major").notNull(), // Computer Science, Business Administration, Liberal Arts
  concentration: text("concentration"), // Optional specialization
  
  // Template Configuration
  totalCreditsRequired: decimal("total_credits_required", { precision: 4, scale: 1 }).notNull(),
  academicSystem: text("academic_system").notNull().default("semester"), // semester, quarter, trimester
  creditSystem: text("credit_system").notNull().default("credit_hours"), // credit_hours, units
  
  // Template Structure - JSON specification of requirements
  requirementsSpec: jsonb("requirements_spec").notNull(), // Detailed requirement structure
  recommendedSequence: jsonb("recommended_sequence").notNull(), // Suggested course sequence by term
  
  // Template Metadata
  category: text("category").notNull(), // Liberal Arts, STEM, Business, Healthcare, etc.
  subcategory: text("subcategory"), // More specific categorization
  tags: text("tags").array().notNull().default([]), // Searchable tags
  difficulty: text("difficulty").notNull().default("standard"), // standard, accelerated, intensive
  duration: text("duration").notNull(), // "2 years", "4 years", "1.5 years"
  
  // Customization and Usage
  isPublic: boolean("is_public").notNull().default(true), // Available to all institutions
  customizable: boolean("customizable").notNull().default(true), // Can be modified by institutions
  usageCount: integer("usage_count").notNull().default(0), // Times this template has been used
  rating: decimal("rating", { precision: 2, scale: 1 }).default("0.0"), // Average rating from institutions
  
  // Accreditation and Standards
  accreditationBodies: text("accreditation_bodies").array().default([]), // ABET, AACSB, etc.
  industryStandards: text("industry_standards").array().default([]), // Industry requirements this meets
  transferFriendly: boolean("transfer_friendly").notNull().default(true), // Designed for credit transfer
  
  // Administrative
  createdBy: varchar("created_by").notNull().default("system"), // Who created this template
  isActive: boolean("is_active").notNull().default(true),
  version: integer("version").notNull().default(1),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Template Requirements - specific requirements within degree templates
export const templateRequirements = pgTable("template_requirements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id").notNull().references(() => degreeProgramTemplates.id),
  
  // Requirement Definition
  requirementType: text("requirement_type").notNull(), // core, elective, major, general_ed, clinical, practicum, capstone
  category: text("category").notNull(), // Core Courses, Major Electives, General Education, etc.
  title: text("title").notNull(), // "Core Computer Science Courses"
  description: text("description").notNull(),
  
  // Credit Configuration
  creditValueRequired: decimal("credit_value_required", { precision: 4, scale: 1 }).notNull(),
  creditSystem: text("credit_system").notNull().default("credit_hours"),
  
  // Course Selection Criteria
  requiredCourses: text("required_courses").array().default([]), // Specific course codes (if pre-defined)
  courseSubjects: text("course_subjects").array().default([]), // Subject areas (MATH, ENGL, etc.)
  courseLevels: text("course_levels").array().default([]), // Course levels (100, 200, 300, 400, graduate)
  
  // Constraints and Rules
  minGradeRequired: text("min_grade_required").default("D"), // Minimum grade to satisfy requirement
  maxCourses: integer("max_courses"), // Maximum number of courses for this requirement
  minCourses: integer("min_courses"), // Minimum number of courses required
  prerequisiteRequirements: text("prerequisite_requirements").array().default([]), // Other requirement IDs that must be completed first
  
  // Sequence and Timing
  sequenceOrder: integer("sequence_order").notNull(), // Order in which this should be completed
  recommendedTerms: text("recommended_terms").array().default([]), // When this should typically be taken
  isFlexible: boolean("is_flexible").notNull().default(true), // Can timing be adjusted
  
  // Special Attributes
  clinicalHours: integer("clinical_hours").default(0), // Required clinical hours
  labHours: integer("lab_hours").default(0), // Required lab hours
  internshipRequired: boolean("internship_required").notNull().default(false),
  capstoneRequired: boolean("capstone_required").notNull().default(false),
  
  // Administrative
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Template Courses - example courses that fit within template requirements
export const templateCourses = pgTable("template_courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id").notNull().references(() => degreeProgramTemplates.id),
  requirementId: varchar("requirement_id").references(() => templateRequirements.id), // Optional link to specific requirement
  
  // Course Identity
  courseCode: text("course_code").notNull(), // MATH101, ENGL200, CS350, etc.
  title: text("title").notNull(),
  description: text("description").notNull(),
  
  // Credit Information
  creditValue: decimal("credit_value", { precision: 3, scale: 1 }).notNull(),
  creditSystem: text("credit_system").notNull().default("credit_hours"),
  
  // Course Relationships
  prerequisites: text("prerequisites").array().default([]), // Course codes that are prerequisites
  corequisites: text("corequisites").array().default([]), // Courses taken simultaneously
  
  // Classification
  subject: text("subject").notNull(), // MATH, ENGL, CS, etc.
  level: integer("level").notNull(), // 100, 200, 300, 400, 500+
  courseType: text("course_type").notNull().default("standard"), // standard, lab, clinical, practicum, capstone
  
  // Special Requirements
  clinicalHours: integer("clinical_hours").default(0),
  labHours: integer("lab_hours").default(0),
  specialRequirements: text("special_requirements").array().default([]),
  
  // Sequencing Information
  recommendedTerm: integer("recommended_term"), // 1st semester, 2nd semester, etc.
  isRequired: boolean("is_required").notNull().default(true), // vs. optional/elective
  alternativeTo: text("alternative_to").array().default([]), // Course codes this can replace
  
  // Administrative
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Template Usage Tracking - analytics on template adoption and customization
export const templateUsageTracking = pgTable("template_usage_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id").notNull().references(() => degreeProgramTemplates.id),
  institutionId: varchar("institution_id").notNull().references(() => institutions.id),
  
  // Usage Details
  action: text("action").notNull(), // viewed, customized, applied, rated
  originalProgramId: varchar("original_program_id").references(() => degreePrograms.id), // Program created from template
  
  // Customization Tracking
  customizations: jsonb("customizations").default({}), // What changes were made to the template
  customizationLevel: text("customization_level").notNull().default("none"), // none, minor, moderate, major
  
  // Feedback and Rating
  rating: integer("rating"), // 1-5 star rating
  feedback: text("feedback"), // User feedback about the template
  
  // Session Information
  userId: varchar("user_id").references(() => users.id), // User who performed the action
  sessionData: jsonb("session_data").default({}), // Additional session context
  
  // Timing
  actionTimestamp: timestamp("action_timestamp").defaultNow(),
  sessionDuration: integer("session_duration"), // How long spent with template (seconds)
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => {
  return {
    templateInstitutionIndex: unique("template_institution_usage").on(table.templateId, table.institutionId),
  };
});

// Template Customizations - saved customized versions of templates by institution
export const templateCustomizations = pgTable("template_customizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id").notNull().references(() => degreeProgramTemplates.id),
  institutionId: varchar("institution_id").notNull().references(() => institutions.id),
  
  // Customization Identity
  name: text("name").notNull(), // Custom name for this variation
  description: text("description"), // Why this customization was made
  
  // Customized Structure
  customRequirementsSpec: jsonb("custom_requirements_spec").notNull(), // Modified requirements
  customRecommendedSequence: jsonb("custom_recommended_sequence").notNull(), // Modified sequence
  customizations: jsonb("customizations").notNull(), // Detailed list of changes made
  
  // Status and Usage
  isActive: boolean("is_active").notNull().default(true),
  appliedToProgramId: varchar("applied_to_program_id").references(() => degreePrograms.id), // If used to create a program
  
  // Administrative
  createdBy: varchar("created_by").notNull().references(() => users.id),
  lastModifiedBy: varchar("last_modified_by").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueCustomizationPerTemplate: unique("unique_customization_per_template").on(table.templateId, table.institutionId, table.name),
  };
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
  // Enhanced Course Features validation
  difficultyLevel: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  maxEnrollment: z.number().min(1).max(500).optional(),
  availableSeats: z.number().min(0).max(500).optional(),
  deliveryMode: z.enum(["in_person", "online", "hybrid"]).optional(),
  gradeType: z.enum(["letter", "pass_fail", "credit_no_credit"]).optional(),
  textbooks: z.array(z.object({
    isbn: z.string(),
    title: z.string(),
    author: z.string(),
    required: z.boolean(),
  })).optional(),
});

// =============================================================================
// ADVANCED COURSE CATALOG SCHEMAS - INSERT AND SELECT FOR NEW MODELS
// =============================================================================

// Instructor schemas
export const insertInstructorSchema = createInsertSchema(instructors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  title: z.enum(["Professor", "Associate Professor", "Assistant Professor", "Lecturer", "Instructor", "Adjunct", "Teaching Assistant"]).optional(),
  maximumCourseLoad: z.number().min(1).max(10).optional(),
  degrees: z.array(z.object({
    degree: z.string(),
    field: z.string(),
    institution: z.string(),
    year: z.number(),
  })).optional(),
  officeHours: z.array(z.object({
    day: z.string(),
    startTime: z.string(),
    endTime: z.string(),
    location: z.string().optional(),
  })).optional(),
});

// Course Section schemas
export const insertCourseSectionSchema = createInsertSchema(courseSections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  maxEnrollment: z.number().min(1).max(500),
  currentEnrollment: z.number().min(0),
  deliveryMode: z.enum(["in_person", "online", "hybrid"]).optional(),
  status: z.enum(["active", "cancelled", "full", "waitlist_only"]).optional(),
  registrationStatus: z.enum(["open", "closed", "restricted"]).optional(),
  meetingPattern: z.object({
    days: z.array(z.string()),
    startTime: z.string(),
    endTime: z.string(),
    frequency: z.enum(["weekly", "biweekly", "monthly"]).optional(),
  }),
});

// Course Statistics schemas
export const insertCourseStatisticsSchema = createInsertSchema(courseStatistics).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastCalculated: true,
}).extend({
  gradeDistribution: z.object({
    A: z.number().min(0),
    B: z.number().min(0),
    C: z.number().min(0),
    D: z.number().min(0),
    F: z.number().min(0),
    W: z.number().min(0).optional(), // Withdrawals
    I: z.number().min(0).optional(), // Incompletes
  }),
  averageGpa: z.number().min(0).max(4.0).optional(),
  difficultyRating: z.number().min(1).max(5).optional(),
  sampleSize: z.number().min(0),
});

// Course Review schemas
export const insertCourseReviewSchema = createInsertSchema(courseReviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  helpfulVotes: true,
  reportCount: true,
}).extend({
  overallRating: z.number().min(1).max(5),
  difficultyRating: z.number().min(1).max(5),
  workloadRating: z.number().min(1).max(5),
  recommendationRating: z.number().min(1).max(5),
  reviewText: z.string().min(10).max(2000).optional(),
  gradeReceived: z.enum(["A", "B", "C", "D", "F", "W", "I", "P", "NP"]).optional(),
  attendancePattern: z.enum(["regular", "occasional", "minimal"]).optional(),
});

// Prerequisite Edge schemas
export const insertPrerequisiteEdgeSchema = createInsertSchema(prerequisiteEdges).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastVerified: true,
}).extend({
  relationshipType: z.enum(["prerequisite", "corequisite", "recommended"]),
  strength: z.enum(["required", "recommended", "suggested"]).optional(),
  minimumGrade: z.enum(["A", "B", "C", "D"]).optional(),
  conditions: z.object({
    creditLevel: z.enum(["lower", "upper", "graduate"]).optional(),
    minCreditsCompleted: z.number().optional(),
    majorRestriction: z.array(z.string()).optional(),
  }).optional(),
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

// =============================================================================
// COLLABORATIVE LEARNING SYSTEM TABLES - INSTRUCTOR RATINGS & STUDY GROUPS
// =============================================================================

// Instructor Ratings - focused on teaching performance across all courses
export const instructorRatings = pgTable("instructor_ratings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  instructorId: varchar("instructor_id").notNull().references(() => instructors.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  courseId: varchar("course_id").references(() => courses.id), // Optional - can be general instructor rating
  sectionId: varchar("section_id").references(() => courseSections.id),
  
  // Teaching Quality Ratings
  overallTeachingRating: integer("overall_teaching_rating").notNull(), // 1-5 stars
  clarityRating: integer("clarity_rating").notNull(), // How clearly material is explained
  organizationRating: integer("organization_rating").notNull(), // Course organization and structure
  availabilityRating: integer("availability_rating").notNull(), // Office hours, responsiveness
  fairnessRating: integer("fairness_rating").notNull(), // Grading fairness, exam difficulty
  engagementRating: integer("engagement_rating").notNull(), // Class engagement, enthusiasm
  
  // Written Feedback
  teachingStrengths: text("teaching_strengths"), // What the instructor does well
  improvementAreas: text("improvement_areas"), // Areas for improvement
  additionalComments: text("additional_comments"), // General comments
  
  // Context Information
  semesterTaken: text("semester_taken").notNull(),
  yearTaken: integer("year_taken").notNull(),
  finalGrade: text("final_grade"), // Final grade received
  attendanceRate: text("attendance_rate").default("regular"), // regular, occasional, minimal
  
  // Rating Metadata
  isVerifiedEnrollment: boolean("is_verified_enrollment").default(true),
  helpfulVotes: integer("helpful_votes").default(0),
  reportCount: integer("report_count").default(0),
  isAnonymous: boolean("is_anonymous").default(true),
  
  // Moderation
  isApproved: boolean("is_approved").default(true),
  moderatedBy: varchar("moderated_by").references(() => users.id),
  moderationNotes: text("moderation_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueRatingPerStudentInstructor: unique("unique_rating_per_student_instructor").on(table.studentId, table.instructorId, table.semesterTaken, table.yearTaken),
  };
});

// Study Groups - collaborative learning groups formed around specific courses
export const studyGroups = pgTable("study_groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  createdBy: varchar("created_by").notNull().references(() => students.id),
  
  // Group Identity
  name: text("name").notNull(), // "CS101 Study Squad", "Calculus II Warriors"
  description: text("description"), // Group purpose and goals
  
  // Group Configuration
  maxMembers: integer("max_members").notNull().default(8),
  currentMembers: integer("current_members").notNull().default(1),
  isPublic: boolean("is_public").notNull().default(true), // Public groups can be discovered
  requiresApproval: boolean("requires_approval").default(false), // Auto-join vs approval required
  
  // Meeting Information
  preferredMeetingTimes: jsonb("preferred_meeting_times").default([]), // Array of day/time preferences
  meetingLocation: text("meeting_location"), // On-campus location or "Online"
  meetingFrequency: text("meeting_frequency").default("weekly"), // weekly, biweekly, as_needed
  
  // Study Preferences
  studyStyle: text("study_style").array().default([]), // collaborative, competitive, supportive, intensive
  targetGrades: text("target_grades").array().default([]), // A, B, pass - goal setting
  studyTopics: text("study_topics").array().default([]), // Specific areas of focus
  
  // Group Status
  status: text("status").default("active"), // active, inactive, completed, disbanded
  semester: text("semester").notNull(), // Which semester this group is for
  year: integer("year").notNull(),
  
  // Communication
  chatRoomId: varchar("chat_room_id"), // Link to chat system if implemented
  lastActivity: timestamp("last_activity").defaultNow(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueGroupNamePerCourse: unique("unique_group_name_per_course").on(table.courseId, table.name, table.semester, table.year),
  };
});

// Study Group Members - membership tracking with roles and status
export const studyGroupMembers = pgTable("study_group_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  groupId: varchar("group_id").notNull().references(() => studyGroups.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Membership Role
  role: text("role").notNull().default("member"), // creator, moderator, member
  
  // Membership Status
  status: text("status").notNull().default("active"), // active, inactive, banned, pending_approval
  invitedBy: varchar("invited_by").references(() => students.id), // Who invited this member
  
  // Member Preferences
  strengths: text("strengths").array().default([]), // Subject areas they're strong in
  needsHelpWith: text("needs_help_with").array().default([]), // Areas where they need support
  availableTimes: jsonb("available_times").default([]), // When they can meet
  canTutor: boolean("can_tutor").default(false), // Willing to help others
  preferredCommunication: text("preferred_communication").array().default([]), // in_person, online, text, video
  
  // Activity Tracking
  contributionScore: integer("contribution_score").default(0), // Points for participation
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  joinedAt: timestamp("joined_at").defaultNow(),
  leftAt: timestamp("left_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueMemberPerGroup: unique("unique_member_per_group").on(table.groupId, table.studentId),
  };
});

// Study Sessions - scheduled study meetings and events
export const studySessions = pgTable("study_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  groupId: varchar("group_id").notNull().references(() => studyGroups.id),
  organizedBy: varchar("organized_by").notNull().references(() => students.id),
  
  // Session Details
  title: text("title").notNull(), // "Midterm Review Session", "Chapter 5 Study Group"
  description: text("description"),
  sessionType: text("session_type").default("study"), // study, review, exam_prep, project_work, discussion
  
  // Scheduling
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  location: text("location").notNull(), // Room number or "Online"
  maxAttendees: integer("max_attendees").default(20),
  
  // Session Content
  topics: text("topics").array().default([]), // Topics to cover
  materials: text("materials").array().default([]), // Required materials/textbooks
  agenda: text("agenda"), // Session agenda
  
  // Status and Coordination
  status: text("status").default("scheduled"), // scheduled, in_progress, completed, cancelled
  isRecurring: boolean("is_recurring").default(false),
  recurringPattern: jsonb("recurring_pattern"), // For recurring sessions
  
  // Results
  attendanceCount: integer("attendance_count").default(0),
  sessionNotes: text("session_notes"), // Post-session summary
  effectiveness: integer("effectiveness").default(0), // 1-5 rating from attendees
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Study Session Attendance - tracking who attended which sessions
export const studySessionAttendance = pgTable("study_session_attendance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  sessionId: varchar("session_id").notNull().references(() => studySessions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Attendance Details
  rsvpStatus: text("rsvp_status").default("maybe"), // yes, no, maybe
  actualAttendance: boolean("actual_attendance").default(false),
  arrivalTime: timestamp("arrival_time"),
  departureTime: timestamp("departure_time"),
  
  // Participation
  participationLevel: integer("participation_level").default(3), // 1-5 scale
  contributionNotes: text("contribution_notes"), // What they contributed
  helpedOthers: boolean("helped_others").default(false),
  receivedHelp: boolean("received_help").default(false),
  
  // Feedback
  sessionRating: integer("session_rating"), // 1-5 rating of session effectiveness
  feedback: text("feedback"), // Comments about the session
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueAttendanceRecord: unique("unique_attendance_record").on(table.sessionId, table.studentId),
  };
});

// Review Interactions - track helpful votes and reports for community moderation
export const reviewInteractions = pgTable("review_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  reviewId: varchar("review_id").notNull(), // Can be course review or instructor rating
  reviewType: text("review_type").notNull(), // "course_review" or "instructor_rating"
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Interaction Type
  interactionType: text("interaction_type").notNull(), // helpful, not_helpful, report, flag
  reportReason: text("report_reason"), // inappropriate, spam, fake, offensive
  reportDetails: text("report_details"), // Additional details for reports
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => {
  return {
    uniqueInteractionPerReview: unique("unique_interaction_per_review").on(table.reviewId, table.studentId, table.interactionType),
  };
});

// =============================================================================
// COLLABORATIVE LEARNING SCHEMAS - INSERT AND SELECT SCHEMAS
// =============================================================================

// Instructor Rating schemas
export const insertInstructorRatingSchema = createInsertSchema(instructorRatings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  helpfulVotes: true,
  reportCount: true,
}).extend({
  overallTeachingRating: z.number().min(1).max(5),
  clarityRating: z.number().min(1).max(5),
  organizationRating: z.number().min(1).max(5),
  availabilityRating: z.number().min(1).max(5),
  fairnessRating: z.number().min(1).max(5),
  engagementRating: z.number().min(1).max(5),
  teachingStrengths: z.string().min(10).max(1000).optional(),
  improvementAreas: z.string().min(10).max(1000).optional(),
  additionalComments: z.string().min(10).max(2000).optional(),
  finalGrade: z.enum(["A", "B", "C", "D", "F", "W", "I", "P", "NP"]).optional(),
  attendanceRate: z.enum(["regular", "occasional", "minimal"]).optional(),
});

// Study Group schemas
export const insertStudyGroupSchema = createInsertSchema(studyGroups).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  currentMembers: true,
  lastActivity: true,
}).extend({
  maxMembers: z.number().min(2).max(20).default(8),
  studyStyle: z.array(z.enum(["collaborative", "competitive", "supportive", "intensive", "casual"])).default([]),
  targetGrades: z.array(z.enum(["A", "B", "C", "pass"])).default([]),
  meetingFrequency: z.enum(["daily", "weekly", "biweekly", "monthly", "as_needed"]).default("weekly"),
  preferredMeetingTimes: z.array(z.object({
    day: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]),
    startTime: z.string(),
    endTime: z.string(),
  })).default([]),
});

// Study Group Member schemas
export const insertStudyGroupMemberSchema = createInsertSchema(studyGroupMembers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  joinedAt: true,
  contributionScore: true,
  lastActiveAt: true,
}).extend({
  role: z.enum(["creator", "moderator", "member"]).default("member"),
  status: z.enum(["active", "inactive", "banned", "pending_approval"]).default("active"),
  strengths: z.array(z.string()).default([]),
  needsHelpWith: z.array(z.string()).default([]),
  preferredCommunication: z.array(z.enum(["in_person", "online", "text", "video", "email"])).default([]),
  availableTimes: z.array(z.object({
    day: z.string(),
    startTime: z.string(),
    endTime: z.string(),
  })).default([]),
});

// Study Session schemas
export const insertStudySessionSchema = createInsertSchema(studySessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  attendanceCount: true,
}).extend({
  sessionType: z.enum(["study", "review", "exam_prep", "project_work", "discussion", "tutoring"]).default("study"),
  status: z.enum(["scheduled", "in_progress", "completed", "cancelled"]).default("scheduled"),
  maxAttendees: z.number().min(2).max(50).default(20),
  topics: z.array(z.string()).default([]),
  materials: z.array(z.string()).default([]),
});

// Study Session Attendance schemas
export const insertStudySessionAttendanceSchema = createInsertSchema(studySessionAttendance).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  rsvpStatus: z.enum(["yes", "no", "maybe"]).default("maybe"),
  participationLevel: z.number().min(1).max(5).default(3),
  sessionRating: z.number().min(1).max(5).optional(),
});

// Review Interaction schemas
export const insertReviewInteractionSchema = createInsertSchema(reviewInteractions).omit({
  id: true,
  createdAt: true,
}).extend({
  reviewType: z.enum(["course_review", "instructor_rating"]),
  interactionType: z.enum(["helpful", "not_helpful", "report", "flag"]),
  reportReason: z.enum(["inappropriate", "spam", "fake", "offensive", "harassment", "other"]).optional(),
});

// =============================================================================
// ADVANCED COURSE CATALOG TYPES - NEW MODELS FOR ENHANCED FEATURES
// =============================================================================

// Instructor types
export type Instructor = typeof instructors.$inferSelect;
export type InsertInstructor = z.infer<typeof insertInstructorSchema>;

// Course Section types
export type CourseSection = typeof courseSections.$inferSelect;
export type InsertCourseSection = z.infer<typeof insertCourseSectionSchema>;

// Course Statistics types
export type CourseStatistics = typeof courseStatistics.$inferSelect;
export type InsertCourseStatistics = z.infer<typeof insertCourseStatisticsSchema>;

// Course Review types
export type CourseReview = typeof courseReviews.$inferSelect;
export type InsertCourseReview = z.infer<typeof insertCourseReviewSchema>;

// Prerequisite Edge types
export type PrerequisiteEdge = typeof prerequisiteEdges.$inferSelect;
export type InsertPrerequisiteEdge = z.infer<typeof insertPrerequisiteEdgeSchema>;

// =============================================================================
// COLLABORATIVE LEARNING TYPES - NEW COLLABORATIVE FEATURES
// =============================================================================

// Instructor Rating types
export type InstructorRating = typeof instructorRatings.$inferSelect;
export type InsertInstructorRating = z.infer<typeof insertInstructorRatingSchema>;

// Study Group types
export type StudyGroup = typeof studyGroups.$inferSelect;
export type InsertStudyGroup = z.infer<typeof insertStudyGroupSchema>;

// Study Group Member types
export type StudyGroupMember = typeof studyGroupMembers.$inferSelect;
export type InsertStudyGroupMember = z.infer<typeof insertStudyGroupMemberSchema>;

// Study Session types
export type StudySession = typeof studySessions.$inferSelect;
export type InsertStudySession = z.infer<typeof insertStudySessionSchema>;

// Study Session Attendance types
export type StudySessionAttendance = typeof studySessionAttendance.$inferSelect;
export type InsertStudySessionAttendance = z.infer<typeof insertStudySessionAttendanceSchema>;

// Review Interaction types
export type ReviewInteraction = typeof reviewInteractions.$inferSelect;
export type InsertReviewInteraction = z.infer<typeof insertReviewInteractionSchema>;

// Complex types for enhanced course catalog features
export interface EnhancedCourseDetails extends Course {
  instructor?: Instructor;
  sections: CourseSection[];
  statistics?: CourseStatistics;
  reviews: CourseReview[];
  prerequisitesCourses?: Course[]; // Resolved prerequisite course objects
  averageRating?: number;
  totalReviews: number;
  enrollmentTrends?: Array<{
    term: string;
    enrollment: number;
    capacity: number;
  }>;
}

export interface CourseSearchFilters {
  query?: string;
  departments?: string[];
  levels?: string[];
  tags?: string[];
  difficultyLevels?: ("beginner" | "intermediate" | "advanced")[];
  deliveryModes?: ("in_person" | "online" | "hybrid")[];
  creditRange?: {
    min: number;
    max: number;
  };
  availableSeatsOnly?: boolean;
  hasLabComponent?: boolean;
  isWritingIntensive?: boolean;
  instructorId?: string;
  catalogYear?: string;
  minRating?: number;
}

export interface CourseSearchResult {
  courses: EnhancedCourseDetails[];
  totalCount: number;
  facets: {
    departments: Array<{ name: string; count: number }>;
    levels: Array<{ name: string; count: number }>;
    tags: Array<{ name: string; count: number }>;
    difficultyLevels: Array<{ name: string; count: number }>;
    deliveryModes: Array<{ name: string; count: number }>;
  };
}

export interface CourseAutocompleteResult {
  courses: Array<{
    id: string;
    courseCode: string;
    title: string;
    department: string;
    creditValue: string;
    difficultyLevel: string;
  }>;
}

export interface PrerequisiteGraph {
  nodes: Array<{
    courseId: string;
    courseCode: string;
    title: string;
    level: number; // Depth in prerequisite chain
  }>;
  edges: Array<{
    fromCourseId: string;
    toCourseId: string;
    relationshipType: string;
    strength: string;
    minimumGrade?: string;
  }>;
}

export interface CourseAnalytics {
  courseId: string;
  enrollmentStats: {
    totalEnrollments: number;
    averageEnrollmentPerTerm: number;
    enrollmentTrend: "increasing" | "decreasing" | "stable";
  };
  performanceStats: {
    averageGpa: number;
    passRate: number;
    withdrawalRate: number;
    gradeDistribution: Record<string, number>;
  };
  reviewStats: {
    totalReviews: number;
    averageRating: number;
    averageDifficulty: number;
    averageWorkload: number;
    recommendationRate: number;
  };
  instructorStats?: {
    instructorName: string;
    averageRating: number;
    totalRatings: number;
  };
}

export interface InstructorDetails extends Instructor {
  currentCourses: Course[];
  totalStudentsTeaching: number;
  averageRating?: number;
  totalRatings: number;
  upcomingSections: CourseSection[];
}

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

// ============================================================================================
// DEGREE PROGRESS VISUALIZATION TYPES
// ============================================================================================

export interface DegreeProgressVisualization {
  studentId: string;
  tenantId: string;
  student: Student;
  progress: StudentProgress;
  visualizationData: {
    progressChart: ProgressChartData;
    requirementBreakdown: RequirementBreakdownData;
    timeline: TimelineData;
    achievements: AchievementVisualizationData;
    riskFactors: RiskAnalysisData;
  };
  lastUpdated: string;
}

export interface ProgressChartData {
  overall: {
    percentage: number;
    creditsEarned: number;
    creditsRequired: number;
    creditsRemaining: number;
  };
  categories: Array<{
    id: string;
    name: string;
    percentage: number;
    creditsEarned: number;
    creditsRequired: number;
    status: 'completed' | 'in_progress' | 'not_started' | 'at_risk';
    color: string;
  }>;
  gpaProgression: Array<{
    term: string;
    gpa: number;
    cumulativeGpa: number;
    creditsEarned: number;
  }>;
}

export interface RequirementBreakdownData {
  majorRequirements: CategoryProgress;
  generalEducation: CategoryProgress;
  electives: CategoryProgress;
  specialRequirements?: CategoryProgress[];
}

export interface CategoryProgress {
  id: string;
  name: string;
  description?: string;
  creditsRequired: number;
  creditsEarned: number;
  creditsInProgress: number;
  courses: {
    completed: CourseProgress[];
    inProgress: CourseProgress[];
    planned: CourseProgress[];
    available: CourseProgress[];
  };
  subCategories?: CategoryProgress[];
  status: 'completed' | 'in_progress' | 'not_started' | 'at_risk';
  priority: 'high' | 'medium' | 'low';
}

export interface CourseProgress {
  courseId: string;
  courseCode: string;
  title: string;
  creditHours: number;
  grade?: string;
  gradePoints?: number;
  semester?: string;
  year?: number;
  status: 'completed' | 'in_progress' | 'planned' | 'available' | 'failed' | 'dropped';
  transferCredit: boolean;
  meetsRequirements: string[]; // IDs of requirements this course satisfies
}

export interface TimelineData {
  currentTerm: {
    name: string;
    year: number;
    isActive: boolean;
  };
  completedTerms: Array<{
    name: string;
    year: number;
    courses: CourseProgress[];
    gpa: number;
    creditsEarned: number;
  }>;
  plannedTerms: Array<{
    name: string;
    year: number;
    courses: CourseProgress[];
    estimatedGpa?: number;
    creditsPlanned: number;
  }>;
  milestones: Array<{
    id: string;
    name: string;
    description: string;
    targetDate: string;
    completed: boolean;
    completedDate?: string;
    type: 'academic' | 'administrative' | 'achievement' | 'deadline';
  }>;
}

export interface AchievementVisualizationData {
  level: number;
  xp: number;
  xpToNextLevel: number;
  totalXp: number;
  streakDays: number;
  recentAchievements: Array<{
    achievement: Achievement;
    unlockedAt: string;
    isNew: boolean;
  }>;
  progressTowards: Array<{
    achievement: Achievement;
    progress: number;
    maxProgress: number;
    description: string;
  }>;
  statistics: {
    totalAchievements: number;
    rareAchievements: number;
    categoryBreakdown: Record<string, number>;
  };
}

export interface RiskAnalysisData {
  overallRiskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskFactors: Array<{
    id: string;
    category: 'academic' | 'scheduling' | 'prerequisite' | 'graduation' | 'financial';
    severity: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    description: string;
    impact: string;
    recommendations: string[];
    dueDate?: string;
  }>;
  predictions: {
    graduationOnTime: {
      probability: number;
      confidence: 'low' | 'medium' | 'high';
      factors: string[];
    };
    gpaProjection: {
      estimatedFinalGpa: number;
      confidence: 'low' | 'medium' | 'high';
      trajectory: 'improving' | 'stable' | 'declining';
    };
  };
}

export interface VisualizationSettings {
  studentId: string;
  tenantId: string;
  preferences: {
    defaultView: 'overview' | 'detailed' | 'timeline' | 'achievements';
    showGamification: boolean;
    showRiskAnalysis: boolean;
    colorScheme: 'default' | 'colorblind' | 'high_contrast';
    chartType: 'donut' | 'bar' | 'progress_rings';
  };
  notifications: {
    enableProgressAlerts: boolean;
    enableMilestoneReminders: boolean;
    enableRiskWarnings: boolean;
    emailFrequency: 'none' | 'daily' | 'weekly' | 'monthly';
  };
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

// Smart course recommendations request schema
export const smartCourseRecommendationsRequestSchema = z.object({
  studentId: z.string(),
  context: z.object({
    major: z.string(),
    degreeLevel: z.string(),
    completedCourses: z.array(z.string()).optional(),
    currentCourses: z.array(z.string()).optional(),
    gpa: z.number().optional(),
    remainingRequirements: z.array(z.string()).optional(),
    preferredSemester: z.string().optional(), // "Fall 2024", "Spring 2025"
    maxCourses: z.number().default(6), // limit recommendations
  }),
});

export type SmartCourseRecommendationsRequest = z.infer<typeof smartCourseRecommendationsRequestSchema>;

// Course sequence plan request schema
export const courseSequenceRequestSchema = z.object({
  studentId: z.string(),
  context: z.object({
    major: z.string(),
    degreeLevel: z.string(),
    completedCourses: z.array(z.string()).optional(),
    remainingCourses: z.array(z.string()).optional(),
    targetGraduation: z.string().optional(), // "Spring 2028"
    maxCreditsPerSemester: z.number().default(18),
    minCreditsPerSemester: z.number().default(12),
    preferredSchedule: z.enum(["accelerated", "standard", "relaxed"]).default("standard"),
  }),
});

export type CourseSequenceRequest = z.infer<typeof courseSequenceRequestSchema>;

// Course risk assessment request schema
export const courseRiskAssessmentRequestSchema = z.object({
  studentId: z.string(),
  courseId: z.string(),
  context: z.object({
    gpa: z.number().optional(),
    completedCourses: z.array(z.string()).optional(),
    major: z.string().optional(),
    studyHoursPerWeek: z.number().optional(),
  }),
});

export type CourseRiskAssessmentRequest = z.infer<typeof courseRiskAssessmentRequestSchema>;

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

// Enhanced AI course recommendation with risk assessment
export interface SmartCourseRecommendation extends CourseRecommendation {
  successProbability: number; // 0-100 percentage
  riskLevel: "low" | "medium" | "high";
  difficultyScore: number; // 1-10 scale
  workloadEstimate: "light" | "moderate" | "heavy";
  preparationAdvice: string[];
  studyTimeEstimate: number; // hours per week
  optimalSemester: string; // "Fall 2024", "Spring 2025", etc.
  alternativeCourses: string[]; // course codes for alternatives
}

// Course sequencing plan
export interface CourseSequencePlan {
  studentId: string;
  totalSemesters: number;
  estimatedGraduation: string;
  semesters: SequencedSemester[];
  recommendations: string[];
  warnings: string[];
  totalCredits: number;
  averageCreditLoad: number;
}

export interface SequencedSemester {
  id: string;
  term: string; // "Fall 2024", "Spring 2025"
  year: number;
  season: "fall" | "spring" | "summer";
  courses: SequencedCourse[];
  totalCredits: number;
  difficultyScore: number; // 1-10 weighted average
  workloadBalance: "light" | "balanced" | "heavy";
  notes: string[];
}

export interface SequencedCourse {
  courseCode: string;
  courseName: string;
  credits: number;
  difficultyScore: number;
  isRequired: boolean;
  requirementCategory: string; // "Core", "Major", "Elective", etc.
  prerequisites: string[];
  reason: string; // why this course is placed in this semester
}

// Risk assessment for individual courses
export interface CourseRiskAssessment {
  courseCode: string;
  studentId: string;
  successProbability: number; // 0-100
  riskLevel: "low" | "medium" | "high";
  riskFactors: RiskFactor[];
  mitigationStrategies: string[];
  studyRecommendations: string[];
  timeCommitment: number; // estimated hours per week
  similarCoursesPerformance: {
    averageGrade: string;
    completionRate: number;
  };
  prerequisites: {
    completed: string[];
    missing: string[];
    weak: string[]; // completed but with low grades
  };
}

export interface RiskFactor {
  factor: string;
  impact: "low" | "medium" | "high";
  description: string;
  weight: number; // 0-1 contribution to overall risk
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

// =============================================================================
// AUTHENTICATION & AUTHORIZATION SCHEMAS
// =============================================================================

// JWT token payloads and validation schemas
export const jwtPayloadSchema = z.object({
  userId: z.string().uuid(),
  tenantId: z.string().uuid(),
  role: z.enum(["student", "advisor", "registrar", "admin"]),
  studentId: z.string().optional(), // Only present for student users
  permissions: z.array(z.string()).default([]),
  iat: z.number(),
  exp: z.number(),
  jti: z.string().optional(), // JWT ID for token revocation
});

export const authTokenSchema = z.object({
  token: z.string(),
  refreshToken: z.string().optional(),
  expiresIn: z.number(), // Seconds until expiration
  tokenType: z.literal("Bearer").default("Bearer"),
});

// User login/authentication request schemas
export const loginRequestSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  tenantShortName: z.string().optional(), // For multi-tenant login
  rememberMe: z.boolean().default(false),
});

export const refreshTokenRequestSchema = z.object({
  refreshToken: z.string(),
});

export const logoutRequestSchema = z.object({
  token: z.string().optional(),
  logoutAll: z.boolean().default(false), // Logout from all devices
});

// RBAC Permission system
export const rolePermissions = {
  student: [
    'read:own_transcript',
    'read:own_courses', 
    'read:own_audit',
    'read:own_profile',
    'upload:own_transcript',
    'upload:own_jst',
    'create:own_plan',
    'read:own_plan',
    'update:own_plan'
  ],
  advisor: [
    'read:assigned_students',
    'read:student_transcripts',
    'read:student_audits', 
    'read:student_profiles',
    'update:student_plans',
    'create:academic_notes',
    'read:degree_requirements',
    'approve:course_substitutions'
  ],
  registrar: [
    'read:all_students',
    'read:all_transcripts',
    'create:courses',
    'update:courses',
    'read:all_audits',
    'approve:credit_transfers',
    'manage:degree_requirements',
    'process:transcript_uploads',
    'process:jst_uploads'
  ],
  admin: [
    'manage:users',
    'manage:roles',
    'read:system_logs',
    'manage:tenant_settings',
    'manage:degree_programs',
    'backup:data',
    'manage:integrations'
  ]
} as const;

export const permissionSchema = z.enum([
  'read:own_transcript',
  'read:own_courses', 
  'read:own_audit',
  'read:own_profile',
  'upload:own_transcript',
  'upload:own_jst',
  'create:own_plan',
  'read:own_plan',
  'update:own_plan',
  'read:assigned_students',
  'read:student_transcripts',
  'read:student_audits',
  'read:student_profiles',
  'update:student_plans',
  'create:academic_notes',
  'read:degree_requirements',
  'approve:course_substitutions',
  'read:all_students',
  'read:all_transcripts',
  'create:courses',
  'update:courses',
  'read:all_audits',
  'approve:credit_transfers',
  'manage:degree_requirements',
  'process:transcript_uploads',
  'process:jst_uploads',
  'manage:users',
  'manage:roles',
  'read:system_logs',
  'manage:tenant_settings',
  'manage:degree_programs',
  'backup:data',
  'manage:integrations'
]);

export const roleSchema = z.enum(["student", "advisor", "registrar", "admin"]);

// Authorization request context schema
export const authContextSchema = z.object({
  userId: z.string().uuid(),
  tenantId: z.string().uuid(),
  role: roleSchema,
  permissions: z.array(permissionSchema),
  studentId: z.string().optional(),
  assignedStudents: z.array(z.string()).optional(), // For advisors
});

// Sessions table for secure session management
export const userSessions = pgTable("user_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Session tokens
  sessionToken: text("session_token").notNull().unique(),
  refreshToken: text("refresh_token").unique(),
  
  // Session metadata
  deviceInfo: text("device_info"), // User agent, device fingerprint
  ipAddress: text("ip_address"),
  
  // Security
  lastActivity: timestamp("last_activity").defaultNow(),
  isActive: boolean("is_active").notNull().default(true),
  
  // Expiration
  expiresAt: timestamp("expires_at").notNull(),
  refreshExpiresAt: timestamp("refresh_expires_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Token blacklist for logout/revocation
export const tokenBlacklist = pgTable("token_blacklist", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Token info
  tokenHash: text("token_hash").notNull().unique(), // Hash of the token
  jti: text("jti").unique(), // JWT ID if present
  
  // Metadata
  userId: varchar("user_id").references(() => users.id),
  reason: text("reason").notNull().default("logout"), // logout, security, admin_revoke
  
  // Expiration (tokens are removed after they would expire naturally)
  originalExpiry: timestamp("original_expiry").notNull(),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for authentication tables
export const insertUserSessionSchema = createInsertSchema(userSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTokenBlacklistSchema = createInsertSchema(tokenBlacklist).omit({
  id: true,
  createdAt: true,
});

// Type exports for authentication
export type JwtPayload = z.infer<typeof jwtPayloadSchema>;
export type AuthToken = z.infer<typeof authTokenSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type RefreshTokenRequest = z.infer<typeof refreshTokenRequestSchema>;
export type LogoutRequest = z.infer<typeof logoutRequestSchema>;
export type Permission = z.infer<typeof permissionSchema>;
export type Role = z.infer<typeof roleSchema>;
export type AuthContext = z.infer<typeof authContextSchema>;

export type InsertUserSession = z.infer<typeof insertUserSessionSchema>;
export type UserSession = typeof userSessions.$inferSelect;

export type InsertTokenBlacklist = z.infer<typeof insertTokenBlacklistSchema>;
export type TokenBlacklist = typeof tokenBlacklist.$inferSelect;

// ===============================
// ADVISOR DASHBOARD SYSTEM
// ===============================

// Advisor Dashboard Alerts - for monitoring student progress and issues
export const advisorAlerts = pgTable("advisor_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Alert targeting
  advisorId: varchar("advisor_id").notNull().references(() => users.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Alert classification
  alertType: text("alert_type").notNull(), // gpa_drop, credit_deficiency, missed_milestone, overdue_plan, at_risk
  severity: text("severity").notNull(), // low, medium, high, critical
  status: text("status").notNull().default("active"), // active, acknowledged, resolved, dismissed
  
  // Alert details
  title: text("title").notNull(),
  description: text("description").notNull(),
  recommendation: text("recommendation"), // Suggested action for advisor
  triggerValue: text("trigger_value"), // The value that triggered the alert (e.g., GPA "2.1")
  threshold: text("threshold"), // The threshold that was crossed (e.g., "2.5")
  
  // Metadata
  metadata: jsonb("metadata"), // Additional alert-specific data
  
  // Response tracking
  acknowledgedAt: timestamp("acknowledged_at"),
  acknowledgedBy: varchar("acknowledged_by").references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  resolutionNotes: text("resolution_notes"),
  
  // Auto-dismiss settings
  autoResolveAt: timestamp("auto_resolve_at"), // When to auto-resolve if unaddressed
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Student Progress Snapshots - historical tracking for trend analysis
export const studentProgressSnapshots = pgTable("student_progress_snapshots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Student tracking
  studentId: varchar("student_id").notNull().references(() => students.id),
  snapshotDate: timestamp("snapshot_date").notNull().defaultNow(),
  academicTerm: text("academic_term").notNull(), // Fall 2024, Spring 2025, etc.
  
  // Progress metrics
  totalCreditsEarned: decimal("total_credits_earned", { precision: 4, scale: 1 }).notNull(),
  totalCreditsInProgress: decimal("total_credits_in_progress", { precision: 4, scale: 1 }).notNull(),
  gpa: decimal("gpa", { precision: 3, scale: 2 }).notNull(),
  
  // Status indicators
  onTrackForGraduation: boolean("on_track_for_graduation").notNull(),
  estimatedGraduation: text("estimated_graduation"),
  riskLevel: text("risk_level").notNull().default("low"), // low, medium, high, critical
  
  // Progress details
  requirementProgress: jsonb("requirement_progress").notNull(), // Detailed progress breakdown
  changesFromPrevious: jsonb("changes_from_previous"), // What changed since last snapshot
  
  // Advisor tracking
  lastAdvisorMeeting: timestamp("last_advisor_meeting"),
  advisorNotes: text("advisor_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Advisor-Student Interaction Log - track advisor meetings and communications
export const advisorStudentInteractions = pgTable("advisor_student_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Participants
  advisorId: varchar("advisor_id").notNull().references(() => users.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Interaction details
  interactionType: text("interaction_type").notNull(), // meeting, email, phone, emergency_contact
  method: text("method"), // in_person, video_call, phone, email, text
  duration: integer("duration_minutes"), // Duration in minutes
  
  // Content
  purpose: text("purpose").notNull(), // academic_planning, progress_review, crisis_intervention, general_advising
  summary: text("summary").notNull(),
  actionItems: text("action_items").array(), // Follow-up actions
  
  // Scheduling
  scheduledAt: timestamp("scheduled_at"),
  completedAt: timestamp("completed_at").notNull().defaultNow(),
  followUpBy: timestamp("follow_up_by"), // When follow-up is needed
  
  // Student engagement
  studentAttended: boolean("student_attended").notNull().default(true),
  studentEngagement: text("student_engagement"), // engaged, neutral, resistant, distressed
  
  // Outcomes
  outcomes: text("outcomes").array(), // plan_updated, referral_made, alert_resolved, etc.
  nextMeetingScheduled: timestamp("next_meeting_scheduled"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas for advisor dashboard tables
export const insertAdvisorAlertSchema = createInsertSchema(advisorAlerts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudentProgressSnapshotSchema = createInsertSchema(studentProgressSnapshots).omit({
  id: true,
  createdAt: true,
});

export const insertAdvisorStudentInteractionSchema = createInsertSchema(advisorStudentInteractions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Type exports for advisor dashboard
export type AdvisorAlert = typeof advisorAlerts.$inferSelect;
export type InsertAdvisorAlert = z.infer<typeof insertAdvisorAlertSchema>;

export type StudentProgressSnapshot = typeof studentProgressSnapshots.$inferSelect;
export type InsertStudentProgressSnapshot = z.infer<typeof insertStudentProgressSnapshotSchema>;

export type AdvisorStudentInteraction = typeof advisorStudentInteractions.$inferSelect;
export type InsertAdvisorStudentInteraction = z.infer<typeof insertAdvisorStudentInteractionSchema>;

// Advisor Dashboard Summary Data Types
export interface AdvisorDashboardSummary {
  advisorId: string;
  tenantId: string;
  totalStudents: number;
  activeAlerts: number;
  highPriorityAlerts: number;
  studentsAtRisk: number;
  upcomingMeetings: number;
  overdueMeetings: number;
  lastUpdated: string;
}

export interface StudentSummaryForAdvisor {
  student: Student;
  progress: StudentProgress;
  recentActivity: AdvisorStudentInteraction[];
  activeAlerts: AdvisorAlert[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  lastContact: string;
  nextScheduledMeeting?: string;
  progressTrend: 'improving' | 'stable' | 'declining';
}

export interface AdvisorStudentList {
  students: StudentSummaryForAdvisor[];
  totalCount: number;
  summary: {
    onTrack: number;
    atRisk: number;
    critical: number;
    needsAttention: number;
  };
}

// ===============================
// FERPA COMPLIANCE AUDIT LOGGING
// ===============================

// Comprehensive audit log for all student record access (FERPA required)
export const studentRecordAuditLog = pgTable("student_record_audit_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // WHO: User who performed the action
  userId: varchar("user_id").notNull().references(() => users.id),
  userRole: text("user_role").notNull(),
  userEmail: text("user_email").notNull(),
  
  // WHAT: What student record was accessed
  studentId: varchar("student_id").notNull().references(() => students.id),
  studentRecordType: text("student_record_type").notNull(), // transcript, grades, progress, etc.
  action: text("action").notNull(), // create, read, update, delete, upload, download
  recordId: text("record_id"), // ID of specific record accessed (enrollment ID, etc.)
  
  // WHEN: Precise timestamp
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  
  // WHERE: Request context
  ipAddress: text("ip_address").notNull(),
  userAgent: text("user_agent"),
  sessionId: text("session_id"),
  
  // HOW: Additional context
  requestPath: text("request_path"), // API endpoint accessed
  httpMethod: text("http_method"), // GET, POST, PUT, DELETE
  requestSize: integer("request_size"), // Size of request payload
  responseSize: integer("response_size"), // Size of response
  
  // DETAILS: What exactly was accessed/changed
  fieldsAccessed: text("fields_accessed").array(), // Which fields were read/modified
  oldValues: jsonb("old_values"), // Previous values for updates
  newValues: jsonb("new_values"), // New values for updates
  reason: text("reason"), // Legitimate educational interest reason
  
  // SECURITY: Tamper detection
  checksumPrevious: text("checksum_previous"), // Hash of previous log entry
  checksumCurrent: text("checksum_current").notNull(), // Hash of this entry
  
  // STATUS
  isAuthorized: boolean("is_authorized").notNull(), // Whether access was authorized
  authorizationSource: text("authorization_source"), // RBAC, explicit consent, etc.
  complianceFlags: text("compliance_flags").array(), // Any compliance concerns
});

// AI Service Data Processing Consent and Audit
export const aiDataProcessingLog = pgTable("ai_data_processing_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // STUDENT CONSENT
  studentId: varchar("student_id").notNull().references(() => students.id),
  consentGiven: boolean("consent_given").notNull(),
  consentTimestamp: timestamp("consent_timestamp"),
  consentExpiresAt: timestamp("consent_expires_at"),
  
  // AI SERVICE DETAILS
  aiService: text("ai_service").notNull(), // perplexity, gemini, etc.
  serviceEndpoint: text("service_endpoint"),
  processingPurpose: text("processing_purpose").notNull(), // transcript_analysis, career_guidance, etc.
  
  // DATA MINIMIZATION
  dataTypes: text("data_types").array().notNull(), // transcript, grades, personal_info, etc.
  piiRedacted: boolean("pii_redacted").notNull().default(true),
  dataRetentionPeriod: text("data_retention_period"), // How long AI service retains data
  
  // PROCESSING DETAILS
  requestId: text("request_id").notNull(), // Unique request identifier
  processedBy: varchar("processed_by").notNull().references(() => users.id),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  ipAddress: text("ip_address").notNull(),
  
  // AUDIT TRAIL
  inputDataSizeBytes: integer("input_data_size_bytes"),
  outputDataSizeBytes: integer("output_data_size_bytes"),
  processingDurationMs: integer("processing_duration_ms"),
  success: boolean("success").notNull(),
  errorMessage: text("error_message"),
  
  // COMPLIANCE
  complianceReview: boolean("compliance_review").notNull().default(false),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewTimestamp: timestamp("review_timestamp"),
  complianceNotes: text("compliance_notes"),
});

// File Upload Security Audit
export const fileUploadAuditLog = pgTable("file_upload_audit_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // UPLOAD DETAILS
  studentId: varchar("student_id").notNull().references(() => students.id),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  fileName: text("file_name").notNull(),
  originalFileName: text("original_file_name").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: text("mime_type").notNull(),
  
  // SECURITY VALIDATION
  fileTypeValidated: boolean("file_type_validated").notNull(),
  virusScanPassed: boolean("virus_scan_passed").notNull().default(true),
  contentValidated: boolean("content_validated").notNull(),
  encryptionStatus: text("encryption_status"), // encrypted, not_encrypted, failed
  
  // PROCESSING
  uploadStatus: text("upload_status").notNull(), // success, failed, quarantined
  processingStarted: timestamp("processing_started"),
  processingCompleted: timestamp("processing_completed"),
  storageLocation: text("storage_location"), // Where file is stored
  retentionPolicy: text("retention_policy"), // How long file will be kept
  
  // AUDIT
  uploadTimestamp: timestamp("upload_timestamp").notNull().defaultNow(),
  ipAddress: text("ip_address").notNull(),
  userAgent: text("user_agent"),
  sessionId: text("session_id"),
  
  // DELETION/CLEANUP
  scheduledDeletion: timestamp("scheduled_deletion"),
  actualDeletion: timestamp("actual_deletion"),
  deletedBy: varchar("deleted_by").references(() => users.id),
  deletionReason: text("deletion_reason"),
});

// Security Incidents and Anomaly Detection
export const securityIncidentLog = pgTable("security_incident_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // INCIDENT CLASSIFICATION
  incidentType: text("incident_type").notNull(), // unauthorized_access, data_breach, suspicious_activity
  severity: text("severity").notNull(), // low, medium, high, critical
  status: text("status").notNull().default("open"), // open, investigating, resolved, closed
  
  // AFFECTED ENTITIES
  affectedUserId: varchar("affected_user_id").references(() => users.id),
  affectedStudentId: varchar("affected_student_id").references(() => students.id),
  affectedRecords: text("affected_records").array(), // List of record IDs affected
  
  // INCIDENT DETAILS
  description: text("description").notNull(),
  detectionMethod: text("detection_method"), // automated, manual, reported
  detectedAt: timestamp("detected_at").notNull().defaultNow(),
  sourceIpAddress: text("source_ip_address"),
  userAgent: text("user_agent"),
  
  // RESPONSE
  responseActions: text("response_actions").array(), // Actions taken in response
  respondedBy: varchar("responded_by").references(() => users.id),
  responseTimestamp: timestamp("response_timestamp"),
  escalated: boolean("escalated").notNull().default(false),
  escalatedTo: text("escalated_to"), // Security team, admin, external
  
  // RESOLUTION
  resolutionSummary: text("resolution_summary"),
  resolvedAt: timestamp("resolved_at"),
  resolvedBy: varchar("resolved_by").references(() => users.id),
  
  // COMPLIANCE
  regulatoryNotificationRequired: boolean("regulatory_notification_required").notNull().default(false),
  notificationSent: boolean("notification_sent").notNull().default(false),
  notificationTimestamp: timestamp("notification_timestamp"),
});

// Data Access Consent Management
export const studentDataConsent = pgTable("student_data_consent", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // CONSENT DETAILS
  consentType: text("consent_type").notNull(), // ai_processing, data_sharing, research, etc.
  purpose: text("purpose").notNull(), // Specific purpose for data use
  dataTypes: text("data_types").array().notNull(), // Types of data covered
  
  // CONSENT STATUS
  consentGiven: boolean("consent_given").notNull(),
  consentDate: timestamp("consent_date").notNull().defaultNow(),
  consentMethod: text("consent_method").notNull(), // web_form, verbal, written, etc.
  consentEvidence: text("consent_evidence"), // Reference to consent record
  
  // EXPIRATION
  expiresAt: timestamp("expires_at"),
  autoRenewal: boolean("auto_renewal").notNull().default(false),
  
  // WITHDRAWAL
  withdrawn: boolean("withdrawn").notNull().default(false),
  withdrawnAt: timestamp("withdrawn_at"),
  withdrawnBy: varchar("withdrawn_by").references(() => users.id),
  withdrawalReason: text("withdrawal_reason"),
  
  // PROCESSING SCOPE
  allowedServices: text("allowed_services").array(), // Which services can process data
  processingLimitations: text("processing_limitations").array(), // Any restrictions
  dataRetentionLimitDays: integer("data_retention_limit_days"),
  
  // AUDIT
  createdBy: varchar("created_by").references(() => users.id),
  lastUpdated: timestamp("last_updated").defaultNow(),
  ipAddress: text("ip_address"),
  sessionId: text("session_id"),
});

// Compliance Report Generation Tracking
export const complianceReports = pgTable("compliance_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // REPORT DETAILS
  reportType: text("report_type").notNull(), // ferpa_audit, access_summary, incident_report
  title: text("title").notNull(),
  description: text("description"),
  
  // DATE RANGE
  reportPeriodStart: timestamp("report_period_start").notNull(),
  reportPeriodEnd: timestamp("report_period_end").notNull(),
  
  // GENERATION
  generatedBy: varchar("generated_by").notNull().references(() => users.id),
  generatedAt: timestamp("generated_at").notNull().defaultNow(),
  generationParameters: jsonb("generation_parameters"), // Filters and parameters used
  
  // REPORT DATA
  recordCount: integer("record_count").notNull(), // Number of records in report
  reportData: jsonb("report_data"), // Actual report data (may be large)
  reportSummary: jsonb("report_summary"), // Executive summary
  
  // FILE EXPORT
  exportFormat: text("export_format"), // pdf, csv, json
  filePath: text("file_path"), // Where exported file is stored
  fileSize: integer("file_size"),
  downloadCount: integer("download_count").notNull().default(0),
  
  // ACCESS CONTROL
  accessLevel: text("access_level").notNull().default("restricted"), // public, restricted, confidential
  authorizedUsers: text("authorized_users").array(), // User IDs who can access
  
  // RETENTION
  retentionPeriodYears: integer("retention_period_years").notNull().default(7),
  scheduledDeletion: timestamp("scheduled_deletion"),
  archived: boolean("archived").notNull().default(false),
  archivedAt: timestamp("archived_at"),
});

// Create insert schemas for audit tables
export const insertStudentRecordAuditLogSchema = createInsertSchema(studentRecordAuditLog).omit({
  id: true,
  timestamp: true,
});

export const insertAiDataProcessingLogSchema = createInsertSchema(aiDataProcessingLog).omit({
  id: true,
  timestamp: true,
});

export const insertFileUploadAuditLogSchema = createInsertSchema(fileUploadAuditLog).omit({
  id: true,
  uploadTimestamp: true,
});

export const insertSecurityIncidentLogSchema = createInsertSchema(securityIncidentLog).omit({
  id: true,
  detectedAt: true,
});

export const insertStudentDataConsentSchema = createInsertSchema(studentDataConsent).omit({
  id: true,
  consentDate: true,
  lastUpdated: true,
});

export const insertComplianceReportSchema = createInsertSchema(complianceReports).omit({
  id: true,
  generatedAt: true,
});

// FERPA Audit Types
export type InsertStudentRecordAuditLog = z.infer<typeof insertStudentRecordAuditLogSchema>;
export type StudentRecordAuditLog = typeof studentRecordAuditLog.$inferSelect;

export type InsertAiDataProcessingLog = z.infer<typeof insertAiDataProcessingLogSchema>;
export type AiDataProcessingLog = typeof aiDataProcessingLog.$inferSelect;

export type InsertFileUploadAuditLog = z.infer<typeof insertFileUploadAuditLogSchema>;
export type FileUploadAuditLog = typeof fileUploadAuditLog.$inferSelect;

export type InsertSecurityIncidentLog = z.infer<typeof insertSecurityIncidentLogSchema>;
export type SecurityIncidentLog = typeof securityIncidentLog.$inferSelect;

export type InsertStudentDataConsent = z.infer<typeof insertStudentDataConsentSchema>;
export type StudentDataConsent = typeof studentDataConsent.$inferSelect;

export type InsertComplianceReport = z.infer<typeof insertComplianceReportSchema>;
export type ComplianceReport = typeof complianceReports.$inferSelect;

// FERPA Compliance Event Types
export type AuditAction = 
  | "create" 
  | "read" 
  | "update" 
  | "delete" 
  | "upload" 
  | "download" 
  | "view" 
  | "export" 
  | "share"
  | "process";

export type StudentRecordType = 
  | "transcript" 
  | "grades" 
  | "enrollment" 
  | "progress" 
  | "profile" 
  | "degree_audit" 
  | "plan" 
  | "worksheet" 
  | "jst" 
  | "financial_aid"
  | "disciplinary";

export type AiServiceType = 
  | "perplexity" 
  | "gemini" 
  | "custom_ai";

export type IncidentSeverity = 
  | "low" 
  | "medium" 
  | "high" 
  | "critical";

export type ConsentType = 
  | "ai_processing" 
  | "data_sharing" 
  | "research" 
  | "marketing" 
  | "analytics";

// Student Record Amendment Requests (FERPA Section 99.20)
export const studentRecordAmendments = pgTable("student_record_amendments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // STUDENT REQUEST
  studentId: varchar("student_id").notNull().references(() => students.id),
  requestedBy: varchar("requested_by").notNull().references(() => users.id),
  requestDate: timestamp("request_date").notNull().defaultNow(),
  
  // RECORD IDENTIFICATION
  recordType: text("record_type").notNull(), // transcript, grades, enrollment, etc.
  recordId: text("record_id"), // Specific record ID being amended
  fieldName: text("field_name").notNull(), // Specific field being challenged
  
  // CURRENT AND REQUESTED VALUES
  currentValue: text("current_value").notNull(),
  requestedValue: text("requested_value").notNull(),
  justification: text("justification").notNull(), // Student's reason for amendment
  supportingDocuments: text("supporting_documents").array(), // File references
  
  // INSTITUTIONAL REVIEW
  status: text("status").notNull().default("pending"), // pending, approved, denied, in_review
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewDate: timestamp("review_date"),
  reviewDecision: text("review_decision"), // approve, deny, partial_approve
  reviewReason: text("review_reason"), // Institutional rationale for decision
  alternativeResolution: text("alternative_resolution"), // If denied, what alternatives offered
  
  // HEARING PROCESS (FERPA requires hearing right)
  hearingRequested: boolean("hearing_requested").notNull().default(false),
  hearingDate: timestamp("hearing_date"),
  hearingOfficer: varchar("hearing_officer").references(() => users.id),
  hearingOutcome: text("hearing_outcome"), // sustained, overturned, modified
  
  // FINAL RESOLUTION
  finalStatus: text("final_status"), // completed, withdrawn, appeal
  completionDate: timestamp("completion_date"),
  actionTaken: text("action_taken"), // record_updated, statement_added, no_change
  explanatoryStatement: text("explanatory_statement"), // Student's statement if amendment denied
  
  // AUDIT TRAIL
  ipAddress: text("ip_address").notNull(),
  sessionId: text("session_id"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Student Record Access History - detailed log for student's own record access
export const studentRecordAccessHistory = pgTable("student_record_access_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // ACCESS DETAILS
  studentId: varchar("student_id").notNull().references(() => students.id),
  accessDate: timestamp("access_date").notNull().defaultNow(),
  recordsAccessed: text("records_accessed").array().notNull(), // Which records were viewed
  
  // ACCESS METHOD
  accessMethod: text("access_method").notNull(), // web_portal, api, export, print
  ipAddress: text("ip_address").notNull(),
  userAgent: text("user_agent"),
  sessionId: text("session_id"),
  
  // WHAT WAS ACCESSED
  pagesViewed: text("pages_viewed").array(), // Web pages accessed
  fieldsViewed: text("fields_viewed").array(), // Specific data fields accessed
  documentsDownloaded: text("documents_downloaded").array(), // Downloaded files
  exportFormat: text("export_format"), // pdf, json, csv if exported
  
  // CONTEXT
  accessReason: text("access_reason"), // self_review, graduation_prep, transfer, etc.
  accessDuration: integer("access_duration_seconds"), // How long they spent accessing
  
  // PRIVACY TRACKING
  thirdPartyPresent: boolean("third_party_present").notNull().default(false), // If authorized third party helped
  thirdPartyDetails: text("third_party_details"), // Who helped (parent, spouse, etc.)
});

// Data Retention Policies and Lifecycle Management
export const dataRetentionPolicies = pgTable("data_retention_policies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // POLICY DEFINITION
  policyName: text("policy_name").notNull(),
  recordType: text("record_type").notNull(), // transcript, enrollment, grades, etc.
  description: text("description").notNull(),
  
  // RETENTION RULES
  retentionPeriodYears: integer("retention_period_years").notNull(),
  retentionTrigger: text("retention_trigger").notNull(), // graduation, withdrawal, last_attendance
  triggerDate: text("trigger_date"), // Field name to calculate retention from
  
  // LEGAL BASIS
  legalBasis: text("legal_basis").notNull(), // FERPA, state_law, institutional_policy
  regulatoryReference: text("regulatory_reference"), // Specific regulation citation
  businessJustification: text("business_justification"),
  
  // DELETION RULES
  automaticDeletion: boolean("automatic_deletion").notNull().default(false),
  deletionMethod: text("deletion_method"), // secure_delete, anonymize, archive
  preservationExceptions: text("preservation_exceptions").array(), // Legal holds, ongoing investigations
  
  // POLICY MANAGEMENT
  effectiveDate: timestamp("effective_date").notNull(),
  expirationDate: timestamp("expiration_date"),
  approvedBy: varchar("approved_by").notNull().references(() => users.id),
  reviewFrequency: text("review_frequency"), // annually, biannually, etc.
  lastReviewed: timestamp("last_reviewed"),
  
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Data Retention Execution Log - tracks actual data lifecycle actions
export const dataRetentionExecutionLog = pgTable("data_retention_execution_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // RETENTION ACTION
  policyId: varchar("policy_id").notNull().references(() => dataRetentionPolicies.id),
  recordType: text("record_type").notNull(),
  recordId: text("record_id").notNull(), // ID of the specific record
  
  // STUDENT AFFECTED
  studentId: varchar("student_id").references(() => students.id), // May be null if student deleted
  studentIdentifier: text("student_identifier"), // Student ID for deleted students
  
  // ACTION TAKEN
  action: text("action").notNull(), // delete, anonymize, archive, purge, restore
  actionDate: timestamp("action_date").notNull().defaultNow(),
  triggeredBy: text("triggered_by").notNull(), // policy_schedule, manual_request, legal_hold
  executedBy: varchar("executed_by").references(() => users.id),
  
  // EXECUTION DETAILS
  recordsAffected: integer("records_affected").notNull(),
  dataSize: integer("data_size_bytes"), // How much data was affected
  executionMethod: text("execution_method"), // automated, manual, batch_job
  verificationMethod: text("verification_method"), // checksum, manual_verify, audit
  
  // EVIDENCE AND COMPLIANCE
  deletionCertificate: text("deletion_certificate"), // Cryptographic proof of deletion
  backupsCleaned: boolean("backups_cleaned").notNull().default(false),
  archiveLocation: text("archive_location"), // If archived instead of deleted
  retentionEvidence: text("retention_evidence"), // Reference to retention documentation
  
  // REVERSIBILITY (for legal holds, errors)
  reversible: boolean("reversible").notNull().default(false),
  reversalDeadline: timestamp("reversal_deadline"),
  reversed: boolean("reversed").notNull().default(false),
  reversalDate: timestamp("reversal_date"),
  reversalReason: text("reversal_reason"),
  
  // AUDIT
  complianceVerified: boolean("compliance_verified").notNull().default(false),
  verifiedBy: varchar("verified_by").references(() => users.id),
  verificationDate: timestamp("verification_date"),
  notes: text("notes"),
});

// Student Rights Exercise Log - tracks when students exercise FERPA rights
export const studentRightsExerciseLog = pgTable("student_rights_exercise_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // STUDENT AND RIGHT EXERCISED
  studentId: varchar("student_id").notNull().references(() => students.id),
  rightType: text("right_type").notNull(), // inspect_records, request_amendment, consent_disclosure, file_complaint
  exerciseDate: timestamp("exercise_date").notNull().defaultNow(),
  
  // REQUEST DETAILS
  requestDescription: text("request_description").notNull(),
  recordsInvolved: text("records_involved").array(), // Which records are involved
  specificRequest: text("specific_request"), // Exact request made by student
  
  // INSTITUTIONAL RESPONSE
  responseRequired: boolean("response_required").notNull().default(true),
  responseDeadline: timestamp("response_deadline"), // FERPA requires 45-day response
  actualResponseDate: timestamp("actual_response_date"),
  responseMethod: text("response_method"), // email, mail, in_person, phone
  responseSummary: text("response_summary"),
  
  // OUTCOMES
  rightFulfilled: boolean("right_fulfilled").notNull().default(false),
  fulfillmentMethod: text("fulfillment_method"), // records_provided, amendment_made, consent_recorded
  reasonForDenial: text("reason_for_denial"), // If right was not fulfilled
  alternativeOffered: text("alternative_offered"), // Alternative resolution if applicable
  
  // FOLLOW-UP
  studentSatisfied: boolean("student_satisfied").default(true),
  followUpRequired: boolean("follow_up_required").notNull().default(false),
  followUpDate: timestamp("follow_up_date"),
  escalated: boolean("escalated").notNull().default(false),
  escalationReason: text("escalation_reason"),
  
  // COMPLIANCE TRACKING
  handledBy: varchar("handled_by").notNull().references(() => users.id),
  supervisorNotified: boolean("supervisor_notified").notNull().default(false),
  complianceReviewed: boolean("compliance_reviewed").notNull().default(false),
  
  ipAddress: text("ip_address").notNull(),
  sessionId: text("session_id"),
});

// Create insert schemas for student rights tables
export const insertStudentRecordAmendmentSchema = createInsertSchema(studentRecordAmendments).omit({
  id: true,
  requestDate: true,
  lastUpdated: true,
});

export const insertStudentRecordAccessHistorySchema = createInsertSchema(studentRecordAccessHistory).omit({
  id: true,
  accessDate: true,
});

export const insertDataRetentionPolicySchema = createInsertSchema(dataRetentionPolicies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDataRetentionExecutionLogSchema = createInsertSchema(dataRetentionExecutionLog).omit({
  id: true,
  actionDate: true,
});

export const insertStudentRightsExerciseLogSchema = createInsertSchema(studentRightsExerciseLog).omit({
  id: true,
  exerciseDate: true,
});

// Student Rights Types
export type InsertStudentRecordAmendment = z.infer<typeof insertStudentRecordAmendmentSchema>;
export type StudentRecordAmendment = typeof studentRecordAmendments.$inferSelect;

export type InsertStudentRecordAccessHistory = z.infer<typeof insertStudentRecordAccessHistorySchema>;
export type StudentRecordAccessHistory = typeof studentRecordAccessHistory.$inferSelect;

export type InsertDataRetentionPolicy = z.infer<typeof insertDataRetentionPolicySchema>;
export type DataRetentionPolicy = typeof dataRetentionPolicies.$inferSelect;

export type InsertDataRetentionExecutionLog = z.infer<typeof insertDataRetentionExecutionLogSchema>;
export type DataRetentionExecutionLog = typeof dataRetentionExecutionLog.$inferSelect;

export type InsertStudentRightsExerciseLog = z.infer<typeof insertStudentRightsExerciseLogSchema>;
export type StudentRightsExerciseLog = typeof studentRightsExerciseLog.$inferSelect;

// Additional FERPA Rights Types
export type AmendmentStatus = 
  | "pending" 
  | "in_review" 
  | "approved" 
  | "denied" 
  | "hearing_requested"
  | "completed"
  | "withdrawn";

export type StudentRightType = 
  | "inspect_records" 
  | "request_amendment" 
  | "consent_disclosure" 
  | "file_complaint"
  | "directory_opt_out"
  | "data_deletion";

export type RetentionTrigger = 
  | "graduation" 
  | "withdrawal" 
  | "last_attendance" 
  | "record_creation"
  | "program_completion";

export type DataAction = 
  | "delete" 
  | "anonymize" 
  | "archive" 
  | "purge" 
  | "restore"
  | "migrate";

// USACC Form 104-R (Planned Academic Program Worksheet) - ROTC Academic Planning
export const usacc104RForms = pgTable("usacc_104r_forms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Form Identification
  formVersion: text("form_version").notNull().default("AUGUST 2024"), // Form version from PDF
  asOfDate: timestamp("as_of_date").notNull(), // Date of form preparation
  cadetId: text("cadet_id").notNull(), // ROTC Cadet ID
  
  // Student Information (denormalized for form completeness)
  studentName: text("student_name").notNull(),
  
  // Academic Information
  academicMajor: text("academic_major").notNull(),
  cipCode: text("cip_code"), // CIP code for STEM scholarships
  degreeType: text("degree_type").notNull(), // Bachelors, Masters, Associates
  degreeCompletion: text("degree_completion"), // Expected completion details
  expectedGraduationDate: text("expected_graduation_date"), // Month, Year format
  
  // Brigade and School Information
  brigade: text("brigade"),
  hostSchool: text("host_school").notNull(),
  academicSchool: text("academic_school").notNull(),
  academicSchoolType: text("academic_school_type").notNull().default("host"), // host, extension_unit, cross_town
  
  // Credit Hours Configuration
  termType: text("term_type").notNull().default("semester"), // semester, quarter
  totalRequiredCredits: integer("total_required_credits").notNull(),
  rotcHoursNotCounted: integer("rotc_hours_not_counted").default(0),
  totalHoursForDegree: integer("total_hours_for_degree").notNull(), // Calculated: total + rotc
  requiredHoursPerTerm: decimal("required_hours_per_term", { precision: 4, scale: 1 }).notNull(),
  creditsCompletedToDate: integer("credits_completed_to_date").default(0),
  transferCreditsAccepted: integer("transfer_credits_accepted").default(0),
  remainingForDegree: integer("remaining_for_degree").notNull(), // Calculated field
  authorizedTerms: integer("authorized_terms").notNull(), // Number of scholarship terms
  
  // Form Status and Review
  isAllCoursesRequired: boolean("is_all_courses_required").default(true),
  exceptionsNote: text("exceptions_note"), // If not all courses required
  formStatus: text("form_status").notNull().default("draft"), // draft, submitted, approved
  
  // Audit Fields
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdBy: varchar("created_by").references(() => users.id),
  lastModifiedBy: varchar("last_modified_by").references(() => users.id),
}, (table) => {
  return {
    uniqueFormPerStudent: unique("unique_104r_per_student").on(table.tenantId, table.studentId, table.asOfDate),
  };
});

// Course Planning Terms for 104-R Form
export const usacc104RTerms = pgTable("usacc_104r_terms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  formId: varchar("form_id").notNull().references(() => usacc104RForms.id, { onDelete: "cascade" }),
  
  // Term Identification
  termSequence: integer("term_sequence").notNull(), // 1-15+ for ordering
  termName: text("term_name").notNull(), // Fall, Spring, Summer, Winter
  termYear: integer("term_year").notNull(),
  
  // GPA Tracking for this term
  currentGpa: decimal("current_gpa", { precision: 3, scale: 2 }),
  cumulativeGpa: decimal("cumulative_gpa", { precision: 3, scale: 2 }),
  
  // Counseling Tracking
  studentInitials: text("student_initials"),
  counselingDate: timestamp("counseling_date"),
  
  // Total credits for term (calculated from courses)
  totalTermHours: decimal("total_term_hours", { precision: 4, scale: 1 }).default("0.0"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueTermPerForm: unique("unique_term_per_form").on(table.formId, table.termSequence),
  };
});

// Individual Courses within Terms for 104-R Form
export const usacc104RCourses = pgTable("usacc_104r_courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  termId: varchar("term_id").notNull().references(() => usacc104RTerms.id, { onDelete: "cascade" }),
  
  // Course Information
  courseNumber: text("course_number").notNull(), // Course code/number
  courseTitle: text("course_title").notNull(),
  creditHours: decimal("credit_hours", { precision: 3, scale: 1 }).notNull(),
  isDistanceLearning: boolean("is_distance_learning").notNull().default(false),
  achievedGrade: text("achieved_grade"), // Final grade (filled after completion)
  
  // Course sequence within term
  courseSequence: integer("course_sequence").notNull(), // Order within term
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Signatures and Review Data for 104-R Form
export const usacc104RSignatures = pgTable("usacc_104r_signatures", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  formId: varchar("form_id").notNull().references(() => usacc104RForms.id, { onDelete: "cascade" }),
  
  // Student Signature (Page 2)
  studentSignatureDate: timestamp("student_signature_date"),
  studentSignatureName: text("student_signature_name"),
  
  // Registrar/Advisor Signature (Page 2)
  registrarSignatureDate: timestamp("registrar_signature_date"),
  registrarSignatureName: text("registrar_signature_name"),
  registrarTitle: text("registrar_title"), // Registrar, ROTC Advisor, etc.
  
  // Statement of Understanding Signatures (Page 3)
  cadetStatementSignatureDate: timestamp("cadet_statement_signature_date"),
  cadetStatementSignatureName: text("cadet_statement_signature_name"),
  
  pmsSignatureDate: timestamp("pms_signature_date"), // Professor of Military Science
  pmsSignatureName: text("pms_signature_name"),
  
  // University/College Name for Statement
  universityName: text("university_name"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Create insert schemas for 104-R tables
export const insertUsacc104RFormSchema = createInsertSchema(usacc104RForms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUsacc104RTermSchema = createInsertSchema(usacc104RTerms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUsacc104RCourseSchema = createInsertSchema(usacc104RCourses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUsacc104RSignatureSchema = createInsertSchema(usacc104RSignatures).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types for 104-R forms
export type Usacc104RForm = typeof usacc104RForms.$inferSelect;
export type InsertUsacc104RForm = z.infer<typeof insertUsacc104RFormSchema>;

export type Usacc104RTerm = typeof usacc104RTerms.$inferSelect;
export type InsertUsacc104RTerm = z.infer<typeof insertUsacc104RTermSchema>;

export type Usacc104RCourse = typeof usacc104RCourses.$inferSelect;
export type InsertUsacc104RCourse = z.infer<typeof insertUsacc104RCourseSchema>;

export type Usacc104RSignature = typeof usacc104RSignatures.$inferSelect;
export type InsertUsacc104RSignature = z.infer<typeof insertUsacc104RSignatureSchema>;

// Complete 104-R Form with all related data
export type Complete104RForm = Usacc104RForm & {
  terms: (Usacc104RTerm & {
    courses: Usacc104RCourse[];
  })[];
  signatures?: Usacc104RSignature;
};

// Form validation schemas
export const usacc104RFormValidationSchema = z.object({
  cadetId: z.string().min(1, "Cadet ID is required"),
  studentName: z.string().min(1, "Student name is required"),
  academicMajor: z.string().min(1, "Academic major is required"),
  degreeType: z.enum(["Bachelors", "Masters", "Associates"]),
  hostSchool: z.string().min(1, "Host school is required"),
  academicSchool: z.string().min(1, "Academic school is required"),
  academicSchoolType: z.enum(["host", "extension_unit", "cross_town"]),
  termType: z.enum(["semester", "quarter"]),
  totalRequiredCredits: z.number().positive("Must be a positive number"),
  rotcHoursNotCounted: z.number().min(0).default(0),
});

export const usacc104RTermValidationSchema = z.object({
  termName: z.enum(["Fall", "Spring", "Summer", "Winter"]),
  termYear: z.number().min(2024).max(2040),
  currentGpa: z.number().min(0).max(4.0).optional(),
  cumulativeGpa: z.number().min(0).max(4.0).optional(),
});

export const usacc104RCourseValidationSchema = z.object({
  courseNumber: z.string().min(1, "Course number is required"),
  courseTitle: z.string().min(1, "Course title is required"),
  creditHours: z.number().positive("Credit hours must be positive"),
  isDistanceLearning: z.boolean().default(false),
  achievedGrade: z.string().optional(),
});

// FERPA Audit Event Interface
export interface FerpaAuditEvent {
  tenantId: string;
  userId: string;
  userRole: string;
  userEmail: string;
  studentId: string;
  action: AuditAction;
  recordType: StudentRecordType;
  recordId?: string;
  fieldsAccessed?: string[];
  oldValues?: any;
  newValues?: any;
  reason?: string;
  ipAddress: string;
  userAgent?: string;
  sessionId?: string;
  requestPath?: string;
  httpMethod?: string;
  isAuthorized: boolean;
  authorizationSource?: string;
  complianceFlags?: string[];
}

// Institutional Setup Wizard Schemas
export const institutionSetupDetailsSchema = z.object({
  name: z.string().min(2, "Institution name must be at least 2 characters"),
  shortName: z.string().min(2, "Short name must be at least 2 characters").max(20, "Short name must be less than 20 characters"),
  domain: z.string().email("Must be a valid domain").transform(val => val.toLowerCase()),
  timezone: z.string().default("America/New_York"),
  academicSystem: z.enum(["semester", "quarter", "trimester"]).default("semester"),
  defaultCreditSystem: z.enum(["credit_hours", "units"]).default("credit_hours"),
  studentIdFormat: z.string().default("YYYY-NNNNNN"),
  studentIdPrefix: z.string().optional(),
});

export const institutionBrandingSchema = z.object({
  primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, "Must be a valid hex color"),
  secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, "Must be a valid hex color"),
  logoLightUrl: z.string().url().optional(),
  logoDarkUrl: z.string().url().optional(),
  faviconUrl: z.string().url().optional(),
  customCss: z.string().optional(),
});

export const institutionProgramSchema = z.object({
  code: z.string().min(2, "Program code required"),
  name: z.string().min(5, "Program name required"),
  degreeLevel: z.enum(["AA", "AS", "BA", "BS", "BFA", "BSN", "MA", "MS", "MEd", "PhD", "JD"]),
  major: z.string().min(2, "Major required"),
  concentration: z.string().optional(),
  totalCreditsRequired: z.number().min(30).max(300),
  catalogYear: z.string().regex(/^\d{4}-\d{4}$/, "Must be in format YYYY-YYYY"),
});

export const institutionAdminSchema = z.object({
  firstName: z.string().min(1, "First name required"),
  lastName: z.string().min(1, "Last name required"),
  email: z.string().email("Valid email required"),
  role: z.enum(["admin", "registrar", "advisor"]).default("admin"),
  departmentAffiliation: z.string().optional(),
});

export const setupWizardProgressSchema = z.object({
  currentStep: z.enum(["welcome", "details", "branding", "programs", "admin", "review"]),
  completedSteps: z.array(z.string()),
  stepData: z.record(z.any()),
});

// Complete institutional setup request schema
export const completeInstitutionalSetupSchema = z.object({
  details: institutionSetupDetailsSchema,
  branding: institutionBrandingSchema,
  programs: z.array(institutionProgramSchema).min(1, "At least one program required"),
  admins: z.array(institutionAdminSchema).min(1, "At least one admin required"),
  setupProgress: setupWizardProgressSchema,
});

// Individual setup step schemas for API endpoints
export const updateSetupProgressSchema = z.object({
  institutionId: z.string(),
  currentStep: z.string(),
  stepData: z.record(z.any()),
  completed: z.boolean().default(false),
});

// File upload schemas with complete SVG blocking - EXACT ARCHITECT PATTERN
export const institutionLogoUploadSchema = z.object({
  logoType: z.enum(["light", "dark", "favicon"]),
  file: z.object({
    mimetype: z.string().refine(mime => 
      !mime.includes('svg') && ['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(mime),
      { message: 'SVG files are not allowed for security. Only PNG, JPEG, GIF, and WebP files are permitted.' }
    ),
    originalname: z.string().refine(name => 
      !name.toLowerCase().endsWith('.svg') && !name.toLowerCase().includes('svg'),
      { message: 'SVG files are not allowed for security. Filename cannot contain SVG.' }
    ),
    size: z.number().max(5 * 1024 * 1024, 'File size must be less than 5MB'),
    buffer: z.any() // Buffer will be validated by magic byte validation
  })
});

// Types for institutional setup (Institution and InsertInstitution are already defined above)

export type SetupWizardProgress = typeof setupWizardProgress.$inferSelect;
export type InsertSetupWizardProgress = z.infer<typeof setupWizardProgressSchema>;

export type InstitutionSetupDetails = z.infer<typeof institutionSetupDetailsSchema>;
export type InstitutionBranding = z.infer<typeof institutionBrandingSchema>;
export type InstitutionProgram = z.infer<typeof institutionProgramSchema>;
export type InstitutionAdmin = z.infer<typeof institutionAdminSchema>;
export type CompleteInstitutionalSetup = z.infer<typeof completeInstitutionalSetupSchema>;

// Setup wizard step data types
export interface SetupWizardStepData {
  welcome?: boolean;
  details?: InstitutionSetupDetails;
  branding?: InstitutionBranding;
  programs?: InstitutionProgram[];
  admin?: InstitutionAdmin[];
  review?: boolean;
}

// Setup wizard response types for API
export interface SetupWizardStatusResponse {
  institutionId: string;
  currentStep: string;
  completedSteps: string[];
  setupCompleted: boolean;
  stepData: SetupWizardStepData;
}

export interface SetupWizardUpdateResponse {
  success: boolean;
  institutionId: string;
  currentStep: string;
  message?: string;
}

// =============================================================================
// PROGRAM TEMPLATE SYSTEM - SCHEMAS AND TYPES
// =============================================================================

// Insert schemas for template tables
export const insertDegreeProgramTemplateSchema = createInsertSchema(degreeProgramTemplates).omit({
  id: true,
  usageCount: true,
  rating: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  // Custom validation for template fields
  degreeLevel: z.enum(["AA", "AS", "BA", "BS", "BFA", "BSN", "MA", "MS", "MEd", "MBA", "JD", "PhD"]),
  category: z.enum(["Liberal Arts", "STEM", "Business", "Healthcare", "Education", "Engineering", "Arts", "Social Sciences"]),
  difficulty: z.enum(["standard", "accelerated", "intensive"]),
  tags: z.array(z.string()).min(1, "At least one tag required"),
  totalCreditsRequired: z.number().min(15).max(200),
});

export const insertTemplateRequirementSchema = createInsertSchema(templateRequirements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  requirementType: z.enum(["core", "elective", "major", "general_ed", "clinical", "practicum", "capstone", "thesis"]),
  creditValueRequired: z.number().min(1).max(50),
  sequenceOrder: z.number().min(1).max(20),
});

export const insertTemplateCourseSchema = createInsertSchema(templateCourses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  creditValue: z.number().min(0.5).max(12),
  level: z.number().min(100).max(800),
  courseType: z.enum(["standard", "lab", "clinical", "practicum", "capstone", "thesis"]),
});

export const insertTemplateUsageTrackingSchema = createInsertSchema(templateUsageTracking).omit({
  id: true,
  createdAt: true,
}).extend({
  action: z.enum(["viewed", "customized", "applied", "rated", "shared"]),
  customizationLevel: z.enum(["none", "minor", "moderate", "major"]),
  rating: z.number().min(1).max(5).optional(),
});

export const insertTemplateCustomizationSchema = createInsertSchema(templateCustomizations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Template browsing and filtering schemas
export const templateSearchFiltersSchema = z.object({
  degreeLevel: z.enum(["AA", "AS", "BA", "BS", "BFA", "BSN", "MA", "MS", "MEd", "MBA", "JD", "PhD"]).optional(),
  category: z.enum(["Liberal Arts", "STEM", "Business", "Healthcare", "Education", "Engineering", "Arts", "Social Sciences"]).optional(),
  major: z.string().optional(),
  creditRange: z.object({
    min: z.number().min(15).max(200),
    max: z.number().min(15).max(200),
  }).optional(),
  tags: z.array(z.string()).optional(),
  difficulty: z.enum(["standard", "accelerated", "intensive"]).optional(),
  duration: z.string().optional(),
  transferFriendly: z.boolean().optional(),
  sortBy: z.enum(["name", "usageCount", "rating", "createdAt", "totalCredits"]).default("name"),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

// Template application schema
export const applyTemplateSchema = z.object({
  templateId: z.string(),
  institutionId: z.string(),
  customizations: z.record(z.any()).optional(),
  programOverrides: z.object({
    code: z.string().optional(),
    name: z.string().optional(),
    catalogYear: z.string().optional(),
    effectiveDate: z.string().optional(),
  }).optional(),
});

// Template customization schema
export const customizeTemplateSchema = z.object({
  templateId: z.string(),
  institutionId: z.string(),
  customizationName: z.string().min(1, "Customization name required"),
  description: z.string().optional(),
  modifications: z.object({
    requirements: z.array(z.object({
      action: z.enum(["add", "modify", "remove"]),
      requirementId: z.string().optional(),
      data: z.record(z.any()).optional(),
    })).optional(),
    courses: z.array(z.object({
      action: z.enum(["add", "modify", "remove"]),
      courseId: z.string().optional(),
      data: z.record(z.any()).optional(),
    })).optional(),
    sequence: z.record(z.any()).optional(),
    credits: z.object({
      totalCreditsRequired: z.number().optional(),
    }).optional(),
  }),
});

// Template rating schema
export const rateTemplateSchema = z.object({
  templateId: z.string(),
  institutionId: z.string(),
  rating: z.number().min(1).max(5),
  feedback: z.string().optional(),
});

// =============================================================================
// PROGRAM TEMPLATE TYPES
// =============================================================================

// Template table types
export type DegreeProgramTemplate = typeof degreeProgramTemplates.$inferSelect;
export type InsertDegreeProgramTemplate = z.infer<typeof insertDegreeProgramTemplateSchema>;

export type TemplateRequirement = typeof templateRequirements.$inferSelect;
export type InsertTemplateRequirement = z.infer<typeof insertTemplateRequirementSchema>;

export type TemplateCourse = typeof templateCourses.$inferSelect;
export type InsertTemplateCourse = z.infer<typeof insertTemplateCourseSchema>;

export type TemplateUsageTracking = typeof templateUsageTracking.$inferSelect;
export type InsertTemplateUsageTracking = z.infer<typeof insertTemplateUsageTrackingSchema>;

export type TemplateCustomization = typeof templateCustomizations.$inferSelect;
export type InsertTemplateCustomization = z.infer<typeof insertTemplateCustomizationSchema>;

// Complex template types
export interface TemplateWithDetails extends DegreeProgramTemplate {
  requirements: TemplateRequirement[];
  courses: TemplateCourse[];
  usageStats: {
    totalUsage: number;
    recentUsage: number;
    averageRating: number;
    customizations: number;
  };
}

export interface TemplatePreview {
  template: DegreeProgramTemplate;
  requirementSummary: {
    totalRequirements: number;
    coreCredits: number;
    electiveCredits: number;
    specialRequirements: string[];
  };
  courseSummary: {
    totalCourses: number;
    exampleCourses: TemplateCourse[];
    subjectAreas: string[];
  };
}

export interface TemplateSearchResult {
  templates: TemplatePreview[];
  totalCount: number;
  filters: {
    availableCategories: string[];
    availableMajors: string[];
    creditRanges: { min: number; max: number };
    availableTags: string[];
  };
}

export interface TemplateApplicationResult {
  success: boolean;
  createdProgramId?: string;
  createdProgram?: DegreeProgram;
  warnings?: string[];
  errors?: string[];
}

export interface TemplateCustomizationResult {
  success: boolean;
  customizationId?: string;
  customization?: TemplateCustomization;
  previewRequirements?: TemplateRequirement[];
  warnings?: string[];
  errors?: string[];
}

// Template analytics types
export interface TemplateAnalytics {
  templateId: string;
  templateName: string;
  usageStats: {
    totalApplications: number;
    uniqueInstitutions: number;
    averageRating: number;
    totalRatings: number;
  };
  customizationStats: {
    totalCustomizations: number;
    popularModifications: Array<{
      type: string;
      count: number;
      percentage: number;
    }>;
  };
  institutionBreakdown: Array<{
    institutionName: string;
    applicationsCount: number;
    customizationsCount: number;
    lastUsed: string;
  }>;
}

// Template filter and search types
export type TemplateSearchFilters = z.infer<typeof templateSearchFiltersSchema>;
export type ApplyTemplateRequest = z.infer<typeof applyTemplateSchema>;
export type CustomizeTemplateRequest = z.infer<typeof customizeTemplateSchema>;
export type RateTemplateRequest = z.infer<typeof rateTemplateSchema>;

// Template categories for filtering
export type TemplateCategory = 
  | "Liberal Arts"
  | "STEM" 
  | "Business"
  | "Healthcare"
  | "Education"
  | "Engineering"
  | "Arts"
  | "Social Sciences";

export type TemplateDegreeLevel = 
  | "AA" | "AS"           // Associate degrees
  | "BA" | "BS" | "BFA" | "BSN"  // Bachelor's degrees
  | "MA" | "MS" | "MEd" | "MBA"  // Master's degrees
  | "JD" | "PhD";         // Professional/Doctoral degrees

export type TemplateDifficulty = "standard" | "accelerated" | "intensive";

export type TemplateRequirementType = 
  | "core"
  | "elective" 
  | "major"
  | "general_ed"
  | "clinical"
  | "practicum"
  | "capstone"
  | "thesis";

// Template requirements specification structure
export interface RequirementSpec {
  core: RequirementGroup[];
  electives: RequirementGroup[];
  generalEducation: RequirementGroup[];
  major: RequirementGroup[];
  capstone?: RequirementGroup;
  clinical?: RequirementGroup[];
  practicum?: RequirementGroup[];
  thesis?: RequirementGroup;
}

export interface RequirementGroup {
  id: string;
  title: string;
  description: string;
  creditHours: number;
  courses: CourseRequirement[];
  constraints?: RequirementConstraints;
}

export interface CourseRequirement {
  courseCode?: string;
  subject?: string;
  level?: number;
  creditHours: number;
  title?: string;
  prerequisites?: string[];
  isRequired: boolean;
}

export interface RequirementConstraints {
  minGrade?: string;
  maxCourses?: number;
  minCourses?: number;
  mustTakeInSequence?: boolean;
  preferredTerms?: string[];
}

// Template recommended sequence structure
export interface RecommendedSequence {
  totalTerms: number;
  termsPerYear: number;
  terms: TermPlan[];
}

export interface TermPlan {
  termNumber: number;
  termName: string; // "Fall Year 1", "Spring Year 2", etc.
  recommendedCredits: number;
  courses: PlannedCourse[];
  notes?: string;
}

export interface PlannedCourse {
  courseCode: string;
  title: string;
  creditHours: number;
  requirementCategory: string;
  isRequired: boolean;
  prerequisites?: string[];
  notes?: string;
}

// =============================================================================
// TRANSFER CREDIT EVALUATION AND ARTICULATION AGREEMENTS SYSTEM
// =============================================================================

// External Institutions - Partner schools and universities for transfer credit evaluation
export const externalInstitutions = pgTable("external_institutions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Institution Identity
  name: text("name").notNull(),
  shortName: text("short_name"),
  type: text("type").notNull().default("college"), // college, university, community_college, technical, military, international
  accreditation: text("accreditation").array().notNull().default([]), // Accrediting bodies
  
  // Institution Details
  city: text("city"),
  state: text("state"),
  country: text("country").notNull().default("USA"),
  website: text("website"),
  
  // Academic System Information
  academicSystem: text("academic_system").notNull().default("semester"), // semester, quarter, trimester
  creditSystem: text("credit_system").notNull().default("credit_hours"), // credit_hours, units, ects
  gradeScale: jsonb("grade_scale").notNull().default({"A": 4.0, "B": 3.0, "C": 2.0, "D": 1.0, "F": 0.0}),
  
  // Transfer Credit Policies
  isActive: boolean("is_active").notNull().default(true),
  hasArticulationAgreement: boolean("has_articulation_agreement").notNull().default(false),
  trustLevel: text("trust_level").notNull().default("standard"), // high, standard, requires_review
  
  // Data Management
  lastVerified: timestamp("last_verified"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueNamePerTenant: unique("unique_external_institution_per_tenant").on(table.tenantId, table.name),
  };
});

// Articulation Agreements - Formal transfer agreements between institutions
export const articulationAgreements = pgTable("articulation_agreements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  externalInstitutionId: varchar("external_institution_id").notNull().references(() => externalInstitutions.id),
  
  // Agreement Details
  title: text("title").notNull(),
  agreementType: text("agreement_type").notNull().default("general"), // general, program_specific, course_specific
  targetProgram: text("target_program"), // Specific degree program if applicable
  
  // Agreement Terms
  effectiveDate: timestamp("effective_date").notNull(),
  expirationDate: timestamp("expiration_date"),
  maxTransferCredits: integer("max_transfer_credits"),
  minGradeRequired: text("min_grade_required").notNull().default("C"),
  
  // Agreement Status
  status: text("status").notNull().default("active"), // active, pending, expired, suspended
  approvedBy: text("approved_by"), // Administrator who approved
  
  // Terms and Conditions
  conditions: jsonb("conditions").notNull().default({}), // Special conditions or requirements
  exclusions: text("exclusions").array().default([]), // Course codes or subjects excluded
  
  // Documentation
  documentUrl: text("document_url"), // Link to official agreement document
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Course Equivalencies - Specific course-to-course transfer mappings
export const courseEquivalencies = pgTable("course_equivalencies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Source Course (from external institution)
  externalInstitutionId: varchar("external_institution_id").notNull().references(() => externalInstitutions.id),
  externalCourseCode: text("external_course_code").notNull(),
  externalCourseTitle: text("external_course_title"),
  externalCreditHours: decimal("external_credit_hours", { precision: 3, scale: 1 }).notNull(),
  externalCreditSystem: text("external_credit_system").notNull().default("credit_hours"),
  
  // Target Course (receiving institution)
  internalCourseId: varchar("internal_course_id").references(() => courses.id), // May be null for generic transfer
  internalCourseCode: text("internal_course_code"), // May be generic like "ELECTIVE"
  internalCourseTitle: text("internal_course_title"),
  transferCreditValue: decimal("transfer_credit_value", { precision: 3, scale: 1 }).notNull(),
  
  // Equivalency Details
  equivalencyType: text("equivalency_type").notNull().default("direct"), // direct, substitute, generic, no_credit
  subjectArea: text("subject_area"), // For generic transfers
  requirementCategory: text("requirement_category"), // Which degree requirement this satisfies
  
  // Quality Assurance
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  reviewRequired: boolean("review_required").notNull().default(false),
  
  // Additional Conditions
  minGrade: text("min_grade").notNull().default("C"),
  maxAge: integer("max_age"), // Maximum age of credit in years
  conditions: jsonb("conditions").default({}), // Special conditions
  
  // Status and Versioning
  isActive: boolean("is_active").notNull().default(true),
  effectiveDate: timestamp("effective_date").notNull(),
  expirationDate: timestamp("expiration_date"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueEquivalencyPerTenant: unique("unique_equivalency_per_tenant").on(
      table.tenantId, 
      table.externalInstitutionId, 
      table.externalCourseCode
    ),
  };
});

// Transfer Credit Applications - Student requests for transfer credit evaluation
export const transferCreditApplications = pgTable("transfer_credit_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Application Details
  applicationNumber: text("application_number").notNull(), // Sequential number for tracking
  submissionType: text("submission_type").notNull().default("transcript"), // transcript, syllabus, portfolio
  
  // External Institution Information
  externalInstitutionId: varchar("external_institution_id").references(() => externalInstitutions.id),
  institutionName: text("institution_name").notNull(), // May be manual entry if not in system
  institutionType: text("institution_type"),
  
  // Application Status
  status: text("status").notNull().default("submitted"), // submitted, under_review, pending_documents, approved, rejected
  priority: text("priority").notNull().default("standard"), // urgent, standard, low
  
  // Processing Information
  assignedEvaluatorId: varchar("assigned_evaluator_id").references(() => users.id),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  reviewStartedAt: timestamp("review_started_at"),
  completedAt: timestamp("completed_at"),
  expectedCompletionDate: timestamp("expected_completion_date"),
  
  // Evaluation Summary
  totalCourses: integer("total_courses").default(0),
  totalCreditsRequested: decimal("total_credits_requested", { precision: 5, scale: 1 }).default('0'),
  totalCreditsAwarded: decimal("total_credits_awarded", { precision: 5, scale: 1 }).default('0'),
  
  // Documents and Communication
  transcriptUrl: text("transcript_url"),
  supportingDocuments: text("supporting_documents").array().default([]),
  evaluatorNotes: text("evaluator_notes"),
  studentNotes: text("student_notes"),
  
  // Appeals and Revisions
  hasAppeal: boolean("has_appeal").notNull().default(false),
  appealReason: text("appeal_reason"),
  appealedAt: timestamp("appealed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueApplicationNumberPerTenant: unique("unique_application_number_per_tenant").on(
      table.tenantId, 
      table.applicationNumber
    ),
  };
});

// Transfer Credit Evaluations - Individual course evaluations within applications
export const transferCreditEvaluations = pgTable("transfer_credit_evaluations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  applicationId: varchar("application_id").notNull().references(() => transferCreditApplications.id),
  
  // Source Course Information
  externalCourseCode: text("external_course_code").notNull(),
  externalCourseTitle: text("external_course_title").notNull(),
  externalCreditHours: decimal("external_credit_hours", { precision: 3, scale: 1 }).notNull(),
  externalGrade: text("external_grade"),
  completionDate: timestamp("completion_date"),
  
  // Evaluation Decision
  decision: text("decision").notNull().default("pending"), // approved, denied, conditional, pending
  equivalencyId: varchar("equivalency_id").references(() => courseEquivalencies.id), // Pre-established equivalency used
  
  // Transfer Details
  internalCourseId: varchar("internal_course_id").references(() => courses.id),
  internalCourseCode: text("internal_course_code"),
  transferCreditValue: decimal("transfer_credit_value", { precision: 3, scale: 1 }),
  subjectArea: text("subject_area"),
  requirementCategory: text("requirement_category"),
  
  // Evaluation Reasoning
  evaluationMethod: text("evaluation_method").notNull().default("equivalency"), // equivalency, syllabus_review, competency_exam, portfolio
  evaluatorReasoning: text("evaluator_reasoning"),
  conditions: jsonb("conditions").default({}), // Any special conditions on the transfer
  
  // Quality Control
  evaluatedBy: varchar("evaluated_by").notNull().references(() => users.id),
  evaluatedAt: timestamp("evaluated_at").notNull().defaultNow(),
  reviewedBy: varchar("reviewed_by").references(() => users.id), // Second review if required
  reviewedAt: timestamp("reviewed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Transfer Credit Appeals - Appeals for denied or disputed evaluations
export const transferCreditAppeals = pgTable("transfer_credit_appeals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  applicationId: varchar("application_id").notNull().references(() => transferCreditApplications.id),
  evaluationId: varchar("evaluation_id").references(() => transferCreditEvaluations.id), // Null for general appeals
  
  // Appeal Details
  appealReason: text("appeal_reason").notNull(),
  studentJustification: text("student_justification").notNull(),
  additionalDocuments: text("additional_documents").array().default([]),
  
  // Processing
  status: text("status").notNull().default("submitted"), // submitted, under_review, resolved, closed
  assignedReviewerId: varchar("assigned_reviewer_id").references(() => users.id),
  
  // Resolution
  resolution: text("resolution"), // approved, denied, modified
  resolutionReasoning: text("resolution_reasoning"),
  newEvaluationId: varchar("new_evaluation_id").references(() => transferCreditEvaluations.id), // If evaluation was modified
  
  // Timeline
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  resolvedAt: timestamp("resolved_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Transfer Credit Audit Trail - Track all changes and decisions for compliance
export const transferCreditAuditTrail = pgTable("transfer_credit_audit_trail", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Entity References
  entityType: text("entity_type").notNull(), // application, evaluation, appeal, equivalency
  entityId: varchar("entity_id").notNull(),
  
  // Action Details
  action: text("action").notNull(), // created, updated, approved, denied, appealed
  performedBy: varchar("performed_by").notNull().references(() => users.id),
  performedAt: timestamp("performed_at").notNull().defaultNow(),
  
  // Change Tracking
  fieldChanged: text("field_changed"),
  oldValue: text("old_value"),
  newValue: text("new_value"),
  changeReason: text("change_reason"),
  
  // Additional Context
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  sessionId: text("session_id"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// =============================================================================
// TRANSFER CREDIT EVALUATION SCHEMAS AND TYPES
// =============================================================================

// External Institution schemas
export const insertExternalInstitutionSchema = createInsertSchema(externalInstitutions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  type: z.enum(["college", "university", "community_college", "technical", "military", "international"]),
  academicSystem: z.enum(["semester", "quarter", "trimester"]),
  creditSystem: z.enum(["credit_hours", "units", "ects"]),
  trustLevel: z.enum(["high", "standard", "requires_review"]),
  accreditation: z.array(z.string()).default([]),
});

// Articulation Agreement schemas
export const insertArticulationAgreementSchema = createInsertSchema(articulationAgreements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  agreementType: z.enum(["general", "program_specific", "course_specific"]),
  status: z.enum(["active", "pending", "expired", "suspended"]),
  conditions: z.record(z.any()).default({}),
  exclusions: z.array(z.string()).default([]),
});

// Course Equivalency schemas
export const insertCourseEquivalencySchema = createInsertSchema(courseEquivalencies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  equivalencyType: z.enum(["direct", "substitute", "generic", "no_credit"]),
  externalCreditHours: z.number().min(0.5).max(20),
  transferCreditValue: z.number().min(0).max(20),
  conditions: z.record(z.any()).default({}),
});

// Transfer Credit Application schemas
export const insertTransferCreditApplicationSchema = createInsertSchema(transferCreditApplications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  submissionType: z.enum(["transcript", "syllabus", "portfolio"]),
  status: z.enum(["submitted", "under_review", "pending_documents", "approved", "rejected"]),
  priority: z.enum(["urgent", "standard", "low"]),
  supportingDocuments: z.array(z.string()).default([]),
});

// Transfer Credit Evaluation schemas
export const insertTransferCreditEvaluationSchema = createInsertSchema(transferCreditEvaluations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  decision: z.enum(["approved", "denied", "conditional", "pending"]),
  evaluationMethod: z.enum(["equivalency", "syllabus_review", "competency_exam", "portfolio"]),
  externalCreditHours: z.number().min(0.5).max(20),
  transferCreditValue: z.number().min(0).max(20).optional(),
  conditions: z.record(z.any()).default({}),
});

// Transfer Credit Appeal schemas
export const insertTransferCreditAppealSchema = createInsertSchema(transferCreditAppeals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  status: z.enum(["submitted", "under_review", "resolved", "closed"]),
  resolution: z.enum(["approved", "denied", "modified"]).optional(),
  additionalDocuments: z.array(z.string()).default([]),
});

// =============================================================================
// TRANSFER CREDIT EVALUATION TYPES
// =============================================================================

// Table types
export type ExternalInstitution = typeof externalInstitutions.$inferSelect;
export type InsertExternalInstitution = z.infer<typeof insertExternalInstitutionSchema>;

export type ArticulationAgreement = typeof articulationAgreements.$inferSelect;
export type InsertArticulationAgreement = z.infer<typeof insertArticulationAgreementSchema>;

export type CourseEquivalency = typeof courseEquivalencies.$inferSelect;
export type InsertCourseEquivalency = z.infer<typeof insertCourseEquivalencySchema>;

export type TransferCreditApplication = typeof transferCreditApplications.$inferSelect;
export type InsertTransferCreditApplication = z.infer<typeof insertTransferCreditApplicationSchema>;

export type TransferCreditEvaluation = typeof transferCreditEvaluations.$inferSelect;
export type InsertTransferCreditEvaluation = z.infer<typeof insertTransferCreditEvaluationSchema>;

export type TransferCreditAppeal = typeof transferCreditAppeals.$inferSelect;
export type InsertTransferCreditAppeal = z.infer<typeof insertTransferCreditAppealSchema>;

export type TransferCreditAuditTrail = typeof transferCreditAuditTrail.$inferSelect;

// Complex types for transfer credit operations
export interface TransferCreditApplicationWithDetails extends TransferCreditApplication {
  student: Student;
  externalInstitution?: ExternalInstitution;
  evaluations: TransferCreditEvaluation[];
  appeals: TransferCreditAppeal[];
  evaluator?: User;
}

export interface TransferCreditEvaluationWithDetails extends TransferCreditEvaluation {
  application: TransferCreditApplication;
  equivalency?: CourseEquivalency;
  internalCourse?: Course;
  evaluator: User;
  reviewer?: User;
}

export interface ArticulationAgreementWithDetails extends ArticulationAgreement {
  externalInstitution: ExternalInstitution;
  relatedEquivalencies: CourseEquivalency[];
}

// Transfer credit search and filtering
export interface TransferCreditSearchFilters {
  status?: string[];
  institutionId?: string;
  evaluatorId?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  subjectArea?: string[];
  priority?: string[];
  hasAppeals?: boolean;
}

export interface TransferCreditStatistics {
  totalApplications: number;
  pendingApplications: number;
  completedApplications: number;
  averageProcessingTime: number; // in days
  approvalRate: number; // percentage
  topExternalInstitutions: Array<{
    institutionName: string;
    applicationCount: number;
  }>;
  creditsBySubjectArea: Record<string, number>;
}

// Course equivalency search and matching
export interface EquivalencySearchRequest {
  externalInstitutionId?: string;
  externalCourseCode?: string;
  externalCourseTitle?: string;
  subjectArea?: string;
  creditRange?: {
    min: number;
    max: number;
  };
}

export interface EquivalencySearchResult {
  equivalencies: CourseEquivalency[];
  suggestedMatches: Array<{
    course: Course;
    similarity: number;
    matchReason: string;
  }>;
  institutionStats: {
    totalEquivalencies: number;
    subjectAreas: string[];
  };
}

// Bulk transfer credit operations
export interface BulkTransferCreditRequest {
  applicationId: string;
  evaluations: Array<{
    externalCourseCode: string;
    externalCourseTitle: string;
    externalCreditHours: number;
    externalGrade?: string;
    completionDate?: string;
    suggestedEquivalencyId?: string;
    evaluatorNotes?: string;
  }>;
}

export interface BulkTransferCreditResult {
  successCount: number;
  failureCount: number;
  warnings: string[];
  errors: string[];
  createdEvaluations: TransferCreditEvaluation[];
}

// ===============================
// COMPREHENSIVE ACADEMIC PLANNING SYSTEM
// ===============================

// Schedule Optimization Tables

// Student schedules - saved course scheduling configurations
export const studentSchedules = pgTable("student_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Student and term
  studentId: varchar("student_id").notNull().references(() => students.id),
  academicTerm: text("academic_term").notNull(), // Fall 2024, Spring 2025, etc.
  academicYear: text("academic_year").notNull(), // 2024-2025
  
  // Schedule metadata
  name: text("name").notNull().default("My Schedule"),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  status: text("status").notNull().default("draft"), // draft, published, locked, archived
  
  // Schedule configuration
  scheduleData: jsonb("schedule_data").notNull(), // Complete schedule configuration
  totalCredits: decimal("total_credits", { precision: 4, scale: 1 }).notNull(),
  
  // Optimization metrics
  conflictCount: integer("conflict_count").notNull().default(0),
  workloadScore: decimal("workload_score", { precision: 4, scale: 2 }), // Calculated workload difficulty
  balanceScore: decimal("balance_score", { precision: 4, scale: 2 }), // Time distribution balance
  feasibilityScore: decimal("feasibility_score", { precision: 4, scale: 2 }), // Overall schedule feasibility
  
  // Sharing and collaboration
  isShared: boolean("is_shared").notNull().default(false),
  sharedWith: text("shared_with").array(), // Array of user IDs who can view
  advisorApproved: boolean("advisor_approved").notNull().default(false),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Schedule time slots - individual time blocks in a schedule
export const scheduleTimeSlots = pgTable("schedule_time_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scheduleId: varchar("schedule_id").notNull().references(() => studentSchedules.id, { onDelete: "cascade" }),
  
  // Course information
  courseId: varchar("course_id").notNull().references(() => courses.id),
  courseOfferingId: varchar("course_offering_id"), // Specific section/offering
  instructorId: varchar("instructor_id"), // If instructor info is available
  
  // Time and location
  dayOfWeek: text("day_of_week").notNull(), // monday, tuesday, wednesday, etc.
  startTime: text("start_time").notNull(), // HH:MM format
  endTime: text("end_time").notNull(), // HH:MM format
  location: text("location"), // Room/building
  buildingCode: text("building_code"),
  roomNumber: text("room_number"),
  
  // Slot metadata
  sessionType: text("session_type").notNull().default("lecture"), // lecture, lab, seminar, online
  isOnline: boolean("is_online").notNull().default(false),
  isOptional: boolean("is_optional").notNull().default(false), // For optional lab sessions, etc.
  
  // Conflict tracking
  hasConflicts: boolean("has_conflicts").notNull().default(false),
  conflictingSlots: text("conflicting_slots").array(), // IDs of conflicting slots
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Schedule conflicts - detected conflicts and resolutions
export const scheduleConflicts = pgTable("schedule_conflicts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scheduleId: varchar("schedule_id").notNull().references(() => studentSchedules.id, { onDelete: "cascade" }),
  
  // Conflict details
  conflictType: text("conflict_type").notNull(), // time_overlap, prerequisite_missing, credit_overload, location_conflict
  severity: text("severity").notNull(), // low, medium, high, critical
  status: text("status").notNull().default("active"), // active, resolved, ignored
  
  // Affected entities
  affectedSlots: text("affected_slots").array().notNull(), // Array of time slot IDs
  affectedCourses: text("affected_courses").array().notNull(), // Array of course IDs
  
  // Conflict description
  title: text("title").notNull(),
  description: text("description").notNull(),
  suggestedResolution: text("suggested_resolution"), // AI-generated suggestion
  
  // Resolution tracking
  resolvedAt: timestamp("resolved_at"),
  resolutionMethod: text("resolution_method"), // manual_fix, alternative_section, course_removal, etc.
  resolutionNotes: text("resolution_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// GPA Calculation Tables

// GPA calculations - stored calculation results for various scenarios
export const gpaCalculations = pgTable("gpa_calculations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Student and calculation metadata
  studentId: varchar("student_id").notNull().references(() => students.id),
  calculationType: text("calculation_type").notNull(), // current, projected, what_if, scenario
  calculationName: text("calculation_name"), // User-defined name for saved calculations
  
  // GPA values
  gpaValue: decimal("gpa_value", { precision: 4, scale: 3 }).notNull(),
  gpaScale: decimal("gpa_scale", { precision: 3, scale: 1 }).notNull().default('4.0'), // 4.0, 5.0, etc.
  qualityPoints: decimal("quality_points", { precision: 8, scale: 3 }).notNull(),
  creditHours: decimal("credit_hours", { precision: 6, scale: 1 }).notNull(),
  
  // Context and scope
  academicTerm: text("academic_term"), // Specific term or null for cumulative
  dateRange: jsonb("date_range"), // {start: date, end: date}
  courseScope: text("course_scope"), // all, degree_requirements, major_only, etc.
  
  // Calculation details
  includedCourses: text("included_courses").array().notNull(), // Array of course IDs
  gradeBreakdown: jsonb("grade_breakdown").notNull(), // Grade distribution
  calculationParameters: jsonb("calculation_parameters"), // Settings used for calculation
  
  // Projections and scenarios
  isProjected: boolean("is_projected").notNull().default(false),
  projectedTerms: text("projected_terms").array(), // Future terms included
  projectedGrades: jsonb("projected_grades"), // Assumed grades for projections
  
  // Tracking and audit
  calculatedAt: timestamp("calculated_at").notNull().defaultNow(),
  calculatedBy: varchar("calculated_by").references(() => users.id),
  isOfficial: boolean("is_official").notNull().default(false), // Official vs user calculation
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// GPA scenarios - what-if analysis scenarios
export const gpaScenarios = pgTable("gpa_scenarios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Scenario metadata
  name: text("name").notNull(),
  description: text("description"),
  scenarioType: text("scenario_type").notNull(), // grade_improvement, course_retake, additional_courses, graduation_plan
  
  // Scenario configuration
  baseGpaCalculationId: varchar("base_gpa_calculation_id").references(() => gpaCalculations.id),
  courseChanges: jsonb("course_changes").notNull(), // Changes to apply
  gradeAssumptions: jsonb("grade_assumptions").notNull(), // Grade assumptions for future courses
  
  // Results
  projectedGpa: decimal("projected_gpa", { precision: 4, scale: 3 }),
  gpaChange: decimal("gpa_change", { precision: 4, scale: 3 }), // Difference from base
  confidenceLevel: decimal("confidence_level", { precision: 4, scale: 3 }), // 0-1 scale
  
  // Feasibility analysis
  feasibilityScore: decimal("feasibility_score", { precision: 4, scale: 2 }), // 0-100 scale
  requiredEffort: text("required_effort"), // low, medium, high, extreme
  recommendations: text("recommendations").array(), // AI-generated recommendations
  
  // Sharing and persistence
  isFavorite: boolean("is_favorite").notNull().default(false),
  isShared: boolean("is_shared").notNull().default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Workload Prediction Tables

// Course difficulty profiles - historical difficulty data for courses
export const courseDifficultyProfiles = pgTable("course_difficulty_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Course identification
  courseId: varchar("course_id").notNull().references(() => courses.id),
  instructorId: varchar("instructor_id"), // Instructor-specific profiles if applicable
  academicTerm: text("academic_term"), // Term-specific or null for general
  
  // Difficulty metrics
  difficultyScore: decimal("difficulty_score", { precision: 4, scale: 2 }).notNull(), // 1-10 scale
  workloadHours: decimal("workload_hours", { precision: 4, scale: 1 }).notNull(), // Hours per week
  
  // Detailed breakdown
  lectureHours: decimal("lecture_hours", { precision: 4, scale: 1 }).notNull(),
  studyHours: decimal("study_hours", { precision: 4, scale: 1 }).notNull(),
  assignmentHours: decimal("assignment_hours", { precision: 4, scale: 1 }).notNull(),
  examPrepHours: decimal("exam_prep_hours", { precision: 4, scale: 1 }).notNull(),
  
  // Success metrics
  averageGrade: decimal("average_grade", { precision: 4, scale: 3 }),
  passRate: decimal("pass_rate", { precision: 4, scale: 3 }), // 0-1 scale
  withdrawalRate: decimal("withdrawal_rate", { precision: 4, scale: 3 }), // 0-1 scale
  
  // Factors influencing difficulty
  difficultyFactors: jsonb("difficulty_factors").notNull(), // Factors contributing to difficulty
  prerequisites: text("prerequisites").array(), // Required prerequisites
  recommendedPrep: text("recommended_prep").array(), // Recommended preparation
  
  // Data source and quality
  dataPoints: integer("data_points").notNull(), // Number of student records analyzed
  confidenceLevel: decimal("confidence_level", { precision: 4, scale: 3 }).notNull(), // 0-1 scale
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Student workload predictions - personalized workload predictions
export const studentWorkloadPredictions = pgTable("student_workload_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Prediction context
  academicTerm: text("academic_term").notNull(),
  scheduleId: varchar("schedule_id").references(() => studentSchedules.id),
  courseCombination: text("course_combination").array().notNull(), // Array of course IDs
  
  // Workload predictions
  totalWorkloadHours: decimal("total_workload_hours", { precision: 5, scale: 1 }).notNull(),
  dailyWorkloadDistribution: jsonb("daily_workload_distribution").notNull(), // Hours per day
  weeklyPeakLoad: decimal("weekly_peak_load", { precision: 4, scale: 1 }).notNull(),
  
  // Risk assessment
  overloadRisk: text("overload_risk").notNull(), // low, medium, high, critical
  burnoutProbability: decimal("burnout_probability", { precision: 4, scale: 3 }), // 0-1 scale
  successProbability: decimal("success_probability", { precision: 4, scale: 3 }), // 0-1 scale
  
  // Personalization factors
  studentPerformanceHistory: jsonb("student_performance_history"), // Historical performance data
  studyHabits: jsonb("study_habits"), // Study patterns and preferences
  personalFactors: jsonb("personal_factors"), // Work, family, health considerations
  
  // Recommendations
  recommendations: jsonb("recommendations").notNull(), // Specific recommendations
  alternativePlans: jsonb("alternative_plans"), // Alternative course combinations
  supportResources: text("support_resources").array(), // Recommended support resources
  
  // Prediction quality
  confidenceScore: decimal("confidence_score", { precision: 4, scale: 3 }).notNull(),
  modelVersion: text("model_version").notNull(), // Prediction model version
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Academic planning preferences - student planning preferences and constraints
export const academicPlanningPreferences = pgTable("academic_planning_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id).unique(),
  
  // Schedule preferences
  preferredStartTime: text("preferred_start_time"), // HH:MM format
  preferredEndTime: text("preferred_end_time"), // HH:MM format
  preferredDays: text("preferred_days").array(), // Array of day names
  maxDailyHours: decimal("max_daily_hours", { precision: 3, scale: 1 }),
  breakBetweenClasses: integer("break_between_classes"), // Minutes
  
  // Workload preferences
  maxCreditHours: decimal("max_credit_hours", { precision: 3, scale: 1 }),
  preferredWorkload: text("preferred_workload"), // light, moderate, heavy
  maxWeeklyStudyHours: decimal("max_weekly_study_hours", { precision: 4, scale: 1 }),
  
  // Course preferences
  preferredInstructors: text("preferred_instructors").array(),
  avoidInstructors: text("avoid_instructors").array(),
  preferredDeliveryModes: text("preferred_delivery_modes").array(), // in_person, online, hybrid
  preferredCourseTypes: text("preferred_course_types").array(),
  
  // Constraints and limitations
  workSchedule: jsonb("work_schedule"), // Work schedule constraints
  familyCommitments: jsonb("family_commitments"), // Family obligations
  transportationLimitations: jsonb("transportation_limitations"), // Transportation constraints
  healthConsiderations: jsonb("health_considerations"), // Health-related considerations
  
  // Goals and priorities
  graduationTarget: text("graduation_target"), // Target graduation term
  gpaGoal: decimal("gpa_goal", { precision: 3, scale: 2 }), // Target GPA
  careerGoals: text("career_goals").array(), // Career objectives
  priorityAreas: text("priority_areas").array(), // Focus areas
  
  // AI assistance preferences
  aiAssistanceLevel: text("ai_assistance_level").notNull().default("moderate"), // minimal, moderate, extensive
  riskTolerance: text("risk_tolerance").notNull().default("medium"), // low, medium, high
  notificationPreferences: jsonb("notification_preferences").notNull().default('{}'),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas for comprehensive planning tables
export const insertStudentScheduleSchema = createInsertSchema(studentSchedules).omit({
  id: true,
  conflictCount: true,
  workloadScore: true,
  balanceScore: true,
  feasibilityScore: true,
  createdAt: true,
  updatedAt: true,
});

export const insertScheduleTimeSlotSchema = createInsertSchema(scheduleTimeSlots).omit({
  id: true,
  hasConflicts: true,
  conflictingSlots: true,
  createdAt: true,
  updatedAt: true,
});

export const insertScheduleConflictSchema = createInsertSchema(scheduleConflicts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGpaCalculationSchema = createInsertSchema(gpaCalculations).omit({
  id: true,
  calculatedAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGpaScenarioSchema = createInsertSchema(gpaScenarios).omit({
  id: true,
  projectedGpa: true,
  gpaChange: true,
  confidenceLevel: true,
  feasibilityScore: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCourseDifficultyProfileSchema = createInsertSchema(courseDifficultyProfiles).omit({
  id: true,
  lastUpdated: true,
  createdAt: true,
});

export const insertStudentWorkloadPredictionSchema = createInsertSchema(studentWorkloadPredictions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAcademicPlanningPreferencesSchema = createInsertSchema(academicPlanningPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Type exports for comprehensive planning
export type StudentSchedule = typeof studentSchedules.$inferSelect;
export type InsertStudentSchedule = z.infer<typeof insertStudentScheduleSchema>;

export type ScheduleTimeSlot = typeof scheduleTimeSlots.$inferSelect;
export type InsertScheduleTimeSlot = z.infer<typeof insertScheduleTimeSlotSchema>;

export type ScheduleConflict = typeof scheduleConflicts.$inferSelect;
export type InsertScheduleConflict = z.infer<typeof insertScheduleConflictSchema>;

export type GpaCalculation = typeof gpaCalculations.$inferSelect;
export type InsertGpaCalculation = z.infer<typeof insertGpaCalculationSchema>;

export type GpaScenario = typeof gpaScenarios.$inferSelect;
export type InsertGpaScenario = z.infer<typeof insertGpaScenarioSchema>;

export type CourseDifficultyProfile = typeof courseDifficultyProfiles.$inferSelect;
export type InsertCourseDifficultyProfile = z.infer<typeof insertCourseDifficultyProfileSchema>;

export type StudentWorkloadPrediction = typeof studentWorkloadPredictions.$inferSelect;
export type InsertStudentWorkloadPrediction = z.infer<typeof insertStudentWorkloadPredictionSchema>;

export type AcademicPlanningPreferences = typeof academicPlanningPreferences.$inferSelect;
export type InsertAcademicPlanningPreferences = z.infer<typeof insertAcademicPlanningPreferencesSchema>;

// Comprehensive Planning API Types

// Schedule optimization request and response types
export interface ScheduleOptimizationRequest {
  studentId: string;
  academicTerm: string;
  courseIds: string[];
  preferences?: Partial<AcademicPlanningPreferences>;
  constraints?: {
    maxCreditHours?: number;
    allowConflicts?: boolean;
    prioritizeBalance?: boolean;
    includeOnline?: boolean;
  };
}

export interface ScheduleOptimizationResult {
  schedules: Array<{
    id: string;
    name: string;
    totalCredits: number;
    conflictCount: number;
    workloadScore: number;
    balanceScore: number;
    feasibilityScore: number;
    timeSlots: ScheduleTimeSlot[];
    conflicts: ScheduleConflict[];
    recommendations: string[];
  }>;
  bestScheduleId: string;
  optimizationMetrics: {
    totalCombinationsEvaluated: number;
    processingTimeMs: number;
    conflictResolutionsSuggested: number;
  };
}

// GPA calculator request and response types
export interface GpaCalculationRequest {
  studentId: string;
  calculationType: 'current' | 'projected' | 'what_if' | 'scenario';
  academicTerm?: string;
  courseScope?: string;
  projectedGrades?: Record<string, string>; // courseId -> grade
  includeInProgress?: boolean;
}

export interface GpaCalculationResult {
  gpaValue: number;
  gpaScale: number;
  qualityPoints: number;
  creditHours: number;
  gradeBreakdown: Record<string, number>;
  includedCourses: Array<{
    courseId: string;
    courseCode: string;
    title: string;
    creditHours: number;
    grade: string;
    qualityPoints: number;
  }>;
  trendAnalysis?: {
    semesterGpas: Array<{
      term: string;
      gpa: number;
      credits: number;
    }>;
    trend: 'improving' | 'declining' | 'stable';
    trendStrength: number; // 0-1
  };
}

// What-if scenario analysis types
export interface WhatIfScenarioRequest {
  studentId: string;
  scenarioName: string;
  baseCalculationId?: string;
  courseChanges: Array<{
    action: 'add' | 'remove' | 'change_grade' | 'retake';
    courseId: string;
    newGrade?: string;
    creditHours?: number;
  }>;
  gradeAssumptions?: Record<string, string>;
}

export interface WhatIfScenarioResult {
  scenarioId: string;
  currentGpa: number;
  projectedGpa: number;
  gpaChange: number;
  confidenceLevel: number;
  feasibilityScore: number;
  impactAnalysis: {
    mostImpactfulChanges: Array<{
      action: string;
      courseCode: string;
      gpaImpact: number;
    }>;
    riskFactors: string[];
    recommendations: string[];
  };
  timeline: Array<{
    term: string;
    plannedCourses: string[];
    expectedGpa: number;
  }>;
}

// Workload prediction request and response types
export interface WorkloadPredictionRequest {
  studentId: string;
  courseIds: string[];
  academicTerm: string;
  scheduleId?: string;
  personalFactors?: {
    workHours?: number;
    commute?: boolean;
    familyCommitments?: string;
    healthFactors?: string[];
  };
}

export interface WorkloadPredictionResult {
  totalWorkloadHours: number;
  dailyWorkloadDistribution: Record<string, number>; // day -> hours
  weeklyPeakLoad: number;
  overloadRisk: 'low' | 'medium' | 'high' | 'critical';
  burnoutProbability: number;
  successProbability: number;
  courseBreakdown: Array<{
    courseId: string;
    courseCode: string;
    weeklyHours: number;
    difficultyScore: number;
    contributionToOverload: number;
  }>;
  recommendations: Array<{
    type: 'schedule_adjustment' | 'study_strategy' | 'resource_recommendation' | 'course_substitution';
    priority: 'high' | 'medium' | 'low';
    description: string;
    expectedImpact: string;
  }>;
  alternativePlans?: Array<{
    modifiedCourseIds: string[];
    projectedWorkload: number;
    feasibilityImprovement: number;
  }>;
}

// Comprehensive planning dashboard summary
export interface PlanningDashboardSummary {
  currentSchedule?: {
    scheduleId: string;
    name: string;
    totalCredits: number;
    conflictCount: number;
    feasibilityScore: number;
  };
  currentGpa: {
    value: number;
    trend: 'improving' | 'declining' | 'stable';
    semesterChange: number;
  };
  workloadAnalysis: {
    currentLoad: 'light' | 'moderate' | 'heavy' | 'overloaded';
    weeklyHours: number;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
  };
  upcomingDeadlines: Array<{
    type: 'registration' | 'schedule_submission' | 'advisor_meeting';
    description: string;
    dueDate: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  recommendations: Array<{
    category: 'schedule' | 'gpa' | 'workload' | 'general';
    message: string;
    actionRequired: boolean;
  }>;
}

// =============================================================================
// SPECIALIZED INTEGRATIONS: ROTC PROGRAM SUPPORT
// =============================================================================

// ROTC Programs table - Military education pathway integration
export const rotcPrograms = pgTable("rotc_programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Program Identity
  branch: text("branch").notNull(), // Army, Navy, Air Force, Marines, Space Force
  programName: text("program_name").notNull(), // e.g., "Army ROTC", "Naval ROTC"
  unit: text("unit"), // Unit designation (e.g., "Demon Battalion")
  
  // Program Configuration
  isActive: boolean("is_active").notNull().default(true),
  requiresScholarship: boolean("requires_scholarship").notNull().default(false),
  commissioning_type: text("commissioning_type").notNull().default("officer"), // officer, enlisted
  
  // Academic Integration
  requiredMilitaryScience: jsonb("required_military_science").notNull().default([]), // Course requirements by year
  physicalFitness: jsonb("physical_fitness").notNull().default({}), // PT test requirements
  leadership_lab: jsonb("leadership_lab").notNull().default({}), // Lab requirements
  
  // Service Obligation
  serviceCommitment: jsonb("service_commitment").notNull().default({
    "activeYears": 4,
    "reserveYears": 4,
    "totalYears": 8
  }),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ROTC Cadet Enrollment - Students in ROTC programs
export const rotcCadets = pgTable("rotc_cadets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  rotcProgramId: varchar("rotc_program_id").notNull().references(() => rotcPrograms.id),
  
  // Cadet Status
  cadetRank: text("cadet_rank"), // Cadet rank/position
  contractStatus: text("contract_status").notNull().default("non_contract"), // non_contract, contract, scholarship
  enrollmentYear: integer("enrollment_year").notNull(), // Year started ROTC
  expectedCommissioning: text("expected_commissioning"), // Graduation/commission term
  
  // Academic Standing
  academicStatus: text("academic_status").notNull().default("active"), // active, academic_probation, disenrolled
  gpa: decimal("gpa", { precision: 3, scale: 2 }),
  militaryGpa: decimal("military_gpa", { precision: 3, scale: 2 }), // ROTC course GPA
  
  // Career Planning
  preferredBranch: text("preferred_branch"), // Desired military occupational specialty
  alternativeBranches: text("alternative_branches").array().default([]),
  specialPrograms: text("special_programs").array().default([]), // Airborne, Ranger, etc.
  
  // Scholarship Information
  scholarshipType: text("scholarship_type"), // 4-year, 3-year, 2-year, etc.
  scholarshipValue: decimal("scholarship_value", { precision: 10, scale: 2 }),
  stipendAmount: decimal("stipend_amount", { precision: 8, scale: 2 }),
  
  // Service Obligation Tracking
  serviceObligationStart: timestamp("service_obligation_start"),
  serviceObligationEnd: timestamp("service_obligation_end"),
  obligationStatus: text("obligation_status").default("pending"), // pending, active, fulfilled, deferred
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniqueCadetPerProgram: unique("unique_cadet_per_program").on(table.studentId, table.rotcProgramId),
  };
});

// ROTC Course Requirements - Military science and leadership courses
export const rotcCourseRequirements = pgTable("rotc_course_requirements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  rotcProgramId: varchar("rotc_program_id").notNull().references(() => rotcPrograms.id),
  
  // Course Information
  courseId: varchar("course_id").references(() => courses.id),
  courseCode: text("course_code").notNull(), // e.g., "MSL 101", "NAVS 201"
  courseTitle: text("course_title").notNull(),
  creditHours: decimal("credit_hours", { precision: 3, scale: 1 }).notNull(),
  
  // Requirement Details
  academicLevel: text("academic_level").notNull(), // freshman, sophomore, junior, senior
  isRequired: boolean("is_required").notNull().default(true),
  isElective: boolean("is_elective").notNull().default(false),
  prerequisite: text("prerequisite"),
  
  // Course Components
  hasLab: boolean("has_lab").notNull().default(false),
  hasFieldTraining: boolean("has_field_training").notNull().default(false),
  leadershipComponent: boolean("leadership_component").notNull().default(false),
  
  // Scheduling
  typicalTerm: text("typical_term"), // Fall, Spring, Summer when typically offered
  frequency: text("frequency").default("annual"), // annual, biennial, on_demand
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ROTC Training Events - Field training, camps, special events
export const rotcTrainingEvents = pgTable("rotc_training_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  rotcProgramId: varchar("rotc_program_id").notNull().references(() => rotcPrograms.id),
  
  // Event Details
  eventName: text("event_name").notNull(),
  eventType: text("event_type").notNull(), // field_training_exercise, advanced_camp, leadership_seminar, etc.
  location: text("location"),
  
  // Scheduling
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  registrationDeadline: timestamp("registration_deadline"),
  
  // Requirements
  eligibleYears: text("eligible_years").array().notNull(), // freshman, sophomore, etc.
  isRequired: boolean("is_required").notNull().default(false),
  maxParticipants: integer("max_participants"),
  
  // Academic Integration
  academicCredit: decimal("academic_credit", { precision: 3, scale: 1 }).default('0'),
  transcriptEntry: boolean("transcript_entry").notNull().default(false),
  
  // Additional Information
  description: text("description"),
  requirements: text("requirements"),
  equipment: text("equipment"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ROTC Physical Fitness Tracking
export const rotcFitnessRecords = pgTable("rotc_fitness_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  cadetId: varchar("cadet_id").notNull().references(() => rotcCadets.id),
  
  // Test Information
  testDate: timestamp("test_date").notNull(),
  testType: text("test_type").notNull(), // ACFT, PRT, PFT, etc.
  
  // Results
  overallScore: integer("overall_score"),
  passingScore: integer("passing_score"),
  passed: boolean("passed").notNull(),
  
  // Individual Events (flexible JSON structure for different test types)
  eventScores: jsonb("event_scores").notNull().default({}),
  
  // Performance Tracking
  improvement: integer("improvement"), // Score change from previous test
  category: text("category"), // Excellent, Good, Satisfactory, etc.
  
  // Notes
  notes: text("notes"),
  restrictions: text("restrictions"), // Medical or other limitations
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// =============================================================================
// SPECIALIZED INTEGRATIONS: CAREER PATHWAY ALIGNMENT  
// =============================================================================

// Career Pathways - Industry-specific degree pathway mappings
export const careerPathways = pgTable("career_pathways", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Pathway Identity
  pathwayName: text("pathway_name").notNull(),
  industryCategory: text("industry_category").notNull(), // Technology, Healthcare, Business, etc.
  jobFamily: text("job_family"), // Software Development, Nursing, Marketing, etc.
  
  // Pathway Details
  description: text("description"),
  targetJobTitles: text("target_job_titles").array().notNull(),
  skillsRequired: text("skills_required").array().notNull(),
  
  // Academic Requirements
  recommendedMajors: text("recommended_majors").array().notNull(),
  alternativeMajors: text("alternative_majors").array().default([]),
  minGpaRequirement: decimal("min_gpa_requirement", { precision: 3, scale: 2 }),
  
  // Market Data
  avgStartingSalary: decimal("avg_starting_salary", { precision: 10, scale: 2 }),
  avgMidCareerSalary: decimal("avg_mid_career_salary", { precision: 10, scale: 2 }),
  jobGrowthRate: decimal("job_growth_rate", { precision: 5, scale: 2 }), // Percentage
  marketOutlook: text("market_outlook"), // Excellent, Good, Fair, Poor
  
  // Geographic Data
  primaryMarkets: text("primary_markets").array().default([]), // Major cities/regions
  remoteWorkPercentage: decimal("remote_work_percentage", { precision: 5, scale: 2 }),
  
  // Data Sources and Freshness
  dataSource: text("data_source").notNull().default("manual"), // manual, bls, indeed, linkedin
  lastUpdated: timestamp("last_updated").notNull(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Professional Certifications - Industry certifications and credentials
export const professionalCertifications = pgTable("professional_certifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Certification Identity
  certificationName: text("certification_name").notNull(),
  issuingOrganization: text("issuing_organization").notNull(),
  certificationCode: text("certification_code"), // e.g., "PMP", "CISSP"
  
  // Certification Details
  description: text("description"),
  industryRelevance: text("industry_relevance").array().notNull(),
  requiredExperience: text("required_experience"), // Years or specific experience
  
  // Academic Preparation
  recommendedCourses: text("recommended_courses").array().default([]),
  preparationTimeHours: integer("preparation_time_hours"),
  
  // Certification Requirements
  examRequired: boolean("exam_required").notNull().default(true),
  examCost: decimal("exam_cost", { precision: 8, scale: 2 }),
  renewalRequired: boolean("renewal_required").notNull().default(true),
  renewalPeriodYears: integer("renewal_period_years"),
  
  // Value Proposition
  salaryBoost: decimal("salary_boost", { precision: 10, scale: 2 }), // Avg salary increase
  careerAdvancement: text("career_advancement"), // Description of advancement potential
  demandScore: integer("demand_score"), // 1-10 scale of employer demand
  
  // Prerequisites
  educationRequirements: text("education_requirements"),
  prerequisiteCertifications: text("prerequisite_certifications").array().default([]),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Student Career Planning - Individual career pathway tracking
export const studentCareerPlanning = pgTable("student_career_planning", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  
  // Primary Career Goals
  primaryPathwayId: varchar("primary_pathway_id").references(() => careerPathways.id),
  secondaryPathways: text("secondary_pathways").array().default([]), // Alternative pathways
  careerGoals: text("career_goals"),
  
  // Skills Assessment
  currentSkills: text("current_skills").array().default([]),
  targetSkills: text("target_skills").array().default([]),
  skillGaps: text("skill_gaps").array().default([]),
  
  // Professional Development Plan
  targetCertifications: text("target_certifications").array().default([]),
  internshipGoals: text("internship_goals"),
  networkingGoals: text("networking_goals"),
  
  // Market Preferences
  preferredLocations: text("preferred_locations").array().default([]),
  salaryExpectations: jsonb("salary_expectations").default({}),
  workStylePreference: text("work_style_preference"), // remote, hybrid, in_person
  
  // Progress Tracking
  planLastUpdated: timestamp("plan_last_updated").notNull().defaultNow(),
  advisorReviewDate: timestamp("advisor_review_date"),
  progressNotes: text("progress_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => {
  return {
    uniquePlanPerStudent: unique("unique_plan_per_student").on(table.studentId),
  };
});

// Industry Partnerships - Integration with employer programs
export const industryPartnerships = pgTable("industry_partnerships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Partner Organization
  companyName: text("company_name").notNull(),
  industryType: text("industry_type").notNull(),
  partnershipType: text("partnership_type").notNull(), // internship, job_placement, co_op, mentorship
  
  // Partnership Details
  description: text("description"),
  activePositions: integer("active_positions").default(0),
  applicationDeadlines: jsonb("application_deadlines").default({}),
  
  // Academic Requirements
  eligibleMajors: text("eligible_majors").array().notNull(),
  minGpaRequirement: decimal("min_gpa_requirement", { precision: 3, scale: 2 }),
  requiredSkills: text("required_skills").array().default([]),
  
  // Partnership Status
  isActive: boolean("is_active").notNull().default(true),
  contactInformation: jsonb("contact_information").notNull(),
  
  // Value Metrics
  placementRate: decimal("placement_rate", { precision: 5, scale: 2 }), // Percentage
  avgCompensation: decimal("avg_compensation", { precision: 10, scale: 2 }),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Alumni Career Tracking - Career outcome data for pathway validation
export const alumniCareerTracking = pgTable("alumni_career_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => institutions.id),
  
  // Alumni Information (anonymized for privacy)
  graduationYear: integer("graduation_year").notNull(),
  major: text("major").notNull(),
  degreeLevel: text("degree_level").notNull(),
  finalGpa: decimal("final_gpa", { precision: 3, scale: 2 }),
  
  // Career Outcomes
  firstJobTitle: text("first_job_title"),
  firstJobIndustry: text("first_job_industry"),
  firstJobSalary: decimal("first_job_salary", { precision: 10, scale: 2 }),
  timeToFirstJob: integer("time_to_first_job"), // Days after graduation
  
  // Current Career Data (if available)
  currentJobTitle: text("current_job_title"),
  currentIndustry: text("current_industry"),
  currentSalary: decimal("current_salary", { precision: 10, scale: 2 }),
  yearsExperience: integer("years_experience"),
  
  // Professional Development
  certifications: text("certifications").array().default([]),
  additionalEducation: text("additional_education").array().default([]),
  
  // Career Progression
  careerChanges: integer("career_changes").default(0),
  promotionCount: integer("promotion_count").default(0),
  
  // Geographic Data
  workLocation: text("work_location"),
  relocatedForWork: boolean("relocated_for_work").default(false),
  
  // Data Collection
  dataSource: text("data_source").notNull(), // survey, linkedin, manual
  lastUpdated: timestamp("last_updated").notNull(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// =============================================================================
// SPECIALIZED INTEGRATIONS: VALIDATION SCHEMAS AND TYPES
// =============================================================================

// ROTC Program schemas
export const insertRotcProgramSchema = createInsertSchema(rotcPrograms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRotcCadetSchema = createInsertSchema(rotcCadets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRotcCourseRequirementSchema = createInsertSchema(rotcCourseRequirements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRotcTrainingEventSchema = createInsertSchema(rotcTrainingEvents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRotcFitnessRecordSchema = createInsertSchema(rotcFitnessRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Career pathway schemas
export const insertCareerPathwaySchema = createInsertSchema(careerPathways).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProfessionalCertificationSchema = createInsertSchema(professionalCertifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudentCareerPlanningSchema = createInsertSchema(studentCareerPlanning).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertIndustryPartnershipSchema = createInsertSchema(industryPartnerships).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAlumniCareerTrackingSchema = createInsertSchema(alumniCareerTracking).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// ROTC type definitions
export type RotcProgram = typeof rotcPrograms.$inferSelect;
export type InsertRotcProgram = z.infer<typeof insertRotcProgramSchema>;
export type RotcCadet = typeof rotcCadets.$inferSelect;
export type InsertRotcCadet = z.infer<typeof insertRotcCadetSchema>;
export type RotcCourseRequirement = typeof rotcCourseRequirements.$inferSelect;
export type InsertRotcCourseRequirement = z.infer<typeof insertRotcCourseRequirementSchema>;
export type RotcTrainingEvent = typeof rotcTrainingEvents.$inferSelect;
export type InsertRotcTrainingEvent = z.infer<typeof insertRotcTrainingEventSchema>;
export type RotcFitnessRecord = typeof rotcFitnessRecords.$inferSelect;
export type InsertRotcFitnessRecord = z.infer<typeof insertRotcFitnessRecordSchema>;

// Career pathway type definitions  
export type CareerPathway = typeof careerPathways.$inferSelect;
export type InsertCareerPathway = z.infer<typeof insertCareerPathwaySchema>;
export type ProfessionalCertification = typeof professionalCertifications.$inferSelect;
export type InsertProfessionalCertification = z.infer<typeof insertProfessionalCertificationSchema>;
export type StudentCareerPlanning = typeof studentCareerPlanning.$inferSelect;
export type InsertStudentCareerPlanning = z.infer<typeof insertStudentCareerPlanningSchema>;
export type IndustryPartnership = typeof industryPartnerships.$inferSelect;
export type InsertIndustryPartnership = z.infer<typeof insertIndustryPartnershipSchema>;
export type AlumniCareerTracking = typeof alumniCareerTracking.$inferSelect;
export type InsertAlumniCareerTracking = z.infer<typeof insertAlumniCareerTrackingSchema>;

// ROTC API request/response types
export interface RotcDashboardSummary {
  cadet: RotcCadet & {
    program: RotcProgram;
    fitnessStatus: {
      lastTest: RotcFitnessRecord | null;
      nextTestDue: string;
      currentCategory: string;
      trend: 'improving' | 'declining' | 'stable';
    };
  };
  academicProgress: {
    militaryGpa: number;
    overallGpa: number;
    requiredCoursesCompleted: number;
    requiredCoursesTotal: number;
    upcomingRequirements: RotcCourseRequirement[];
  };
  commissioningTimeline: {
    expectedCommissioning: string;
    milestones: Array<{
      name: string;
      dueDate: string;
      completed: boolean;
      priority: 'high' | 'medium' | 'low';
    }>;
  };
  upcomingEvents: RotcTrainingEvent[];
  serviceObligationSummary: {
    activeYears: number;
    reserveYears: number;
    scholarshipValue: number;
    monthlyStipend: number;
  };
}

export interface RotcCommissioningTimelineRequest {
  cadetId: string;
  expectedGraduation: string;
  preferredBranch?: string;
  specialPrograms?: string[];
}

export interface RotcCommissioningTimelineResult {
  timeline: Array<{
    phase: string;
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    requirements: string[];
    isRequired: boolean;
  }>;
  criticalMilestones: Array<{
    name: string;
    date: string;
    description: string;
    priority: 'critical' | 'high' | 'medium';
  }>;
  serviceObligationDetails: {
    totalServiceYears: number;
    activeServiceYears: number;
    reserveServiceYears: number;
    branchOptions: string[];
    specialtyOptions: string[];
  };
}

// Career pathway API request/response types
export interface CareerPathwayAnalysisRequest {
  studentId: string;
  currentMajor: string;
  degreeLevel: string;
  currentGpa?: number;
  careerInterests?: string[];
  geographicPreference?: string[];
  salaryExpectations?: {
    minimum: number;
    target: number;
  };
}

export interface CareerPathwayAnalysisResult {
  recommendedPathways: Array<CareerPathway & {
    alignmentScore: number;
    reasonsForRecommendation: string[];
    skillsGapAnalysis: {
      currentSkills: string[];
      requiredSkills: string[];
      missingSkills: string[];
      coursesToFillGaps: string[];
    };
  }>;
  marketInsights: {
    jobAvailability: 'high' | 'medium' | 'low';
    salaryOutlook: {
      entry: number;
      midCareer: number;
      senior: number;
    };
    growthProjection: number;
    topEmployers: string[];
    inDemandLocations: string[];
  };
  certificationRecommendations: Array<ProfessionalCertification & {
    priorityScore: number;
    timeToComplete: string;
    prerequisites: string[];
    careerImpact: string;
  }>;
  similarAlumniOutcomes: Array<{
    graduationYear: number;
    firstJobTitle: string;
    currentJobTitle: string;
    timeToFirstJob: number;
    careerProgression: string;
  }>;
}

export interface SkillsGapAnalysisRequest {
  studentId: string;
  targetPathwayId?: string;
  targetJobTitles?: string[];
  currentSkills?: string[];
}

export interface SkillsGapAnalysisResult {
  currentSkillsAssessment: {
    technicalSkills: Array<{
      skill: string;
      level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
      source: 'coursework' | 'internship' | 'project' | 'self_reported';
    }>;
    softSkills: Array<{
      skill: string;
      level: 'developing' | 'competent' | 'advanced' | 'expert';
      source: string;
    }>;
  };
  targetSkillsProfile: {
    requiredSkills: Array<{
      skill: string;
      importance: 'critical' | 'important' | 'nice_to_have';
      minimumLevel: string;
    }>;
    preferredSkills: string[];
  };
  skillsGapAnalysis: {
    criticalGaps: Array<{
      skill: string;
      currentLevel: string;
      requiredLevel: string;
      recommendedCourses: string[];
      alternativeLearningPaths: string[];
    }>;
    developmentOpportunities: Array<{
      skill: string;
      developmentPath: string;
      timeToCompetency: string;
      resources: string[];
    }>;
  };
  actionPlan: Array<{
    priority: 'high' | 'medium' | 'low';
    action: string;
    timeline: string;
    resources: string[];
    successMetrics: string[];
  }>;
}

// Transfer Credit Enhanced API Types (extending existing ones)
export interface TransferCreditAnalysisRequest {
  studentId: string;
  transcriptText?: string;
  transcriptImage?: Buffer;
  externalInstitutionId?: string;
  courseData?: Array<{
    courseCode: string;
    courseTitle: string;
    creditHours: number;
    grade: string;
    semester: string;
    year: number;
  }>;
}

export interface TransferCreditAnalysisResult {
  automaticMatches: Array<{
    externalCourse: {
      code: string;
      title: string;
      credits: number;
    };
    internalCourse: {
      code: string;
      title: string;
      credits: number;
    };
    equivalencyType: 'direct' | 'substitute' | 'generic';
    confidence: number;
    reasoning: string;
  }>;
  requiresReview: Array<{
    externalCourse: {
      code: string;
      title: string;
      credits: number;
    };
    possibleMatches: Array<{
      internalCourse: string;
      confidence: number;
      notes: string;
    }>;
    reviewReason: string;
  }>;
  degreeRequirementImpact: {
    totalTransferCredits: number;
    maxAllowableCredits: number;
    requirementsFulfilled: Array<{
      requirementCategory: string;
      creditsFulfilled: number;
      creditsRequired: number;
      remainingCredits: number;
    }>;
    graduationImpact: {
      semestersSaved: number;
      newExpectedGraduation: string;
      costSavings: number;
    };
  };
  recommendations: Array<{
    type: 'course_selection' | 'requirement_planning' | 'academic_strategy';
    priority: 'high' | 'medium' | 'low';
    description: string;
    actionItems: string[];
  }>;
}

export interface ComprehensiveTransferPortfolioRequest {
  studentId: string;
  institutions: Array<{
    institutionName: string;
    transcriptData?: string;
    courseList?: Array<{
      code: string;
      title: string;
      credits: number;
      grade: string;
      term: string;
    }>;
  }>;
  targetDegreeProgram?: string;
}

export interface ComprehensiveTransferPortfolioResult {
  portfolioSummary: {
    totalInstitutions: number;
    totalCoursesEvaluated: number;
    totalCreditsTransferrable: number;
    totalCreditsRejected: number;
    evaluationConfidence: number;
  };
  institutionBreakdown: Array<{
    institutionName: string;
    coursesAccepted: number;
    coursesRejected: number;
    creditsAccepted: number;
    notableTransfers: string[];
  }>;
  degreeRequirementsFulfillment: {
    generalEducation: {
      fulfilled: number;
      required: number;
      remainingCredits: number;
    };
    majorRequirements: {
      fulfilled: number;
      required: number;
      remainingCredits: number;
    };
    electives: {
      fulfilled: number;
      required: number;
      remainingCredits: number;
    };
  };
  optimizedAcademicPlan: {
    remainingSemesters: number;
    recommendedCourseSequence: Array<{
      term: string;
      courses: Array<{
        code: string;
        title: string;
        credits: number;
        priority: 'required' | 'recommended' | 'elective';
      }>;
    }>;
  };
  complianceValidation: {
    institutionTransferLimits: {
    violated: boolean;
      maxCredits: number;
      attemptedCredits: number;
    };
    accreditationIssues: string[];
    gradeRequirements: {
      belowMinimum: Array<{
        course: string;
        grade: string;
        minimumRequired: string;
      }>;
    };
  };
}

// External API integration schemas
export const clearinghouseVerificationRequestSchema = z.object({
  studentId: z.string(),
  institutionIds: z.array(z.string()),
  transcriptRequestType: z.enum(['official', 'unofficial', 'verification']),
  urgency: z.enum(['standard', 'rush', 'immediate']).default('standard'),
});

export const militaryDatabaseLookupSchema = z.object({
  cadetId: z.string(),
  serviceNumber: z.string().optional(),
  branch: z.string(),
  lookupType: z.enum(['service_record', 'training_history', 'fitness_records', 'obligation_status']),
});

export const jobMarketAnalysisRequestSchema = z.object({
  major: z.string(),
  degreeLevel: z.string(),
  location: z.string().optional(),
  industries: z.array(z.string()).optional(),
  experienceLevel: z.enum(['entry', 'mid', 'senior']).default('entry'),
});

// API request validation schemas for specialized integrations
export const rotcDashboardRequestSchema = z.object({
  cadetId: z.string(),
});

export const careerPathwayAnalysisRequestSchema = z.object({
  studentId: z.string(),
  currentMajor: z.string(),
  degreeLevel: z.string(),
  currentGpa: z.number().optional(),
  careerInterests: z.array(z.string()).optional(),
  geographicPreference: z.array(z.string()).optional(),
  salaryExpectations: z.object({
    minimum: z.number(),
    target: z.number(),
  }).optional(),
});

export const skillsGapAnalysisRequestSchema = z.object({
  studentId: z.string(),
  targetPathwayId: z.string().optional(),
  targetJobTitles: z.array(z.string()).optional(),
  currentSkills: z.array(z.string()).optional(),
});

export const transferCreditAnalysisRequestSchema = z.object({
  studentId: z.string(),
  transcriptText: z.string().optional(),
  transcriptImage: z.any().optional(), // Buffer
  externalInstitutionId: z.string().optional(),
  courseData: z.array(z.object({
    courseCode: z.string(),
    courseTitle: z.string(),
    creditHours: z.number(),
    grade: z.string(),
    semester: z.string(),
    year: z.number(),
  })).optional(),
});

export const comprehensiveTransferPortfolioRequestSchema = z.object({
  studentId: z.string(),
  institutions: z.array(z.object({
    institutionName: z.string(),
    transcriptData: z.string().optional(),
    courseList: z.array(z.object({
      code: z.string(),
      title: z.string(),
      credits: z.number(),
      grade: z.string(),
      term: z.string(),
    })).optional(),
  })),
  targetDegreeProgram: z.string().optional(),
});

// Type exports for API requests
export type ClearinghouseVerificationRequest = z.infer<typeof clearinghouseVerificationRequestSchema>;
export type MilitaryDatabaseLookup = z.infer<typeof militaryDatabaseLookupSchema>;
export type JobMarketAnalysisRequest = z.infer<typeof jobMarketAnalysisRequestSchema>;
export type RotcDashboardRequest = z.infer<typeof rotcDashboardRequestSchema>;
// Note: CareerPathwayAnalysisRequest, SkillsGapAnalysisRequest, TransferCreditAnalysisRequest,
// and ComprehensiveTransferPortfolioRequest are defined as interfaces earlier in this file
