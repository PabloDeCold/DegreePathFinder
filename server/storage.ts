import { 
  type Student, 
  type InsertStudent, 
  type Course, 
  type InsertCourse,
  type DegreeRequirement,
  type InsertDegreeRequirement,
  type StudentEnrollment,
  type InsertStudentEnrollment,
  type StudentProgress
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Students
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByStudentId(studentId: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student | undefined>;
  
  // Courses
  getCourse(id: string): Promise<Course | undefined>;
  getCourseByCode(courseCode: string): Promise<Course | undefined>;
  getAllCourses(): Promise<Course[]>;
  getCoursesByDepartment(department: string): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  
  // Degree Requirements
  getDegreeRequirements(degreeLevel: string, major: string, concentration?: string): Promise<DegreeRequirement[]>;
  createDegreeRequirement(requirement: InsertDegreeRequirement): Promise<DegreeRequirement>;
  
  // Student Enrollments
  getStudentEnrollments(studentId: string): Promise<StudentEnrollment[]>;
  createStudentEnrollment(enrollment: InsertStudentEnrollment): Promise<StudentEnrollment>;
  updateStudentEnrollment(id: string, enrollment: Partial<InsertStudentEnrollment>): Promise<StudentEnrollment | undefined>;
  
  // Progress calculation
  calculateStudentProgress(studentId: string): Promise<StudentProgress | undefined>;
}

export class MemStorage implements IStorage {
  private students: Map<string, Student>;
  private courses: Map<string, Course>;
  private degreeRequirements: Map<string, DegreeRequirement>;
  private studentEnrollments: Map<string, StudentEnrollment>;

  constructor() {
    this.students = new Map();
    this.courses = new Map();
    this.degreeRequirements = new Map();
    this.studentEnrollments = new Map();
    
    // Initialize with mock data for business degree requirements
    this.initializeMockData();
  }

  // Students
  async getStudent(id: string): Promise<Student | undefined> {
    return this.students.get(id);
  }

  async getStudentByStudentId(studentId: string): Promise<Student | undefined> {
    return Array.from(this.students.values()).find(
      (student) => student.studentId === studentId,
    );
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const id = randomUUID();
    const student: Student = { 
      ...insertStudent, 
      id, 
      concentration: insertStudent.concentration || null,
      expectedGraduation: insertStudent.expectedGraduation || null,
      gpa: insertStudent.gpa || null,
      createdAt: new Date()
    };
    this.students.set(id, student);
    return student;
  }

  async updateStudent(id: string, updateData: Partial<InsertStudent>): Promise<Student | undefined> {
    const student = this.students.get(id);
    if (!student) return undefined;
    
    const updated = { ...student, ...updateData };
    this.students.set(id, updated);
    return updated;
  }

  // Courses
  async getCourse(id: string): Promise<Course | undefined> {
    return this.courses.get(id);
  }

  async getCourseByCode(courseCode: string): Promise<Course | undefined> {
    return Array.from(this.courses.values()).find(
      (course) => course.courseCode === courseCode,
    );
  }

  async getAllCourses(): Promise<Course[]> {
    return Array.from(this.courses.values());
  }

  async getCoursesByDepartment(department: string): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(
      (course) => course.department === department,
    );
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const id = randomUUID();
    const course: Course = { ...insertCourse, id };
    this.courses.set(id, course);
    return course;
  }

  // Degree Requirements
  async getDegreeRequirements(degreeLevel: string, major: string, concentration?: string): Promise<DegreeRequirement[]> {
    return Array.from(this.degreeRequirements.values()).filter(
      (req) => req.degreeLevel === degreeLevel && 
               req.major === major && 
               (!concentration || req.concentration === concentration)
    );
  }

  async createDegreeRequirement(insertRequirement: InsertDegreeRequirement): Promise<DegreeRequirement> {
    const id = randomUUID();
    const requirement: DegreeRequirement = { ...insertRequirement, id };
    this.degreeRequirements.set(id, requirement);
    return requirement;
  }

  // Student Enrollments
  async getStudentEnrollments(studentId: string): Promise<StudentEnrollment[]> {
    return Array.from(this.studentEnrollments.values()).filter(
      (enrollment) => enrollment.studentId === studentId,
    );
  }

  async createStudentEnrollment(insertEnrollment: InsertStudentEnrollment): Promise<StudentEnrollment> {
    const id = randomUUID();
    const enrollment: StudentEnrollment = { 
      ...insertEnrollment, 
      id,
      grade: insertEnrollment.grade || null,
      gradePoints: insertEnrollment.gradePoints || null
    };
    this.studentEnrollments.set(id, enrollment);
    return enrollment;
  }

  async updateStudentEnrollment(id: string, updateData: Partial<InsertStudentEnrollment>): Promise<StudentEnrollment | undefined> {
    const enrollment = this.studentEnrollments.get(id);
    if (!enrollment) return undefined;
    
    const updated = { ...enrollment, ...updateData };
    this.studentEnrollments.set(id, updated);
    return updated;
  }

  // Progress calculation
  async calculateStudentProgress(studentId: string): Promise<StudentProgress | undefined> {
    const student = this.students.get(studentId);
    if (!student) return undefined;

    const enrollments = await this.getStudentEnrollments(studentId);
    const requirements = await this.getDegreeRequirements(student.degreeLevel, student.major, student.concentration || undefined);
    
    let totalCreditsEarned = 0;
    let totalCreditsInProgress = 0;
    
    // Calculate completed and in-progress credits
    for (const enrollment of enrollments) {
      const course = await this.getCourse(enrollment.courseId);
      if (!course) continue;
      
      if (enrollment.status === "completed") {
        totalCreditsEarned += course.creditHours;
      } else if (enrollment.status === "enrolled" || enrollment.status === "in_progress") {
        totalCreditsInProgress += course.creditHours;
      }
    }

    // Calculate requirement progress
    const requirementProgress: { [key: string]: any } = {};
    for (const req of requirements) {
      const key = `${req.requirementType}-${req.category || 'general'}`;
      
      if (!requirementProgress[key]) {
        requirementProgress[key] = {
          required: req.creditHoursRequired || 0,
          completed: 0,
          inProgress: 0,
          courses: []
        };
      }
    }

    const totalCreditsRequired = requirements.reduce((sum, req) => sum + (req.creditHoursRequired || 0), 0);

    return {
      totalCreditsRequired,
      totalCreditsEarned,
      totalCreditsInProgress,
      gpa: parseFloat(student.gpa || "0"),
      requirementProgress,
      estimatedGraduation: student.expectedGraduation || "TBD"
    };
  }

  // Initialize mock data
  private initializeMockData() {
    // Mock courses for business program
    const businessCourses = [
      { courseCode: "BUS101", title: "Introduction to Business", creditHours: 3, department: "Business", level: "undergraduate", description: "Fundamental concepts of business operations" },
      { courseCode: "ACCT201", title: "Financial Accounting", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Basic principles of financial accounting" },
      { courseCode: "ACCT202", title: "Managerial Accounting", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Cost accounting and budgeting principles", prerequisites: ["ACCT201"] },
      { courseCode: "FIN301", title: "Corporate Finance", creditHours: 3, department: "Finance", level: "undergraduate", description: "Financial management and investment decisions", prerequisites: ["ACCT201"] },
      { courseCode: "MKT301", title: "Marketing Principles", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Fundamentals of marketing strategy" },
      { courseCode: "MGT401", title: "Strategic Management", creditHours: 3, department: "Management", level: "undergraduate", description: "Business strategy and organizational leadership", prerequisites: ["BUS101"] },
      { courseCode: "ECON201", title: "Microeconomics", creditHours: 3, department: "Economics", level: "undergraduate", description: "Individual and firm economic behavior" },
      { courseCode: "ECON202", title: "Macroeconomics", creditHours: 3, department: "Economics", level: "undergraduate", description: "National and international economic systems" },
      { courseCode: "STAT201", title: "Business Statistics", creditHours: 3, department: "Statistics", level: "undergraduate", description: "Statistical analysis for business applications" },
      { courseCode: "ENG101", title: "College Writing", creditHours: 3, department: "English", level: "undergraduate", description: "Academic writing and communication skills" },
      { courseCode: "MATH201", title: "Business Mathematics", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Mathematical applications in business" },
      // Graduate courses
      { courseCode: "MBA501", title: "Advanced Financial Management", creditHours: 3, department: "Finance", level: "graduate", description: "Advanced corporate finance and investment theory" },
      { courseCode: "MBA502", title: "Strategic Marketing", creditHours: 3, department: "Marketing", level: "graduate", description: "Advanced marketing strategy and consumer behavior" },
      { courseCode: "MBA701", title: "Capstone Project", creditHours: 6, department: "Business", level: "graduate", description: "Comprehensive business strategy project" }
    ];

    businessCourses.forEach(course => {
      const id = randomUUID();
      this.courses.set(id, {
        ...course,
        id,
        description: course.description || null,
        prerequisites: course.prerequisites || null,
        isActive: 1
      });
    });

    // Mock degree requirements for BA Business Administration
    const baBusinessRequirements = [
      { degreeLevel: "BA", major: "Business Administration", requirementType: "core", category: "Core Business", creditHoursRequired: 18, description: "Essential business courses", requiredCourses: ["BUS101", "ACCT201", "FIN301", "MKT301", "MGT401", "STAT201"] },
      { degreeLevel: "BA", major: "Business Administration", requirementType: "major", category: "Major Electives", creditHoursRequired: 15, description: "Business concentration courses" },
      { degreeLevel: "BA", major: "Business Administration", requirementType: "general_ed", category: "General Education", creditHoursRequired: 39, description: "Liberal arts and sciences", requiredCourses: ["ENG101", "MATH201", "ECON201", "ECON202"] },
      { degreeLevel: "BA", major: "Business Administration", requirementType: "elective", category: "Free Electives", creditHoursRequired: 48, description: "Additional courses of student's choice" }
    ];

    // Mock requirements for MBA
    const mbaRequirements = [
      { degreeLevel: "MA", major: "Business Administration", requirementType: "core", category: "MBA Core", creditHoursRequired: 24, description: "Required MBA courses", requiredCourses: ["MBA501", "MBA502"] },
      { degreeLevel: "MA", major: "Business Administration", requirementType: "major", category: "Concentration", creditHoursRequired: 12, description: "Specialized area of study" },
      { degreeLevel: "MA", major: "Business Administration", requirementType: "core", category: "Capstone", creditHoursRequired: 6, description: "Final project", requiredCourses: ["MBA701"] }
    ];

    [...baBusinessRequirements, ...mbaRequirements].forEach(req => {
      const id = randomUUID();
      this.degreeRequirements.set(id, {
        ...req,
        id,
        description: req.description || null,
        concentration: null,
        category: req.category || null,
        creditHoursRequired: req.creditHoursRequired || null,
        requiredCourses: req.requiredCourses || null
      });
    });

    // Create a sample student
    const sampleStudentId = randomUUID();
    this.students.set(sampleStudentId, {
      id: sampleStudentId,
      firstName: "Alex",
      lastName: "Johnson",
      email: "alex.johnson@university.edu", 
      studentId: "STU001",
      degreeLevel: "BA",
      major: "Business Administration",
      concentration: null,
      enrollmentYear: 2022,
      expectedGraduation: "Spring 2026",
      academicStatus: "active",
      gpa: "3.45",
      createdAt: new Date()
    });
  }
}

export const storage = new MemStorage();
