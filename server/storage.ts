import { 
  type Student, 
  type InsertStudent, 
  type Course, 
  type InsertCourse,
  type DegreeRequirement,
  type InsertDegreeRequirement,
  type StudentEnrollment,
  type InsertStudentEnrollment,
  type StudentProgress,
  type AvailableProgram,
  type WhatIfRequest,
  type WhatIfResult,
  type CreditOverlap,
  type RemainingRequirement,
  type TimelineImpact,
  type ActionableInsight,
  type TranscriptAnalysis,
  type UploadTranscriptRequest,
  type UploadTranscriptResult,
  type Achievement,
  type InsertAchievement,
  type StudentGamification,
  type InsertStudentGamification,
  type StudentAchievement,
  type InsertStudentAchievement,
  type GamificationEvent,
  type StudentGamificationSummary,
  type AchievementWithStatus,
  type CreditConversionRequest,
  type CreditConversionResponse,
  type GenerateTermsRequest,
  type AcademicTerm,
  type AcademicSystem,
  type CreditSystem
} from "@shared/schema";
import { 
  normalizeCredits, 
  calculateTotalCredits, 
  getAcademicTerms, 
  getConversionInfo, 
  formatCredits,
  getDefaultCreditLimits,
  validateCreditLoad
} from "@shared/creditConversion";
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
  
  // What-If Analysis
  listPrograms(): Promise<AvailableProgram[]>;
  analyzeWhatIf(request: WhatIfRequest): Promise<WhatIfResult>;
  
  // Transcript Analysis
  processTranscriptAnalysis(request: UploadTranscriptRequest, analysis: TranscriptAnalysis): Promise<UploadTranscriptResult>;
  
  // Gamification System
  // Achievement Management
  getAchievement(id: string): Promise<Achievement | undefined>;
  getAchievementByCode(code: string): Promise<Achievement | undefined>;
  getAllAchievements(): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;
  
  // Student Gamification Data
  getStudentGamification(studentId: string): Promise<StudentGamification | undefined>;
  createStudentGamification(gamificationData: InsertStudentGamification): Promise<StudentGamification>;
  updateStudentGamification(studentId: string, updates: Partial<InsertStudentGamification>): Promise<StudentGamification | undefined>;
  getStudentGamificationSummary(studentId: string): Promise<StudentGamificationSummary | undefined>;
  
  // Student Achievements
  getStudentAchievements(studentId: string): Promise<StudentAchievement[]>;
  getStudentAchievementsWithStatus(studentId: string): Promise<AchievementWithStatus[]>;
  createStudentAchievement(studentAchievement: InsertStudentAchievement): Promise<StudentAchievement>;
  hasStudentUnlockedAchievement(studentId: string, achievementId: string): Promise<boolean>;
  
  // Event Processing & XP System
  processGamificationEvent(event: GamificationEvent): Promise<{
    xpGained: number;
    achievementsUnlocked: Achievement[];
    leveledUp: boolean;
    newLevel?: number;
  }>;
  
  // Leaderboard
  getLeaderboard(limit?: number): Promise<Array<{
    student: Student;
    gamification: StudentGamification;
    rank: number;
  }>>;
  
  // Credit Conversion System
  convertCredits(request: CreditConversionRequest): Promise<CreditConversionResponse>;
  generateAcademicTerms(request: GenerateTermsRequest): Promise<AcademicTerm[]>;
  getCoursesWithConversion(studentId: string, targetCreditSystem?: CreditSystem): Promise<Array<Course & { convertedCreditValue?: number; conversionInfo?: any }>>;
  calculateProgressWithConversions(studentId: string): Promise<StudentProgress>;
  validateCreditLoadForSystem(creditValue: number, academicSystem: AcademicSystem): Promise<{ valid: boolean; message?: string }>;
}

export class MemStorage implements IStorage {
  private students: Map<string, Student>;
  private courses: Map<string, Course>;
  private degreeRequirements: Map<string, DegreeRequirement>;
  private studentEnrollments: Map<string, StudentEnrollment>;
  private achievements: Map<string, Achievement>;
  private studentGamification: Map<string, StudentGamification>;
  private studentAchievements: Map<string, StudentAchievement>;

