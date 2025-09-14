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

// Types
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;

export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;

export type DegreeRequirement = typeof degreeRequirements.$inferSelect;
export type InsertDegreeRequirement = z.infer<typeof insertDegreeRequirementSchema>;

export type StudentEnrollment = typeof studentEnrollments.$inferSelect;
export type InsertStudentEnrollment = z.infer<typeof insertStudentEnrollmentSchema>;

// Additional types for frontend
export type DegreeLevel = "AA" | "BA" | "MA" | "PhD";
export type AcademicStatus = "active" | "inactive" | "graduated";
export type EnrollmentStatus = "enrolled" | "completed" | "dropped" | "in_progress";
export type RequirementType = "core" | "elective" | "major" | "general_ed";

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