  constructor() {
    this.students = new Map();
    this.courses = new Map();
    this.degreeRequirements = new Map();
    this.studentEnrollments = new Map();
    this.achievements = new Map();
    this.studentGamification = new Map();
    this.studentAchievements = new Map();
    
    // Initialize with mock data for business degree requirements
    this.initializeMockData();
    // Initialize achievements catalog
    this.initializeAchievements();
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
      academicStatus: insertStudent.academicStatus || "active",
      academicSystem: insertStudent.academicSystem || "semester",
      preferredCreditSystem: insertStudent.preferredCreditSystem || "credit_hours",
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
    const course: Course = { 
      ...insertCourse, 
      id,
      description: insertCourse.description || null,
      prerequisites: insertCourse.prerequisites || null,
      creditValue: insertCourse.creditValue || insertCourse.creditHours || 3,
      creditSystem: insertCourse.creditSystem || "credit_hours",
      isActive: insertCourse.isActive ?? 1
    };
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
    const requirement: DegreeRequirement = { 
      ...insertRequirement, 
      id,
      concentration: insertRequirement.concentration || null,
      academicSystem: insertRequirement.academicSystem || "semester",
      description: insertRequirement.description || null,
      requiredCourses: insertRequirement.requiredCourses || null,
      creditHoursRequired: insertRequirement.creditHoursRequired || null,
      creditValueRequired: insertRequirement.creditValueRequired || insertRequirement.creditHoursRequired || null,
      creditSystem: insertRequirement.creditSystem || "credit_hours",
      category: insertRequirement.category || null
    };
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
      academicSystem: insertEnrollment.academicSystem || "semester",
      grade: insertEnrollment.grade || null,
      gradePoints: insertEnrollment.gradePoints || null,
      status: insertEnrollment.status || "enrolled",
      transferCredit: insertEnrollment.transferCredit ?? 0,
      originalCreditValue: insertEnrollment.originalCreditValue || null,
      originalCreditSystem: insertEnrollment.originalCreditSystem || null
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
      { courseCode: "MBA701", title: "Capstone Project", creditHours: 6, department: "Business", level: "graduate", description: "Comprehensive business strategy project" },
      // Computer Science courses
      { courseCode: "CS101", title: "Introduction to Computer Science", creditHours: 3, department: "Computer Science", level: "undergraduate", description: "Fundamentals of programming and computational thinking" },
      { courseCode: "CS201", title: "Data Structures", creditHours: 3, department: "Computer Science", level: "undergraduate", description: "Arrays, lists, trees, and algorithms", prerequisites: ["CS101"] },
      { courseCode: "CS301", title: "Software Engineering", creditHours: 3, department: "Computer Science", level: "undergraduate", description: "Software development methodologies", prerequisites: ["CS201"] },
      { courseCode: "CS401", title: "Database Systems", creditHours: 3, department: "Computer Science", level: "undergraduate", description: "Database design and management", prerequisites: ["CS201"] },
      { courseCode: "MATH301", title: "Discrete Mathematics", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Mathematical foundations for computer science" },
      // Psychology courses
      { courseCode: "PSYC101", title: "Introduction to Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Overview of psychological principles and research" },
      { courseCode: "PSYC201", title: "Research Methods", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Psychological research design and statistics", prerequisites: ["PSYC101"] },
      { courseCode: "PSYC301", title: "Abnormal Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Mental health disorders and treatments", prerequisites: ["PSYC101"] },
      { courseCode: "BIO101", title: "General Biology", creditHours: 3, department: "Biology", level: "undergraduate", description: "Fundamentals of biological sciences" }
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

    // Mock requirements for Computer Science (BA)
    const csRequirements = [
      { degreeLevel: "BA", major: "Computer Science", requirementType: "core", category: "CS Core", creditHoursRequired: 24, description: "Essential computer science courses", requiredCourses: ["CS101", "CS201", "CS301", "CS401", "MATH301", "STAT201"] },
      { degreeLevel: "BA", major: "Computer Science", requirementType: "major", category: "CS Electives", creditHoursRequired: 18, description: "Advanced computer science courses" },
      { degreeLevel: "BA", major: "Computer Science", requirementType: "general_ed", category: "General Education", creditHoursRequired: 39, description: "Liberal arts and sciences", requiredCourses: ["ENG101", "MATH201"] },
      { degreeLevel: "BA", major: "Computer Science", requirementType: "elective", category: "Free Electives", creditHoursRequired: 39, description: "Additional courses of student's choice" }
    ];

    // Mock requirements for Psychology (BA)
    const psychRequirements = [
      { degreeLevel: "BA", major: "Psychology", requirementType: "core", category: "Psychology Core", creditHoursRequired: 21, description: "Essential psychology courses", requiredCourses: ["PSYC101", "PSYC201", "PSYC301", "STAT201"] },
      { degreeLevel: "BA", major: "Psychology", requirementType: "major", category: "Psychology Electives", creditHoursRequired: 15, description: "Specialized psychology areas" },
      { degreeLevel: "BA", major: "Psychology", requirementType: "general_ed", category: "General Education", creditHoursRequired: 42, description: "Liberal arts and sciences", requiredCourses: ["ENG101", "MATH201", "BIO101"] },
      { degreeLevel: "BA", major: "Psychology", requirementType: "elective", category: "Free Electives", creditHoursRequired: 42, description: "Additional courses of student's choice" }
    ];

    [...baBusinessRequirements, ...mbaRequirements, ...csRequirements, ...psychRequirements].forEach(req => {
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

    // Create sample students with different GPAs to showcase achievements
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
      gpa: "3.85", // President's List candidate!
      createdAt: new Date()
    });

    // Add more sample students to demonstrate different achievement levels
    const excellentStudentId = randomUUID();
    this.students.set(excellentStudentId, {
      id: excellentStudentId,
      firstName: "Sarah",
      lastName: "Chen",
      email: "sarah.chen@university.edu",
      studentId: "STU002", 
      degreeLevel: "BA",
      major: "Computer Science",
      concentration: null,
      enrollmentYear: 2021,
      expectedGraduation: "Spring 2025",
      academicStatus: "active",
      gpa: "4.0", // Perfect Scholar!
      createdAt: new Date()
    });

    const achieverStudentId = randomUUID();
    this.students.set(achieverStudentId, {
      id: achieverStudentId,
      firstName: "Marcus",
      lastName: "Rodriguez",
      email: "marcus.rodriguez@university.edu",
      studentId: "STU003",
      degreeLevel: "MA",
      major: "Business Administration", 
      concentration: null,
      enrollmentYear: 2023,
      expectedGraduation: "Spring 2025",
      academicStatus: "active",
      gpa: "3.75", // Magna Cum Laude level
      createdAt: new Date()
    });
  }

  // What-If Analysis methods
  async listPrograms(): Promise<AvailableProgram[]> {
    // Generate available programs from degree requirements
    const programs: AvailableProgram[] = [];
    const seen = new Set<string>();

    for (const req of Array.from(this.degreeRequirements.values())) {
      const key = `${req.degreeLevel}-${req.major}-${req.concentration || ''}`;
      if (seen.has(key)) continue;
      seen.add(key);

      // Calculate total credits for this program
      const programRequirements = Array.from(this.degreeRequirements.values()).filter(
        r => r.degreeLevel === req.degreeLevel && 
            r.major === req.major && 
            r.concentration === req.concentration
      );
      const totalCredits = programRequirements.reduce((sum, r) => sum + (r.creditHoursRequired || 0), 0);

      programs.push({
        id: randomUUID(),
        degreeLevel: req.degreeLevel as any,
        major: req.major,
        concentration: req.concentration || undefined,
        totalCreditsRequired: totalCredits,
        description: `${req.degreeLevel} in ${req.major}${req.concentration ? ` - ${req.concentration}` : ''}`,
        isActive: true
      });
    }

    return programs;
  }

  async analyzeWhatIf(request: WhatIfRequest): Promise<WhatIfResult> {
    const student = Array.from(this.students.values()).find(s => s.id === request.studentId);
    if (!student) {
      throw new Error("Student not found");
    }

    const currentEnrollments = await this.getStudentEnrollments(request.studentId);
    const currentRequirements = await this.getDegreeRequirements(
      student.degreeLevel, 
      student.major, 
      student.concentration || undefined
    );
    const targetRequirements = await this.getDegreeRequirements(
      request.targetDegreeLevel,
      request.targetMajor,
      request.targetConcentration
    );

    // Calculate current program progress
    const currentProgress = await this.calculateStudentProgress(request.studentId);
    if (!currentProgress) {
      throw new Error("Could not calculate current progress");
    }

    // Analyze credit overlaps
    const creditOverlaps = await this.analyzeCreditOverlaps(
      currentEnrollments, 
      currentRequirements, 
      targetRequirements
    );

    // Calculate remaining requirements
    const requirementAnalysis = await this.analyzeRemainingRequirements(
      creditOverlaps,
      targetRequirements
    );

    // Calculate timeline impact
    const timelineImpact = request.includeTimeline ? 
      await this.calculateTimelineImpact(
        requirementAnalysis.totalRemainingCredits,
        request.avgCreditsPerTerm,
        student.expectedGraduation || "Spring 2028"
      ) : undefined;

    // Generate actionable insights
    const insights = request.includeInsights ? 
      await this.generateActionableInsights(
        creditOverlaps,
        requirementAnalysis.remainingRequirements,
        timelineImpact
      ) : undefined;

    const result: WhatIfResult = {
      requestId: randomUUID(),
      studentId: request.studentId,
      currentProgram: {
        degreeLevel: student.degreeLevel as any,
        major: student.major,
        concentration: student.concentration || undefined,
        creditsEarned: currentProgress.totalCreditsEarned,
        creditsInProgress: currentProgress.totalCreditsInProgress,
        totalRequired: currentProgress.totalCreditsRequired,
        progressPercent: Math.round((currentProgress.totalCreditsEarned / currentProgress.totalCreditsRequired) * 100)
      },
      targetProgram: {
        degreeLevel: request.targetDegreeLevel,
        major: request.targetMajor,
        concentration: request.targetConcentration,
        totalRequired: targetRequirements.reduce((sum, req) => sum + (req.creditHoursRequired || 0), 0)
      },
      creditAnalysis: {
        totalEarnedCredits: currentProgress.totalCreditsEarned,
        transferableCredits: creditOverlaps.filter(c => c.transferable).reduce((sum, c) => sum + c.creditHours, 0),
        nonTransferableCredits: creditOverlaps.filter(c => !c.transferable).reduce((sum, c) => sum + c.creditHours, 0),
        additionalCreditsNeeded: requirementAnalysis.totalRemainingCredits,
        transferEfficiency: currentProgress.totalCreditsEarned > 0 ? 
          Math.round((creditOverlaps.filter(c => c.transferable).reduce((sum, c) => sum + c.creditHours, 0) / currentProgress.totalCreditsEarned) * 100) : 0,
        overlaps: creditOverlaps
      },
      requirementAnalysis,
      timelineImpact,
      insights,
      generatedAt: new Date().toISOString()
    };

    return result;
  }

  private async analyzeCreditOverlaps(
    enrollments: StudentEnrollment[],
    currentRequirements: DegreeRequirement[],
    targetRequirements: DegreeRequirement[]
  ): Promise<CreditOverlap[]> {
    const overlaps: CreditOverlap[] = [];

    for (const enrollment of enrollments) {
      if (enrollment.status !== "completed") continue;

      const course = await this.getCourse(enrollment.courseId);
      if (!course) continue;

      // Find current requirement category
      const currentReq = this.findRequirementForCourse(course.courseCode, currentRequirements);
      const currentCategory = currentReq ? `${currentReq.requirementType}-${currentReq.category || 'general'}` : 'unassigned';

      // Check if transferable to target program
      const targetReq = this.findRequirementForCourse(course.courseCode, targetRequirements);
      const targetCategory = targetReq ? `${targetReq.requirementType}-${targetReq.category || 'general'}` : 'unassigned';

      const transferable = targetReq !== null || this.isGeneralTransferable(course, targetRequirements);
      const reason = !transferable ? "Course not applicable to target program requirements" : undefined;

      overlaps.push({
        courseCode: course.courseCode,
        courseTitle: course.title,
        creditHours: course.creditHours,
        currentRequirementCategory: currentCategory,
        targetRequirementCategory: targetCategory,
        transferable,
        reason
      });
    }

    return overlaps;
  }

  private findRequirementForCourse(courseCode: string, requirements: DegreeRequirement[]): DegreeRequirement | null {
    return requirements.find(req => 
      req.requiredCourses && req.requiredCourses.includes(courseCode)
    ) || null;
  }

  private isGeneralTransferable(course: Course, targetRequirements: DegreeRequirement[]): boolean {
    // General education courses typically transfer
    const generalEdReq = targetRequirements.find(req => req.requirementType === "general_ed");
    if (generalEdReq && ["English", "Mathematics", "Economics"].includes(course.department)) {
      return true;
    }
    return false;
  }

  private async analyzeRemainingRequirements(
    creditOverlaps: CreditOverlap[],
    targetRequirements: DegreeRequirement[]
  ): Promise<{ completedRequirements: RemainingRequirement[], remainingRequirements: RemainingRequirement[], totalRemainingCredits: number }> {
    const completedRequirements: RemainingRequirement[] = [];
    const remainingRequirements: RemainingRequirement[] = [];

    const transferableCredits = creditOverlaps.filter(c => c.transferable);

    for (const req of targetRequirements) {
      const category = `${req.requirementType}-${req.category || 'general'}`;
      
      // Calculate how many credits from this requirement are satisfied
      const applicableCredits = transferableCredits
        .filter(c => c.targetRequirementCategory === category)
        .reduce((sum, c) => sum + c.creditHours, 0);

      const creditHoursRequired = req.creditHoursRequired || 0;
      const creditHoursRemaining = Math.max(0, creditHoursRequired - applicableCredits);

      const remainingReq: RemainingRequirement = {
        requirementType: req.requirementType as any,
        category: req.category || 'General',
        creditHoursRequired,
        creditHoursRemaining,
        requiredCourses: req.requiredCourses || [],
        suggestedCourses: await this.getSuggestedCourses(req),
        priority: this.calculatePriority(req, creditHoursRemaining)
      };

      if (creditHoursRemaining === 0) {
        completedRequirements.push(remainingReq);
      } else {
        remainingRequirements.push(remainingReq);
      }
    }

    const totalRemainingCredits = remainingRequirements.reduce((sum, req) => sum + req.creditHoursRemaining, 0);

    return { completedRequirements, remainingRequirements, totalRemainingCredits };
  }

  private async getSuggestedCourses(requirement: DegreeRequirement): Promise<string[]> {
    // For required courses, return them directly
    if (requirement.requiredCourses && requirement.requiredCourses.length > 0) {
      return requirement.requiredCourses;
    }

    // For electives, suggest courses from the same department or level
    const allCourses = await this.getAllCourses();
    const suggestions = allCourses
      .filter(course => {
        if (requirement.requirementType === "general_ed") {
          return ["English", "Mathematics", "Economics", "History", "Science"].includes(course.department);
        }
        return course.department.toLowerCase().includes(requirement.major.toLowerCase());
      })
      .slice(0, 5)
      .map(course => course.courseCode);

    return suggestions;
  }

  private calculatePriority(requirement: DegreeRequirement, remainingCredits: number): "high" | "medium" | "low" {
    if (requirement.requirementType === "core" && remainingCredits > 0) return "high";
    if (requirement.requirementType === "major" && remainingCredits > 6) return "high";
    if (remainingCredits > 12) return "medium";
    return "low";
  }

  private async calculateTimelineImpact(
    remainingCredits: number,
    avgCreditsPerTerm: number,
    currentExpectedGraduation: string
  ): Promise<TimelineImpact> {
    const currentGrad = new Date(currentExpectedGraduation);
    const additionalSemesters = Math.ceil(remainingCredits / avgCreditsPerTerm);
    
    const targetGrad = new Date(currentGrad);
    targetGrad.setMonth(targetGrad.getMonth() + (additionalSemesters * 4)); // 4 months per semester

    const feasibilityScore = Math.max(0, 100 - (additionalSemesters * 15)); // Penalize each additional semester

    let recommendedPath: "feasible" | "challenging" | "requires_summer" | "not_recommended";
    if (additionalSemesters === 0) recommendedPath = "feasible";
    else if (additionalSemesters <= 2) recommendedPath = "challenging";
    else if (additionalSemesters <= 4) recommendedPath = "requires_summer";
    else recommendedPath = "not_recommended";

    return {
      currentGraduation: currentExpectedGraduation,
      targetGraduation: targetGrad.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      additionalSemesters,
      additionalCredits: remainingCredits,
      feasibilityScore,
      recommendedPath
    };
  }

  private async generateActionableInsights(
    creditOverlaps: CreditOverlap[],
    remainingRequirements: RemainingRequirement[],
    timelineImpact?: TimelineImpact
  ): Promise<ActionableInsight[]> {
    const insights: ActionableInsight[] = [];

    // Largest gaps insight
    const largestGap = remainingRequirements.reduce((max, req) => 
      req.creditHoursRemaining > max.creditHoursRemaining ? req : max
    , remainingRequirements[0]);

    if (largestGap && largestGap.creditHoursRemaining > 6) {
      insights.push({
        type: "gap",
        title: `Major Gap in ${largestGap.category}`,
        description: `You need ${largestGap.creditHoursRemaining} more credits in ${largestGap.category}. Consider taking multiple courses in this area.`,
        impact: "high",
        actionRequired: `Enroll in ${largestGap.category.toLowerCase()} courses`,
        estimatedEffort: largestGap.creditHoursRemaining > 12 ? "significant" : "moderate"
      });
    }

    // High-value transferable courses
    const nonTransferableCount = creditOverlaps.filter(c => !c.transferable).length;
    if (nonTransferableCount > 0) {
      insights.push({
        type: "opportunity",
        title: "Consider Credit Transfer Efficiency",
        description: `${nonTransferableCount} of your completed courses won't transfer. Focus on courses that align with both programs.`,
        impact: "medium",
        actionRequired: "Plan remaining courses strategically",
        estimatedEffort: "minimal"
      });
    }

    // Timeline insights
    if (timelineImpact && timelineImpact.additionalSemesters > 0) {
      insights.push({
        type: "timeline",
        title: `${timelineImpact.additionalSemesters} Additional Semester${timelineImpact.additionalSemesters > 1 ? 's' : ''} Required`,
        description: `Switching will extend graduation by ${timelineImpact.additionalSemesters} semester(s). Consider summer courses to minimize delay.`,
        impact: timelineImpact.additionalSemesters > 2 ? "high" : "medium",
        actionRequired: "Evaluate timeline vs career goals",
        estimatedEffort: "moderate"
      });
    }

    return insights;
  }

  // Transcript Analysis
  async processTranscriptAnalysis(request: UploadTranscriptRequest, analysis: TranscriptAnalysis): Promise<UploadTranscriptResult> {
    const result: UploadTranscriptResult = {
      success: false,
      message: "Transcript processing failed",
      createdStudent: false,
      createdCourses: 0,
      enrolledCourses: 0,
      errors: []
    };

    try {
      // Check if student exists
      let existingStudent = await this.getStudentByStudentId(analysis.studentId);
      
      if (!existingStudent && request.autoCreateStudent) {
        // Create new student based on transcript analysis
        const studentData: InsertStudent = {
          firstName: analysis.studentName.split(' ')[0] || 'Unknown',
          lastName: analysis.studentName.split(' ').slice(1).join(' ') || 'Student',
          email: `${analysis.studentId.toLowerCase()}@${analysis.institutionName.toLowerCase().replace(/\s+/g, '')}.edu`,
          studentId: analysis.studentId,
          degreeLevel: analysis.degreeLevel !== 'unknown' ? analysis.degreeLevel : 'BA',
          major: analysis.major,
          concentration: analysis.concentration || null,
          enrollmentYear: Math.min(...analysis.courses.map(c => c.year)),
          expectedGraduation: analysis.graduationDate || null,
          academicStatus: "active",
          gpa: analysis.gpa?.toString() || null
        };

        existingStudent = await this.createStudent(studentData);
        result.createdStudent = true;
      }

      if (!existingStudent) {
        result.errors.push("Student not found and auto-create is disabled");
        return result;
      }

      let createdCoursesCount = 0;
      let enrolledCoursesCount = 0;

      // Process courses from transcript
      for (const transcriptCourse of analysis.courses) {
        let course = await this.getCourseByCode(transcriptCourse.courseCode);
        
        if (!course && request.autoCreateCourses) {
          // Create new course
          const courseData: InsertCourse = {
            courseCode: transcriptCourse.courseCode,
            title: transcriptCourse.title,
            description: `Course from ${analysis.institutionName} transcript`,
            creditHours: transcriptCourse.credits,
            prerequisites: null,
            department: transcriptCourse.department,
            level: transcriptCourse.year <= 2 ? 'undergraduate' : 'graduate',
            isActive: 1
          };

          course = await this.createCourse(courseData);
          createdCoursesCount++;
        }

        if (course && request.autoEnrollCourses) {
          // Check if enrollment already exists
          const existingEnrollments = await this.getStudentEnrollments(existingStudent.id);
          const alreadyEnrolled = existingEnrollments.some(e => e.courseId === course.id);

          if (!alreadyEnrolled) {
            // Create enrollment
            const enrollmentData: InsertStudentEnrollment = {
              studentId: existingStudent.id,
              courseId: course.id,
              semester: transcriptCourse.semester,
              year: transcriptCourse.year,
              grade: transcriptCourse.grade,
              gradePoints: transcriptCourse.gradePoints?.toString() || null,
              status: "completed",
              transferCredit: transcriptCourse.transferCredit ? 1 : 0
            };

            await this.createStudentEnrollment(enrollmentData);
            enrolledCoursesCount++;
          }
        }
      }

      result.success = true;
      result.analysis = analysis;
      result.message = `Successfully processed transcript for ${analysis.studentName}`;
      result.createdCourses = createdCoursesCount;
      result.enrolledCourses = enrolledCoursesCount;

    } catch (error) {
      result.errors.push(error instanceof Error ? error.message : "Unknown error occurred");
    }

    return result;
  }

  // =====================
  // GAMIFICATION METHODS  
  // =====================

  // Achievement Management
  async getAchievement(id: string): Promise<Achievement | undefined> {
    return this.achievements.get(id);
  }

  async getAchievementByCode(code: string): Promise<Achievement | undefined> {
    return Array.from(this.achievements.values()).find(
      (achievement) => achievement.code === code
    );
  }

  async getAllAchievements(): Promise<Achievement[]> {
    return Array.from(this.achievements.values());
  }

  async createAchievement(insertAchievement: InsertAchievement): Promise<Achievement> {
    const id = randomUUID();
    const achievement: Achievement = { 
      ...insertAchievement, 
      id,
      threshold: insertAchievement.threshold || null,
      metadata: insertAchievement.metadata || null,
      isActive: insertAchievement.isActive || 1
    };
    this.achievements.set(id, achievement);
    return achievement;
  }

  // Student Gamification Data
  async getStudentGamification(studentId: string): Promise<StudentGamification | undefined> {
    return Array.from(this.studentGamification.values()).find(
      (sg) => sg.studentId === studentId
    );
  }

  async createStudentGamification(insertGamificationData: InsertStudentGamification): Promise<StudentGamification> {
    const id = randomUUID();
    const gamificationData: StudentGamification = { 
      ...insertGamificationData, 
      id,
      xp: insertGamificationData.xp || 0,
      level: insertGamificationData.level || 1,
      streakDays: insertGamificationData.streakDays || 0,
      totalAchievements: insertGamificationData.totalAchievements || 0,
      lastActiveAt: insertGamificationData.lastActiveAt || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.studentGamification.set(id, gamificationData);
    return gamificationData;
  }

  async updateStudentGamification(studentId: string, updates: Partial<InsertStudentGamification>): Promise<StudentGamification | undefined> {
    const existing = await this.getStudentGamification(studentId);
    if (!existing) return undefined;
    
    const updated: StudentGamification = { 
      ...existing, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.studentGamification.set(existing.id, updated);
    return updated;
  }

  async getStudentGamificationSummary(studentId: string): Promise<StudentGamificationSummary | undefined> {
    const gamification = await this.getStudentGamification(studentId);
    if (!gamification) return undefined;

    const recentAchievements = await this.getStudentAchievements(studentId);
    // Sort by unlocked date and take the most recent 3
    const sortedRecent = recentAchievements
      .sort((a, b) => new Date(b.unlockedAt!).getTime() - new Date(a.unlockedAt!).getTime())
      .slice(0, 3);

    // Calculate XP needed for next level
    const currentLevel = gamification.level;
    const totalXpForNextLevel = this.calculateXpForLevel(currentLevel + 1);
    const xpToNextLevel = totalXpForNextLevel - gamification.xp;

    return {
      studentId,
      xp: gamification.xp,
      level: gamification.level,
      xpToNextLevel: Math.max(0, xpToNextLevel),
      totalXpForNextLevel,
      streakDays: gamification.streakDays,
      totalAchievements: gamification.totalAchievements,
      recentAchievements: sortedRecent
    };
  }

  // Student Achievements
  async getStudentAchievements(studentId: string): Promise<StudentAchievement[]> {
    return Array.from(this.studentAchievements.values()).filter(
      (sa) => sa.studentId === studentId
    );
  }

  async getStudentAchievementsWithStatus(studentId: string): Promise<AchievementWithStatus[]> {
    const allAchievements = await this.getAllAchievements();
    const studentAchievements = await this.getStudentAchievements(studentId);
    const progress = await this.calculateStudentProgress(studentId);
    
    return allAchievements.map(achievement => {
      const unlocked = studentAchievements.find(sa => sa.achievementId === achievement.id);
      const achievementWithStatus: AchievementWithStatus = {
        ...achievement,
        unlocked: !!unlocked,
        unlockedAt: unlocked?.unlockedAt || undefined
      };

      // Calculate progress for milestone achievements
      if (!unlocked && achievement.criteriaType === 'credits_milestone' && achievement.threshold && progress) {
        achievementWithStatus.progress = Math.min(100, (progress.totalCreditsEarned / achievement.threshold) * 100);
      } else if (!unlocked && achievement.criteriaType === 'gpa_milestone' && achievement.threshold && progress) {
        achievementWithStatus.progress = Math.min(100, (progress.gpa / achievement.threshold) * 100);
      }

      return achievementWithStatus;
    });
  }

  async createStudentAchievement(insertStudentAchievement: InsertStudentAchievement): Promise<StudentAchievement> {
    const id = randomUUID();
    const studentAchievement: StudentAchievement = { 
      ...insertStudentAchievement, 
      id,
      unlockedAt: new Date()
    };
    this.studentAchievements.set(id, studentAchievement);
    
    // Update total achievements count
    const gamification = await this.getStudentGamification(insertStudentAchievement.studentId);
    if (gamification) {
      await this.updateStudentGamification(insertStudentAchievement.studentId, {
        totalAchievements: gamification.totalAchievements + 1
      });
    }

    return studentAchievement;
  }

  async hasStudentUnlockedAchievement(studentId: string, achievementId: string): Promise<boolean> {
    const studentAchievements = await this.getStudentAchievements(studentId);
    return studentAchievements.some(sa => sa.achievementId === achievementId);
  }

  // Event Processing & XP System
  async processGamificationEvent(event: GamificationEvent): Promise<{
    xpGained: number;
    achievementsUnlocked: Achievement[];
    leveledUp: boolean;
    newLevel?: number;
  }> {
    const { type, studentId, data } = event;
    
    // Ensure student has gamification data
    let gamification = await this.getStudentGamification(studentId);
    if (!gamification) {
      gamification = await this.createStudentGamification({ studentId });
    }

    // Calculate XP for this event
    const xpGained = this.calculateXpForEvent(type, data);
    const newXp = gamification.xp + xpGained;
    
    // Check if student levels up
    const currentLevel = gamification.level;
    const newLevel = this.calculateLevelFromXp(newXp);
    const leveledUp = newLevel > currentLevel;

    // Update student gamification data
    await this.updateStudentGamification(studentId, {
      xp: newXp,
      level: newLevel,
      lastActiveAt: new Date()
    });

    // Check for newly unlocked achievements
    const achievementsUnlocked = await this.checkAndUnlockAchievements(studentId, type, data);

    return {
      xpGained,
      achievementsUnlocked,
      leveledUp,
      newLevel: leveledUp ? newLevel : undefined
    };
  }

  // Leaderboard
  async getLeaderboard(limit = 10): Promise<Array<{
    student: Student;
    gamification: StudentGamification;
    rank: number;
  }>> {
    const allGamification = Array.from(this.studentGamification.values());
    const sorted = allGamification.sort((a, b) => {
      // Primary sort by level (descending)
      if (a.level !== b.level) return b.level - a.level;
      // Secondary sort by XP (descending)
      return b.xp - a.xp;
    });

    const limited = sorted.slice(0, limit);
    const result = [];

    for (let i = 0; i < limited.length; i++) {
      const gamification = limited[i];
      const student = await this.getStudent(gamification.studentId);
      if (student) {
        result.push({
          student,
          gamification,
          rank: i + 1
        });
      }
    }

    return result;
  }

  // =====================
  // HELPER METHODS
  // =====================

  private calculateXpForEvent(type: string, data?: any): number {
    switch (type) {
      case 'course_completed': return 10;
      case 'category_complete': return 50;
      case 'credits_milestone': 
        if (data?.credits === 30) return 25;
        if (data?.credits === 60) return 50;
        if (data?.credits === 90) return 75;
        return 25;
      case 'gpa_milestone': return 40;
      case 'transcript_uploaded': return 25;
      case 'plan_created': return 15;
      case 'whatif_analysis': return 10;
      case 'perfect_term': return 60;
      case 'graduation': return 100;
      default: return 5;
    }
  }

  private calculateXpForLevel(level: number): number {
    if (level <= 1) return 0;
    return 100 + 25 * (level - 1);
  }

  private calculateLevelFromXp(xp: number): number {
    let level = 1;
    let requiredXp = 0;
    
    while (xp >= requiredXp + 100 + 25 * (level - 1)) {
      requiredXp += 100 + 25 * (level - 1);
      level++;
    }
    
    return level;
  }

  private async checkAndUnlockAchievements(studentId: string, eventType: string, data?: any): Promise<Achievement[]> {
    const allAchievements = await this.getAllAchievements();
    const unlockedAchievements: Achievement[] = [];
    const progress = await this.calculateStudentProgress(studentId);
    const gamification = await this.getStudentGamification(studentId);

    if (!progress || !gamification) return unlockedAchievements;

    for (const achievement of allAchievements) {
      // Skip if already unlocked
      const alreadyUnlocked = await this.hasStudentUnlockedAchievement(studentId, achievement.id);
      if (alreadyUnlocked) continue;

      let shouldUnlock = false;

      // Check achievement criteria
      switch (achievement.criteriaType) {
        case 'transcript_uploaded':
          shouldUnlock = eventType === 'transcript_uploaded';
          break;
        case 'credits_milestone':
          shouldUnlock = achievement.threshold ? progress.totalCreditsEarned >= achievement.threshold : false;
          break;
        case 'category_complete':
          shouldUnlock = eventType === 'category_complete';
          break;
        case 'gpa_milestone':
          shouldUnlock = achievement.threshold ? progress.gpa >= achievement.threshold : false;
          break;
        case 'plan_created':
          shouldUnlock = eventType === 'plan_created';
          break;
        case 'whatif_analysis':
          shouldUnlock = eventType === 'whatif_analysis';
          break;
        case 'course_completed':
          shouldUnlock = eventType === 'course_completed';
          break;
        case 'streak_milestone':
          shouldUnlock = achievement.threshold ? gamification.streakDays >= achievement.threshold : false;
          break;
        case 'perfect_term':
          shouldUnlock = eventType === 'perfect_term';
          break;
        case 'graduation':
          shouldUnlock = eventType === 'graduation';
          break;
      }

      if (shouldUnlock) {
        await this.createStudentAchievement({
          studentId,
          achievementId: achievement.id
        });
        unlockedAchievements.push(achievement);
      }
    }

    return unlockedAchievements;
  }

  // Initialize achievements catalog
  private async initializeAchievements() {
    const achievements: InsertAchievement[] = [
      {
        code: 'transcript_tamer',
        title: 'Transcript Tamer',
        description: 'Upload your first transcript and begin your academic journey',
        icon: 'Upload',
        color: 'from-blue-400 to-purple-600',
        points: 25,
        rarity: 'common',
        criteriaType: 'transcript_uploaded'
      },
      {
        code: 'planner_pro',
        title: 'Planner Pro',
        description: 'Create your first academic plan and take control of your future',
        icon: 'Calendar',
        color: 'from-green-400 to-blue-500',
        points: 15,
        rarity: 'common',
        criteriaType: 'plan_created'
      },
      {
        code: 'what_if_explorer',
        title: 'What-If Explorer',
        description: 'Explore different degree paths with what-if analysis',
        icon: 'Search',
        color: 'from-purple-400 to-pink-600',
        points: 10,
        rarity: 'common',
        criteriaType: 'whatif_analysis'
      },
      {
        code: 'core_conqueror',
        title: 'Core Conqueror',
        description: 'Complete all core requirements for your program',
        icon: 'Target',
        color: 'from-orange-400 to-red-500',
        points: 50,
        rarity: 'rare',
        criteriaType: 'category_complete'
      },
      {
        code: 'halfway_there',
        title: 'Halfway There',
        description: 'Reach 60 credit hours towards your degree',
        icon: 'TrendingUp',
        color: 'from-yellow-400 to-orange-500',
        points: 50,
        rarity: 'rare',
        criteriaType: 'credits_milestone',
        threshold: 60
      },
      {
        code: 'senior_standing',
        title: 'Senior Standing',
        description: 'Achieve 90+ credit hours and senior class status',
        icon: 'GraduationCap',
        color: 'from-indigo-400 to-purple-600',
        points: 75,
        rarity: 'epic',
        criteriaType: 'credits_milestone',
        threshold: 90
      },
      {
        code: 'deans_list',
        title: "Dean's List",
        description: 'Maintain a GPA of 3.5 or higher',
        icon: 'Award',
        color: 'from-yellow-300 to-yellow-500',
        points: 40,
        rarity: 'epic',
        criteriaType: 'gpa_milestone',
        threshold: 3.5
      },
      {
        code: 'magna_cum_laude',
        title: 'Magna Cum Laude',
        description: 'Achieve academic excellence with a GPA of 3.7 or higher',
        icon: 'Medal',
        color: 'from-amber-400 to-yellow-500',
        points: 60,
        rarity: 'epic',
        criteriaType: 'gpa_milestone',
        threshold: 3.7
      },
      {
        code: 'presidents_list',
        title: "President's List",
        description: 'Reach the highest academic honors with a GPA of 3.8 or higher',
        icon: 'Crown',
        color: 'from-purple-400 to-pink-500',
        points: 75,
        rarity: 'legendary',
        criteriaType: 'gpa_milestone',
        threshold: 3.8
      },
      {
        code: 'summa_cum_laude',
        title: 'Summa Cum Laude',
        description: 'Demonstrate exceptional academic achievement with a GPA of 3.9 or higher',
        icon: 'Gem',
        color: 'from-pink-500 to-rose-500',
        points: 90,
        rarity: 'legendary',
        criteriaType: 'gpa_milestone',
        threshold: 3.9
      },
      {
        code: 'perfect_scholar',
        title: 'Perfect Scholar',
        description: 'Achieve academic perfection with a flawless 4.0 GPA',
        icon: 'Sparkles',
        color: 'from-violet-500 via-purple-500 to-pink-500',
        points: 125,
        rarity: 'legendary',
        criteriaType: 'gpa_milestone',
        threshold: 4.0
      },
      {
        code: 'academic_excellence',
        title: 'Academic Excellence',
        description: 'Consistently maintain high academic standards above 3.6 GPA',
        icon: 'BookOpenCheck',
        color: 'from-blue-400 to-indigo-500',
        points: 50,
        rarity: 'epic',
        criteriaType: 'gpa_milestone',
        threshold: 3.6
      },
      {
        code: 'marathoner',
        title: 'Marathoner',
        description: 'Complete courses for 7 consecutive days',
        icon: 'Zap',
        color: 'from-green-300 to-emerald-500',
        points: 30,
        rarity: 'rare',
        criteriaType: 'streak_milestone',
        threshold: 7
      },
      {
        code: 'perfect_term',
        title: 'Perfect Term',
        description: 'Achieve a 4.0 GPA for a complete semester',
        icon: 'Star',
        color: 'from-pink-400 to-purple-500',
        points: 60,
        rarity: 'epic',
        criteriaType: 'perfect_term'
      },
      {
        code: 'capstone_complete',
        title: 'Capstone Complete',
        description: 'Successfully graduate and complete your degree program',
        icon: 'Trophy',
        color: 'from-amber-400 via-yellow-400 to-amber-500',
        points: 100,
        rarity: 'legendary',
        criteriaType: 'graduation'
      },
      {
        code: 'first_steps',
        title: 'First Steps',
        description: 'Complete your first college course',
        icon: 'BookOpen',
        color: 'from-cyan-400 to-blue-500',
        points: 10,
        rarity: 'common',
        criteriaType: 'course_completed'
      },
      {
        code: 'freshman_milestone',
        title: 'Freshman Milestone',
        description: 'Complete your first 30 credit hours',
        icon: 'Flag',
        color: 'from-lime-400 to-green-500',
        points: 25,
        rarity: 'common',
        criteriaType: 'credits_milestone',
        threshold: 30
      }
    ];

    // Create all achievements
    for (const achievementData of achievements) {
      await this.createAchievement(achievementData);
    }
  }

  // Credit Conversion System Implementation
  async convertCredits(request: CreditConversionRequest): Promise<CreditConversionResponse> {
    const convertedValue = normalizeCredits(request.value, request.fromSystem, request.toSystem);
    const conversionRate = request.fromSystem === "credit_hours" ? 1.5 : 0.67;
    const conversionInfo = getConversionInfo(request.value, request.fromSystem);
    
    return {
      originalValue: request.value,
      convertedValue,
      fromSystem: request.fromSystem,
      toSystem: request.toSystem,
      conversionRate,
      formatted: {
        original: conversionInfo.original,
        converted: conversionInfo.converted,
        conversionNote: conversionInfo.conversionNote
      }
    };
  }

  async generateAcademicTerms(request: GenerateTermsRequest): Promise<AcademicTerm[]> {
    return getAcademicTerms(request.academicSystem, request.startYear, request.endYear);
  }

  async getCoursesWithConversion(
    studentId: string, 
    targetCreditSystem?: CreditSystem
  ): Promise<Array<Course & { convertedCreditValue?: number; conversionInfo?: any }>> {
    const student = await this.getStudent(studentId);
    if (!student) return [];

    const courses = await this.getAllCourses();
    const targetSystem = targetCreditSystem || student.preferredCreditSystem;

    return courses.map(course => {
      if (course.creditSystem === targetSystem) {
        return course;
      }

      const convertedValue = normalizeCredits(course.creditValue, course.creditSystem, targetSystem);
      const conversionInfo = getConversionInfo(course.creditValue, course.creditSystem);

      return {
        ...course,
        convertedCreditValue: convertedValue,
        conversionInfo
      };
    });
  }

  async calculateProgressWithConversions(studentId: string): Promise<StudentProgress> {
    const student = this.students.get(studentId);
    if (!student) {
      throw new Error(`Student with ID ${studentId} not found`);
    }

    const enrollments = await this.getStudentEnrollments(studentId);
    const requirements = await this.getDegreeRequirements(student.degreeLevel, student.major, student.concentration || undefined);
    
    const targetCreditSystem = student.preferredCreditSystem;
    let totalCreditsEarned = 0;
    let totalCreditsInProgress = 0;
    let hasConversions = false;
    
    // Calculate completed and in-progress credits with conversions
    for (const enrollment of enrollments) {
      const course = await this.getCourse(enrollment.courseId);
      if (!course) continue;
      
      let creditValue = course.creditValue;
      
      // Convert credits if systems don't match
      if (course.creditSystem !== targetCreditSystem) {
        creditValue = normalizeCredits(course.creditValue, course.creditSystem, targetCreditSystem);
        hasConversions = true;
      }
      
      if (enrollment.status === "completed") {
        totalCreditsEarned += creditValue;
      } else if (enrollment.status === "enrolled" || enrollment.status === "in_progress") {
        totalCreditsInProgress += creditValue;
      }
    }

    // Calculate requirement progress with credit system conversions
    const requirementProgress: { [key: string]: any } = {};
    for (const req of requirements) {
      const key = `${req.requirementType}-${req.category || 'general'}`;
      
      if (!requirementProgress[key]) {
        let requiredCredits = req.creditValueRequired || req.creditHoursRequired || 0;
        
        // Convert requirement credits if systems don't match
        if (req.creditSystem !== targetCreditSystem) {
          requiredCredits = normalizeCredits(requiredCredits, req.creditSystem, targetCreditSystem);
          hasConversions = true;
        }
        
        requirementProgress[key] = {
          required: requiredCredits,
          completed: 0,
          inProgress: 0,
          courses: [],
          creditSystem: targetCreditSystem
        };
      }
    }

    const totalCreditsRequired = Object.values(requirementProgress).reduce(
      (sum: number, req: any) => sum + req.required, 
      0
    );

    const progress: StudentProgress = {
      totalCreditsRequired,
      totalCreditsEarned,
      totalCreditsInProgress,
      academicSystem: student.academicSystem,
      preferredCreditSystem: student.preferredCreditSystem,
      gpa: parseFloat(student.gpa || "0"),
      requirementProgress,
      estimatedGraduation: student.expectedGraduation || "TBD"
    };

    // Add conversion information if conversions were performed
    if (hasConversions) {
      progress.creditConversions = {
        totalCreditsInPreferredSystem: totalCreditsEarned + totalCreditsInProgress,
        hasConversions: true
      };
    }

    return progress;
  }

  async validateCreditLoadForSystem(
    creditValue: number, 
    academicSystem: AcademicSystem
  ): Promise<{ valid: boolean; message?: string }> {
    return validateCreditLoad(creditValue, academicSystem);
  }
}

export const storage = new MemStorage();
