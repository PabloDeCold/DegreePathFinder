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
  type CreditSystem,
  type CourseOffering,
  type InsertCourseOffering,
  type PlanRequest,
  type PlanResult,
  type PlanValidationResult,
  type CourseOfferingFilters,
  type CourseWithOfferings,
  type PlannedTerm,
  type PlannedCourse,
  type PrerequisiteNode,
  type TermPacking,
  type PlanningScenario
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
  
  // Planning Engine System
  // Course Offerings Management
  getCourseOffering(id: string): Promise<CourseOffering | undefined>;
  getCourseOfferingsByCourse(courseId: string): Promise<CourseOffering[]>;
  getAllCourseOfferings(filters?: CourseOfferingFilters): Promise<CourseOffering[]>;
  createCourseOffering(offering: InsertCourseOffering): Promise<CourseOffering>;
  getCoursesWithOfferings(filters?: CourseOfferingFilters): Promise<CourseWithOfferings[]>;
  
  // Remaining Requirements Analysis
  computeRemainingRequirements(studentId: string): Promise<RemainingRequirement[]>;
  
  // Planning Engine Core
  optimizePlan(request: PlanRequest): Promise<PlanResult>;
  validatePlan(studentId: string, terms: PlannedTerm[]): Promise<PlanValidationResult>;
  
  // Planning Engine Internal Methods
  buildPrerequisiteGraph(courseIds: string[]): Promise<Map<string, PrerequisiteNode>>;
  topologicalSort(graph: Map<string, PrerequisiteNode>): Promise<string[]>;
  packTerms(availableCourses: string[], terms: AcademicTerm[], maxCreditsPerTerm: number, minCreditsPerTerm: number): Promise<TermPacking[]>;
  getNextAvailableTerms(courseId: string, fromTerm: string): Promise<string[]>;
}

export class MemStorage implements IStorage {
  private students: Map<string, Student>;
  private courses: Map<string, Course>;
  private degreeRequirements: Map<string, DegreeRequirement>;
  private studentEnrollments: Map<string, StudentEnrollment>;
  private achievements: Map<string, Achievement>;
  private studentGamification: Map<string, StudentGamification>;
  private studentAchievements: Map<string, StudentAchievement>;
  private courseOfferings: Map<string, CourseOffering>;

  constructor() {
    this.students = new Map();
    this.courses = new Map();
    this.degreeRequirements = new Map();
    this.studentEnrollments = new Map();
    this.achievements = new Map();
    this.studentGamification = new Map();
    this.studentAchievements = new Map();
    this.courseOfferings = new Map();
    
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
      corequisites: insertCourse.corequisites || null,
      clinicalHours: insertCourse.clinicalHours || 0,
      labHours: insertCourse.labHours || 0,
      practicum: insertCourse.practicum || 0,
      courseType: insertCourse.courseType || "standard",
      specialRequirements: insertCourse.specialRequirements || null,
      creditValue: (insertCourse.creditValue || insertCourse.creditHours || 3).toString(),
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
      alternativeCourses: insertRequirement.alternativeCourses || null,
      creditHoursRequired: insertRequirement.creditHoursRequired || null,
      creditValueRequired: insertRequirement.creditValueRequired ? insertRequirement.creditValueRequired.toString() : (insertRequirement.creditHoursRequired ? insertRequirement.creditHoursRequired.toString() : null),
      clinicalHoursRequired: insertRequirement.clinicalHoursRequired || 0,
      creditSystem: insertRequirement.creditSystem || "credit_hours",
      category: insertRequirement.category || null,
      sequenceOrder: insertRequirement.sequenceOrder || null,
      minGradeRequired: insertRequirement.minGradeRequired || null,
      specialNotes: insertRequirement.specialNotes || null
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
      originalCreditValue: insertEnrollment.originalCreditValue ? insertEnrollment.originalCreditValue.toString() : null,
      originalCreditSystem: insertEnrollment.originalCreditSystem || null,
      clinicalHoursCompleted: insertEnrollment.clinicalHoursCompleted || 0,
      clinicalSite: insertEnrollment.clinicalSite || null,
      preceptor: insertEnrollment.preceptor || null,
      clinicalEvaluation: insertEnrollment.clinicalEvaluation || null,
      practiceHours: insertEnrollment.practiceHours || 0
    };
    this.studentEnrollments.set(id, enrollment);
    return enrollment;
  }

  async updateStudentEnrollment(id: string, updateData: Partial<InsertStudentEnrollment>): Promise<StudentEnrollment | undefined> {
    const enrollment = this.studentEnrollments.get(id);
    if (!enrollment) return undefined;
    
    const updated = { 
      ...enrollment, 
      ...updateData,
      originalCreditValue: updateData.originalCreditValue ? updateData.originalCreditValue.toString() : enrollment.originalCreditValue
    };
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
      academicSystem: student.academicSystem as AcademicSystem,
      preferredCreditSystem: student.preferredCreditSystem as CreditSystem,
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

    // Moravian University BSN Program - Science Prerequisites
    const nursingPrerequisites = [
      { courseCode: "BIOL103", title: "Anatomy & Physiology I", creditHours: 4, department: "Biology", level: "undergraduate", description: "Human body structure and function - Part I", labHours: 2, courseType: "lab" },
      { courseCode: "BIOL104", title: "Anatomy & Physiology II", creditHours: 4, department: "Biology", level: "undergraduate", description: "Human body structure and function - Part II", prerequisites: ["BIOL103"], labHours: 2, courseType: "lab" },
      { courseCode: "BIOL205", title: "Microbiology", creditHours: 4, department: "Biology", level: "undergraduate", description: "Study of microorganisms and their applications", prerequisites: ["BIOL103"], labHours: 2, courseType: "lab" },
      { courseCode: "BIOL206", title: "Advanced Microbiology", creditHours: 4, department: "Biology", level: "undergraduate", description: "Advanced study of pathogenic microorganisms", prerequisites: ["BIOL205"], labHours: 2, courseType: "lab" },
      { courseCode: "CHEM108", title: "General Chemistry", creditHours: 4, department: "Chemistry", level: "undergraduate", description: "Fundamental principles of chemistry for health sciences", labHours: 2, courseType: "lab" },
      { courseCode: "PSYC201", title: "Developmental Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Human development across the lifespan", prerequisites: ["PSYC101"] },
      { courseCode: "STAT101", title: "Statistics", creditHours: 3, department: "Statistics", level: "undergraduate", description: "Statistical methods for health sciences" }
    ];

    // Moravian University Core Nursing Courses
    const nursingCourses = [
      { courseCode: "NURS115", title: "Foundations of Nursing and Healthcare", creditHours: 4, department: "Nursing", level: "undergraduate", description: "Introduction to professional nursing practice", clinicalHours: 72, courseType: "clinical", practicum: 1, specialRequirements: ["Nursing majors only", "Clinical background check required"] },
      { courseCode: "NURS212", title: "Holistic Assessment", creditHours: 4, department: "Nursing", level: "undergraduate", description: "Comprehensive health assessment across lifespan", prerequisites: ["NURS115"], clinicalHours: 96, courseType: "clinical", practicum: 1 },
      { courseCode: "NURS205", title: "Pathophysiology", creditHours: 3, department: "Nursing", level: "undergraduate", description: "Disease processes and physiological alterations", prerequisites: ["BIOL103", "BIOL104"], courseType: "standard" },
      { courseCode: "NURS311", title: "Quest toward Individual Well-Being", creditHours: 4, department: "Nursing", level: "undergraduate", description: "Adult health nursing care principles", prerequisites: ["NURS212", "NURS205"], clinicalHours: 120, courseType: "clinical", practicum: 1 },
      { courseCode: "NURS310", title: "Quest into Phenomenology of Nursing", creditHours: 3, department: "Nursing", level: "undergraduate", description: "Nursing theory and philosophical foundations", prerequisites: ["NURS115"], courseType: "standard" },
      { courseCode: "NURS312", title: "Embracing the Dynamic Family", creditHours: 4, department: "Nursing", level: "undergraduate", description: "Family-centered care and pediatric nursing", prerequisites: ["NURS311"], clinicalHours: 144, courseType: "clinical", practicum: 1 },
      { courseCode: "NURS339", title: "Individual Health Challenges", creditHours: 4, department: "Nursing", level: "undergraduate", description: "Complex medical-surgical nursing care", prerequisites: ["NURS311"], clinicalHours: 144, courseType: "clinical", practicum: 1 },
      { courseCode: "NURS314", title: "Embracing the Dynamic Community", creditHours: 4, department: "Nursing", level: "undergraduate", description: "Community health and population-focused care", prerequisites: ["NURS312"], clinicalHours: 120, courseType: "clinical", practicum: 1 },
      { courseCode: "NURS331.2", title: "Pharmacology I", creditHours: 2, department: "Nursing", level: "undergraduate", description: "Pharmacological principles and drug classifications", prerequisites: ["CHEM108", "BIOL103"], courseType: "standard" },
      { courseCode: "NURS332.2", title: "Pharmacology II", creditHours: 2, department: "Nursing", level: "undergraduate", description: "Advanced pharmacology for nursing practice", prerequisites: ["NURS331.2"], courseType: "standard" },
      { courseCode: "NURS316", title: "Exploration into Nursing Inquiry", creditHours: 3, department: "Nursing", level: "undergraduate", description: "Evidence-based practice and nursing research", prerequisites: ["NURS310", "STAT101"], courseType: "standard" },
      { courseCode: "NURS230", title: "Global Disaster Preparedness and Management", creditHours: 3, department: "Nursing", level: "undergraduate", description: "Emergency preparedness and disaster response nursing", prerequisites: ["NURS115"], courseType: "standard" },
      { courseCode: "NURS400", title: "Leadership and Management in Nursing", creditHours: 3, department: "Nursing", level: "undergraduate", description: "Nursing leadership principles and healthcare management", prerequisites: ["NURS314"], courseType: "standard" },
      { courseCode: "NURS410", title: "Precepted Clinical Internship", creditHours: 4, department: "Nursing", level: "undergraduate", description: "One-on-one precepted experience in acute care", prerequisites: ["NURS339", "NURS314"], clinicalHours: 180, courseType: "clinical", practicum: 1, specialRequirements: ["Senior standing", "NCLEX preparation course"] },
      { courseCode: "NURS420", title: "Nursing Capstone and NCLEX Preparation", creditHours: 3, department: "Nursing", level: "undergraduate", description: "Comprehensive review and professional transition", prerequisites: ["NURS410"], courseType: "standard", specialRequirements: ["Senior standing", "All clinical hours completed"] }
    ];

    // Moravian University Health Sciences Program - Biology Foundation Courses
    const healthSciencesBiologyCourses = [
      { courseCode: "BIOL106", title: "Human Anatomy & Physiology I for Health Sciences Majors", creditHours: 4, department: "Biology", level: "undergraduate", description: "Human body structure and function with emphasis on health sciences applications - Part I", labHours: 2, courseType: "lab" },
      { courseCode: "BIOL107", title: "Human Anatomy & Physiology II for Health Sciences Majors", creditHours: 4, department: "Biology", level: "undergraduate", description: "Human body structure and function with emphasis on health sciences applications - Part II", prerequisites: ["BIOL106"], labHours: 2, courseType: "lab" },
      { courseCode: "BIOL108", title: "Anatomy & Physiology of Speech and Hearing Sciences", creditHours: 4, department: "Biology", level: "undergraduate", description: "Specialized anatomy and physiology for communication sciences and disorders majors", prerequisites: ["BIOL106"], labHours: 2, courseType: "lab", specialRequirements: ["Communication Sciences & Disorders track only"] },
      { courseCode: "BIOL201", title: "General Biology II", creditHours: 3, department: "Biology", level: "undergraduate", description: "Biological systems and processes with laboratory component", prerequisites: ["BIO101"], labHours: 1, courseType: "lab" },
      { courseCode: "BIOL205", title: "Microbiology for Health Sciences", creditHours: 4, department: "Biology", level: "undergraduate", description: "Microorganisms and their role in health and disease", prerequisites: ["BIOL106"], labHours: 2, courseType: "lab" },
      { courseCode: "BIOL230", title: "Genetics", creditHours: 3, department: "Biology", level: "undergraduate", description: "Principles of heredity and genetic variation", prerequisites: ["BIO101"] },
      { courseCode: "BIOL240", title: "Cell Biology", creditHours: 3, department: "Biology", level: "undergraduate", description: "Structure and function of cells and cellular processes", prerequisites: ["BIOL106"] }
    ];

    // Moravian University HLTR (Health Sciences) Core Courses
    const healthSciencesCourses = [
      { courseCode: "HLTR150", title: "Introduction to Communication Disorders", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Overview of speech, language, and hearing disorders across the lifespan. Introduction to the profession of speech-language pathology and audiology.", specialRequirements: ["Recommended for Communication Sciences & Disorders track"] },
      { courseCode: "HLTR185", title: "Introduction to Health Professions", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Survey of healthcare careers including physical therapy, occupational therapy, athletic training, and related fields. Professional ethics and interdisciplinary collaboration.", prerequisites: ["PSYC120"] },
      { courseCode: "HLTR210", title: "Medical Topics and Terminology", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Medical terminology, anatomy, pathology, and clinical procedures relevant to health professions. Disease processes and diagnostic methods." },
      { courseCode: "HLTR231", title: "Nutrition for Health", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Nutritional science principles and their application to health promotion and disease prevention. Cross-listed with HLTP/NURS 231.", alternativeCourses: ["HLTP231", "NURS231"] },
      { courseCode: "HLTR285", title: "Clinical Observership", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Supervised observation experiences in clinical settings. Minimum 120 observation hours across multiple healthcare environments.", prerequisites: ["HLTR185", "Junior standing"], clinicalHours: 120, courseType: "clinical", practicum: 1, specialRequirements: ["Background check required", "Health clearances required", "Professional liability insurance required"] },
      { courseCode: "HLTR300", title: "Research Methods in Health Sciences", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Introduction to research design, data collection, and analysis in health sciences. Evidence-based practice principles.", prerequisites: ["STAT101"] },
      { courseCode: "HLTR310", title: "Exercise Physiology", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Physiological responses to exercise and physical activity. Applications to athletic training and physical therapy.", prerequisites: ["BIOL107"], specialRequirements: ["Recommended for Pre-Athletic Training and Pre-Physical Therapy tracks"] },
      { courseCode: "HLTR320", title: "Biomechanics", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Mechanical principles applied to human movement analysis. Laboratory includes motion analysis and force measurement.", prerequisites: ["BIOL107"], labHours: 2, courseType: "lab", specialRequirements: ["Recommended for Pre-Athletic Training and Pre-Physical Therapy tracks"] },
      { courseCode: "HLTR330", title: "Motor Learning and Development", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Principles of motor skill acquisition and development across the lifespan. Applications to rehabilitation and performance.", prerequisites: ["PSYC120"], specialRequirements: ["Recommended for Pre-Physical Therapy and Pre-Occupational Therapy tracks"] },
      { courseCode: "HLTR340", title: "Human Development and Disability", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Human development with emphasis on disability, adaptation, and therapeutic interventions.", prerequisites: ["PSYC120"], specialRequirements: ["Recommended for Pre-Occupational Therapy track"] },
      { courseCode: "HLTR350", title: "Speech and Language Development", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Normal speech and language development from birth through adulthood. Phonological, semantic, syntactic, and pragmatic development.", prerequisites: ["HLTR150", "PSYC120"], specialRequirements: ["Required for Communication Sciences & Disorders track"] },
      { courseCode: "HLTR360", title: "Hearing Science", creditHours: 3, department: "Health Sciences", level: "undergraduate", description: "Anatomy and physiology of the auditory system. Psychoacoustics and hearing assessment principles.", prerequisites: ["BIOL108", "HLTR150"], specialRequirements: ["Required for Communication Sciences & Disorders track"] }
    ];

    // Supporting Psychology and Statistics Courses for Health Sciences
    const healthSciencesSupportingCourses = [
      { courseCode: "PSYC120", title: "Introduction to Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Fundamental principles of psychology including cognition, learning, personality, and development. Foundation for health sciences applications." },
      { courseCode: "PSYC240", title: "Abnormal Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Mental health disorders, symptoms, and treatment approaches. Relevant to healthcare professions.", prerequisites: ["PSYC120"] },
      { courseCode: "PSYC250", title: "Lifespan Development", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Human development from conception through death. Physical, cognitive, and psychosocial changes.", prerequisites: ["PSYC120"] },
      { courseCode: "ECON156", title: "Statistics for Health Sciences", creditHours: 3, department: "Economics", level: "undergraduate", description: "Statistical methods and data analysis techniques for health sciences research and practice." },
      { courseCode: "MATH107", title: "Elementary Statistics", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Descriptive and inferential statistics with applications to various fields including health sciences." }
    ];

    // Combine all courses
    const allCourses = [...businessCourses, ...nursingPrerequisites, ...nursingCourses, ...healthSciencesBiologyCourses, ...healthSciencesCourses, ...healthSciencesSupportingCourses];

    allCourses.forEach((course: any) => {
      const id = randomUUID();
      this.courses.set(id, {
        ...course,
        id,
        description: course.description || null,
        prerequisites: course.prerequisites || null,
        corequisites: course.corequisites || null,
        clinicalHours: course.clinicalHours || 0,
        labHours: course.labHours || 0,
        practicum: course.practicum || 0,
        courseType: course.courseType || "standard",
        specialRequirements: course.specialRequirements || null,
        creditValue: course.creditHours.toString(),
        creditSystem: "credit_hours",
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

    // Moravian University BSN Program Requirements
    const bsnRequirements = [
      // Science Prerequisites - Must be completed before nursing courses
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        requirementType: "prerequisites", 
        category: "Science Foundation", 
        creditHoursRequired: 26, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Science prerequisites for nursing program", 
        requiredCourses: ["BIOL103", "BIOL104", "BIOL205", "BIOL206", "CHEM108", "PSYC201", "STAT101"],
        minGradeRequired: "C",
        specialNotes: "All science courses must be completed within 5 years of program start"
      },
      
      // Foundation Nursing Courses
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        requirementType: "core", 
        category: "Nursing Foundation", 
        creditHoursRequired: 11, 
        clinicalHoursRequired: 168,
        sequenceOrder: 2,
        description: "Foundational nursing theory and practice", 
        requiredCourses: ["NURS115", "NURS212", "NURS205"],
        minGradeRequired: "C",
        specialNotes: "Clinical background check and drug screening required"
      },
      
      // Advanced Nursing Practice
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        requirementType: "major", 
        category: "Advanced Nursing Practice", 
        creditHoursRequired: 15, 
        clinicalHoursRequired: 408,
        sequenceOrder: 3,
        description: "Advanced clinical nursing practice across populations", 
        requiredCourses: ["NURS311", "NURS312", "NURS339", "NURS314"],
        minGradeRequired: "C",
        specialNotes: "Minimum 2.0 GPA required to progress"
      },
      
      // Nursing Theory and Research
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        requirementType: "major", 
        category: "Nursing Theory and Research", 
        creditHoursRequired: 9, 
        clinicalHoursRequired: 0,
        sequenceOrder: 2,
        description: "Nursing theory, research, and professional development", 
        requiredCourses: ["NURS310", "NURS316", "NURS230"],
        minGradeRequired: "C",
        specialNotes: "Research project required for completion"
      },
      
      // Pharmacology Requirements
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        requirementType: "major", 
        category: "Pharmacology", 
        creditHoursRequired: 4, 
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Pharmacological principles for nursing practice", 
        requiredCourses: ["NURS331.2", "NURS332.2"],
        minGradeRequired: "C",
        specialNotes: "Must pass comprehensive pharmacology examination"
      },
      
      // Senior Capstone and Leadership
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        requirementType: "core", 
        category: "Senior Capstone", 
        creditHoursRequired: 10, 
        clinicalHoursRequired: 180,
        sequenceOrder: 4,
        description: "Leadership, management, and precepted clinical internship", 
        requiredCourses: ["NURS400", "NURS410", "NURS420"],
        minGradeRequired: "C",
        specialNotes: "One-on-one precepted experience in acute care hospital setting required"
      },
      
      // General Education (LinC Program)
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        requirementType: "general_ed", 
        category: "Liberal Arts Core (LinC)", 
        creditHoursRequired: 44, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Liberal arts and sciences foundation", 
        minGradeRequired: "D",
        specialNotes: "Moravian University's LinC program requirements"
      },
      
      // Clinical Practice Hours Requirement
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        requirementType: "clinical", 
        category: "Clinical Practice Hours", 
        creditHoursRequired: 0, 
        clinicalHoursRequired: 1000,
        sequenceOrder: 4,
        description: "Total clinical practice hours across all nursing courses", 
        specialNotes: "Clinical hours embedded in nursing courses. Maximum 8 students per clinical group"
      },
      
      // Free Electives
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        requirementType: "elective", 
        category: "General Electives", 
        creditHoursRequired: 9, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Additional courses to complete 128 total credits", 
        specialNotes: "Can be taken throughout the program"
      }
    ];

    // BSN Accelerated Program (16-month pathway for degree holders)
    const bsnAcceleratedRequirements = [
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        concentration: "Accelerated",
        requirementType: "prerequisites", 
        category: "Science Prerequisites", 
        creditHoursRequired: 26, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Science prerequisites (may be completed prior to program)", 
        requiredCourses: ["BIOL103", "BIOL104", "BIOL205", "BIOL206", "CHEM108", "PSYC201", "STAT101"],
        minGradeRequired: "C",
        specialNotes: "Bachelor's degree required for admission"
      },
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        concentration: "Accelerated",
        requirementType: "core", 
        category: "Intensive Nursing Core", 
        creditHoursRequired: 49, 
        clinicalHoursRequired: 756,
        sequenceOrder: 2,
        description: "Intensive nursing courses over 16 months", 
        minGradeRequired: "C",
        specialNotes: "Full-time accelerated program - no other commitments recommended"
      }
    ];

    // RN-to-BSN Pathway (for licensed RNs)
    const rnToBsnRequirements = [
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        concentration: "RN-to-BSN",
        requirementType: "core", 
        category: "RN Bridge Courses", 
        creditHoursRequired: 30, 
        clinicalHoursRequired: 120,
        sequenceOrder: 1,
        description: "Bridge courses for licensed RNs to complete BSN", 
        minGradeRequired: "C",
        specialNotes: "Current RN license required. ADN or diploma nursing graduates eligible"
      },
      { 
        degreeLevel: "BSN", 
        major: "Nursing", 
        concentration: "RN-to-BSN",
        requirementType: "general_ed", 
        category: "General Education Completion", 
        creditHoursRequired: 30, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Complete general education requirements not met in prior program", 
        specialNotes: "Credit transfer evaluation determines specific requirements"
      }
    ];

    // Moravian University Health Sciences Program - All 4 Tracks
    
    // Pre-Athletic Training Track Requirements
    const hsPreAthleticTrainingRequirements = [
      // Core Health Sciences Foundation
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Athletic Training",
        requirementType: "core", 
        category: "Health Sciences Core", 
        creditHoursRequired: 18, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Core health sciences foundation courses", 
        requiredCourses: ["HLTR185", "HLTR210", "HLTR231", "PSYC120", "HLTR300", "HLTR285"],
        minGradeRequired: "C",
        specialNotes: "Foundation for all health sciences students"
      },
      
      // Biology Foundation
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Athletic Training",
        requirementType: "major", 
        category: "Biology Foundation", 
        creditHoursRequired: 11, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Human anatomy and physiology foundation", 
        requiredCourses: ["BIOL106", "BIOL107", "BIOL201"],
        minGradeRequired: "C",
        specialNotes: "Must complete within 5 years of graduate program application"
      },
      
      // Athletic Training Specialization
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Athletic Training",
        requirementType: "major", 
        category: "Athletic Training Specialization", 
        creditHoursRequired: 12, 
        clinicalHoursRequired: 0,
        sequenceOrder: 2,
        description: "Exercise science and biomechanics focus", 
        requiredCourses: ["HLTR310", "HLTR320", "HLTR330", "BIOL240"],
        minGradeRequired: "C",
        specialNotes: "Prerequisites for MS Athletic Training programs"
      },
      
      // Observation Hours Requirement
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Athletic Training",
        requirementType: "clinical", 
        category: "Clinical Observation", 
        creditHoursRequired: 3, 
        clinicalHoursRequired: 120,
        sequenceOrder: 3,
        description: "Supervised clinical observation in athletic training settings", 
        requiredCourses: ["HLTR285"],
        specialNotes: "Athletic training clinics, sports medicine centers, and collegiate/professional sports settings"
      },
      
      // Statistics Requirement
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Athletic Training",
        requirementType: "major", 
        category: "Research and Statistics", 
        creditHoursRequired: 3, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Statistical analysis for health sciences research", 
        alternativeCourses: ["ECON156", "MATH107", "STAT101"],
        minGradeRequired: "C",
        specialNotes: "Choose one statistics course"
      },
      
      // General Education
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Athletic Training",
        requirementType: "general_ed", 
        category: "Liberal Arts Core", 
        creditHoursRequired: 42, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Liberal arts and sciences foundation", 
        minGradeRequired: "D",
        specialNotes: "Moravian University LinC program requirements"
      },
      
      // Electives
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Athletic Training",
        requirementType: "elective", 
        category: "Health Sciences Electives", 
        creditHoursRequired: 6, 
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Advisor-approved health sciences electives", 
        specialNotes: "Must be upper-level courses relevant to athletic training"
      },
      
      // Additional Credits
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Athletic Training",
        requirementType: "elective", 
        category: "Free Electives", 
        creditHoursRequired: 26, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Additional courses to complete 128 total credits", 
        specialNotes: "Recommend science, psychology, or business courses"
      }
    ];

    // Pre-Physical Therapy Track Requirements
    const hsPrePhysicalTherapyRequirements = [
      // Core Health Sciences Foundation
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Physical Therapy",
        requirementType: "core", 
        category: "Health Sciences Core", 
        creditHoursRequired: 18, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Core health sciences foundation courses", 
        requiredCourses: ["HLTR185", "HLTR210", "HLTR231", "PSYC120", "HLTR300", "HLTR285"],
        minGradeRequired: "C",
        specialNotes: "Foundation for all health sciences students"
      },
      
      // Biology Foundation
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Physical Therapy",
        requirementType: "major", 
        category: "Biology Foundation", 
        creditHoursRequired: 15, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Human anatomy, physiology, and biology", 
        requiredCourses: ["BIOL106", "BIOL107", "BIOL205", "BIOL230"],
        minGradeRequired: "C",
        specialNotes: "Must complete within 5 years of DPT program application"
      },
      
      // Physical Therapy Specialization
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Physical Therapy",
        requirementType: "major", 
        category: "Physical Therapy Specialization", 
        creditHoursRequired: 15, 
        clinicalHoursRequired: 0,
        sequenceOrder: 2,
        description: "Movement science and rehabilitation focus", 
        requiredCourses: ["HLTR310", "HLTR320", "HLTR330", "PSYC240", "PSYC250"],
        minGradeRequired: "C",
        specialNotes: "Prerequisites for Doctor of Physical Therapy programs"
      },
      
      // Observation Hours Requirement
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Physical Therapy",
        requirementType: "clinical", 
        category: "Clinical Observation", 
        creditHoursRequired: 3, 
        clinicalHoursRequired: 120,
        sequenceOrder: 3,
        description: "Supervised clinical observation in physical therapy settings", 
        requiredCourses: ["HLTR285"],
        specialNotes: "Outpatient clinics, hospitals, pediatric centers, and sports medicine facilities"
      },
      
      // Statistics Requirement
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Physical Therapy",
        requirementType: "major", 
        category: "Research and Statistics", 
        creditHoursRequired: 3, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Statistical analysis for health sciences research", 
        alternativeCourses: ["ECON156", "MATH107", "STAT101"],
        minGradeRequired: "C",
        specialNotes: "Choose one statistics course"
      },
      
      // General Education
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Physical Therapy",
        requirementType: "general_ed", 
        category: "Liberal Arts Core", 
        creditHoursRequired: 42, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Liberal arts and sciences foundation", 
        minGradeRequired: "D",
        specialNotes: "Moravian University LinC program requirements"
      },
      
      // Electives
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Physical Therapy",
        requirementType: "elective", 
        category: "Health Sciences Electives", 
        creditHoursRequired: 6, 
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Advisor-approved health sciences electives", 
        specialNotes: "Must be upper-level courses relevant to physical therapy"
      },
      
      // Additional Credits
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Physical Therapy",
        requirementType: "elective", 
        category: "Free Electives", 
        creditHoursRequired: 20, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Additional courses to complete 128 total credits", 
        specialNotes: "Recommend science, psychology, or business courses"
      }
    ];

    // Pre-Occupational Therapy Track Requirements
    const hsPreOccupationalTherapyRequirements = [
      // Core Health Sciences Foundation
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Occupational Therapy",
        requirementType: "core", 
        category: "Health Sciences Core", 
        creditHoursRequired: 18, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Core health sciences foundation courses", 
        requiredCourses: ["HLTR185", "HLTR210", "HLTR231", "PSYC120", "HLTR300", "HLTR285"],
        minGradeRequired: "C",
        specialNotes: "Foundation for all health sciences students"
      },
      
      // Biology Foundation
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Occupational Therapy",
        requirementType: "major", 
        category: "Biology Foundation", 
        creditHoursRequired: 11, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Human anatomy and physiology foundation", 
        requiredCourses: ["BIOL106", "BIOL107", "BIOL230"],
        minGradeRequired: "C",
        specialNotes: "Must complete within 5 years of graduate program application"
      },
      
      // Occupational Therapy Specialization
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Occupational Therapy",
        requirementType: "major", 
        category: "Occupational Therapy Specialization", 
        creditHoursRequired: 12, 
        clinicalHoursRequired: 0,
        sequenceOrder: 2,
        description: "Human occupation and therapeutic activities focus", 
        requiredCourses: ["HLTR330", "HLTR340", "PSYC240", "PSYC250"],
        minGradeRequired: "C",
        specialNotes: "Prerequisites for MS/OTD Occupational Therapy programs"
      },
      
      // Observation Hours Requirement
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Occupational Therapy",
        requirementType: "clinical", 
        category: "Clinical Observation", 
        creditHoursRequired: 3, 
        clinicalHoursRequired: 120,
        sequenceOrder: 3,
        description: "Supervised clinical observation in occupational therapy settings", 
        requiredCourses: ["HLTR285"],
        specialNotes: "Rehabilitation hospitals, schools, mental health facilities, and community centers"
      },
      
      // Statistics Requirement
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Occupational Therapy",
        requirementType: "major", 
        category: "Research and Statistics", 
        creditHoursRequired: 3, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Statistical analysis for health sciences research", 
        alternativeCourses: ["ECON156", "MATH107", "STAT101"],
        minGradeRequired: "C",
        specialNotes: "Choose one statistics course"
      },
      
      // General Education
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Occupational Therapy",
        requirementType: "general_ed", 
        category: "Liberal Arts Core", 
        creditHoursRequired: 42, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Liberal arts and sciences foundation", 
        minGradeRequired: "D",
        specialNotes: "Moravian University LinC program requirements"
      },
      
      // Electives
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Occupational Therapy",
        requirementType: "elective", 
        category: "Health Sciences Electives", 
        creditHoursRequired: 6, 
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Advisor-approved health sciences electives", 
        specialNotes: "Must be upper-level courses relevant to occupational therapy"
      },
      
      // Additional Credits
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Pre-Occupational Therapy",
        requirementType: "elective", 
        category: "Free Electives", 
        creditHoursRequired: 29, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Additional courses to complete 128 total credits", 
        specialNotes: "Recommend science, psychology, sociology, or art courses"
      }
    ];

    // Communication Sciences & Disorders Track Requirements  
    const hsCommunicationSciencesRequirements = [
      // Core Health Sciences Foundation
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Communication Sciences & Disorders",
        requirementType: "core", 
        category: "Health Sciences Core", 
        creditHoursRequired: 18, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Core health sciences foundation courses", 
        requiredCourses: ["HLTR150", "HLTR185", "HLTR210", "PSYC120", "HLTR300", "HLTR285"],
        minGradeRequired: "C",
        specialNotes: "Foundation includes communication disorders introduction"
      },
      
      // Biology Foundation (CSD-specific)
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Communication Sciences & Disorders",
        requirementType: "major", 
        category: "Biology Foundation", 
        creditHoursRequired: 12, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Speech and hearing sciences anatomy and physiology", 
        requiredCourses: ["BIOL106", "BIOL108", "BIOL230"],
        minGradeRequired: "C",
        specialNotes: "BIOL108 specialized for speech-language pathology and audiology"
      },
      
      // Communication Sciences Specialization
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Communication Sciences & Disorders",
        requirementType: "major", 
        category: "Communication Sciences Specialization", 
        creditHoursRequired: 12, 
        clinicalHoursRequired: 0,
        sequenceOrder: 2,
        description: "Speech, language, and hearing sciences focus", 
        requiredCourses: ["HLTR350", "HLTR360", "PSYC240", "PSYC250"],
        minGradeRequired: "C",
        specialNotes: "Prerequisites for MS Speech-Language Pathology programs"
      },
      
      // Observation Hours Requirement
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Communication Sciences & Disorders",
        requirementType: "clinical", 
        category: "Clinical Observation", 
        creditHoursRequired: 3, 
        clinicalHoursRequired: 120,
        sequenceOrder: 3,
        description: "Supervised clinical observation in speech-language pathology settings", 
        requiredCourses: ["HLTR285"],
        specialNotes: "Schools, hospitals, rehabilitation centers, and private practice clinics"
      },
      
      // Statistics Requirement
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Communication Sciences & Disorders",
        requirementType: "major", 
        category: "Research and Statistics", 
        creditHoursRequired: 3, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Statistical analysis for health sciences research", 
        alternativeCourses: ["ECON156", "MATH107", "STAT101"],
        minGradeRequired: "C",
        specialNotes: "Choose one statistics course"
      },
      
      // General Education
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Communication Sciences & Disorders",
        requirementType: "general_ed", 
        category: "Liberal Arts Core", 
        creditHoursRequired: 42, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Liberal arts and sciences foundation", 
        minGradeRequired: "D",
        specialNotes: "Moravian University LinC program requirements"
      },
      
      // Electives
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Communication Sciences & Disorders",
        requirementType: "elective", 
        category: "Health Sciences Electives", 
        creditHoursRequired: 6, 
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Advisor-approved health sciences electives", 
        specialNotes: "Must be upper-level courses relevant to communication sciences"
      },
      
      // Additional Credits
      { 
        degreeLevel: "BS", 
        major: "Health Sciences", 
        concentration: "Communication Sciences & Disorders",
        requirementType: "elective", 
        category: "Free Electives", 
        creditHoursRequired: 26, 
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Additional courses to complete 128 total credits", 
        specialNotes: "Recommend linguistics, psychology, education, or music courses"
      }
    ];

    // Combine all requirements
    const allRequirements = [...baBusinessRequirements, ...mbaRequirements, ...csRequirements, ...psychRequirements, ...bsnRequirements, ...bsnAcceleratedRequirements, ...rnToBsnRequirements, ...hsPreAthleticTrainingRequirements, ...hsPrePhysicalTherapyRequirements, ...hsPreOccupationalTherapyRequirements, ...hsCommunicationSciencesRequirements];

    allRequirements.forEach((req: any) => {
      const id = randomUUID();
      this.degreeRequirements.set(id, {
        ...req,
        id,
        academicSystem: "semester",
        creditSystem: "credit_hours",
        description: req.description || null,
        concentration: req.concentration || null,
        category: req.category || null,
        creditHoursRequired: req.creditHoursRequired || null,
        creditValueRequired: req.creditHoursRequired ? req.creditHoursRequired.toString() : null,
        clinicalHoursRequired: req.clinicalHoursRequired || 0,
        sequenceOrder: req.sequenceOrder || null,
        minGradeRequired: req.minGradeRequired || null,
        specialNotes: req.specialNotes || null,
        alternativeCourses: req.alternativeCourses || null,
        requiredCourses: req.requiredCourses || null
      });
    });

    // Create sample students with different GPAs to showcase achievements
    // Create the expected student ID that the frontend uses
    const expectedStudentId = "fc376996-defd-419b-8260-1e7bc3db4749";
    this.students.set(expectedStudentId, {
      id: expectedStudentId,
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
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.85", // President's List candidate!
      createdAt: new Date()
    });

    const sampleStudentId = randomUUID();
    this.students.set(sampleStudentId, {
      id: sampleStudentId,
      firstName: "Emily",
      lastName: "Davis",
      email: "emily.davis@university.edu", 
      studentId: "STU001B",
      degreeLevel: "BA",
      major: "Business Administration",
      concentration: null,
      enrollmentYear: 2022,
      expectedGraduation: "Spring 2026",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.65",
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
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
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
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.75", // Magna Cum Laude level
      createdAt: new Date()
    });

    // Add BSN Nursing Student for testing
    const nursingStudentId = randomUUID();
    this.students.set(nursingStudentId, {
      id: nursingStudentId,
      firstName: "Jessica",
      lastName: "Martinez",
      email: "jessica.martinez@moravian.edu",
      studentId: "STU004",
      degreeLevel: "BSN",
      major: "Nursing", 
      concentration: null,
      enrollmentYear: 2022,
      expectedGraduation: "Spring 2026",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.45", // Strong nursing student
      createdAt: new Date()
    });

    // Add Accelerated BSN Student for testing
    const acceleratedStudentId = randomUUID();
    this.students.set(acceleratedStudentId, {
      id: acceleratedStudentId,
      firstName: "David",
      lastName: "Kim",
      email: "david.kim@moravian.edu",
      studentId: "STU005",
      degreeLevel: "BSN",
      major: "Nursing", 
      concentration: "Accelerated",
      enrollmentYear: 2024,
      expectedGraduation: "Spring 2025",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.60", // Accelerated program student
      createdAt: new Date()
    });

    // Add RN-to-BSN Student for testing
    const rnToBsnStudentId = randomUUID();
    this.students.set(rnToBsnStudentId, {
      id: rnToBsnStudentId,
      firstName: "Patricia",
      lastName: "Johnson",
      email: "patricia.johnson@moravian.edu",
      studentId: "STU006",
      degreeLevel: "BSN",
      major: "Nursing", 
      concentration: "RN-to-BSN",
      enrollmentYear: 2024,
      expectedGraduation: "Fall 2025",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.85", // Experienced RN returning for BSN
      createdAt: new Date()
    });

    // Moravian University Health Sciences Students - All 4 Tracks
    
    // Pre-Athletic Training Track Student (Junior, strong performer)
    const healthSciencesAthTrainingId = randomUUID();
    this.students.set(healthSciencesAthTrainingId, {
      id: healthSciencesAthTrainingId,
      firstName: "Jordan",
      lastName: "Thompson",
      email: "jordan.thompson@moravian.edu",
      studentId: "HS001",
      degreeLevel: "BS",
      major: "Health Sciences", 
      concentration: "Pre-Athletic Training",
      enrollmentYear: 2022,
      expectedGraduation: "Spring 2026",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.72", // Strong pre-professional student
      createdAt: new Date()
    });

    // Pre-Physical Therapy Track Student (Sophomore, excellent performer)
    const healthSciencesPhysTherapyId = randomUUID();
    this.students.set(healthSciencesPhysTherapyId, {
      id: healthSciencesPhysTherapyId,
      firstName: "Mia",
      lastName: "Patel",
      email: "mia.patel@moravian.edu",
      studentId: "HS002",
      degreeLevel: "BS",
      major: "Health Sciences", 
      concentration: "Pre-Physical Therapy",
      enrollmentYear: 2023,
      expectedGraduation: "Spring 2027",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.89", // High-achieving DPT candidate
      createdAt: new Date()
    });

    // Pre-Occupational Therapy Track Student (Senior, preparing for graduate school)
    const healthSciencesOccTherapyId = randomUUID();
    this.students.set(healthSciencesOccTherapyId, {
      id: healthSciencesOccTherapyId,
      firstName: "Taylor",
      lastName: "Williams",
      email: "taylor.williams@moravian.edu",
      studentId: "HS003",
      degreeLevel: "BS",
      major: "Health Sciences", 
      concentration: "Pre-Occupational Therapy",
      enrollmentYear: 2021,
      expectedGraduation: "Spring 2025",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.68", // Strong OT program candidate
      createdAt: new Date()
    });

    // Communication Sciences & Disorders Track Student (Junior, pursuing Speech-Language Pathology)
    const healthSciencesCommunicationId = randomUUID();
    this.students.set(healthSciencesCommunicationId, {
      id: healthSciencesCommunicationId,
      firstName: "Avery",
      lastName: "Rodriguez",
      email: "avery.rodriguez@moravian.edu",
      studentId: "HS004",
      degreeLevel: "BS",
      major: "Health Sciences", 
      concentration: "Communication Sciences & Disorders",
      enrollmentYear: 2022,
      expectedGraduation: "Spring 2026",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.81", // Excellent SLP program candidate
      createdAt: new Date()
    });

    // Add sample course enrollments for the expected student to test progress calculation
    const businessCourseIds = Array.from(this.courses.values()).filter(c => 
      ['BUS101', 'ACCT201', 'ENG101', 'MATH201', 'ECON201', 'STAT201'].includes(c.courseCode)
    );

    // Add completed courses for fall 2022 and spring 2023
    const completedCourses = [
      { courseCode: 'BUS101', grade: 'A', gradePoints: 4.0, semester: 'Fall 2022' },
      { courseCode: 'ENG101', grade: 'A-', gradePoints: 3.7, semester: 'Fall 2022' },
      { courseCode: 'MATH201', grade: 'B+', gradePoints: 3.3, semester: 'Fall 2022' },
      { courseCode: 'ACCT201', grade: 'A', gradePoints: 4.0, semester: 'Spring 2023' },
      { courseCode: 'ECON201', grade: 'A-', gradePoints: 3.7, semester: 'Spring 2023' },
      { courseCode: 'STAT201', grade: 'B+', gradePoints: 3.3, semester: 'Spring 2023' }
    ];

    for (const courseEnrollment of completedCourses) {
      const course = businessCourseIds.find(c => c.courseCode === courseEnrollment.courseCode);
      if (course) {
        const enrollmentId = randomUUID();
        this.studentEnrollments.set(enrollmentId, {
          id: enrollmentId,
          studentId: expectedStudentId,
          courseId: course.id,
          semester: courseEnrollment.semester,
          year: parseInt(courseEnrollment.semester.split(' ')[1]),
          academicSystem: "semester",
          grade: courseEnrollment.grade,
          gradePoints: courseEnrollment.gradePoints.toString(),
          status: "completed",
          transferCredit: 0,
          originalCreditValue: course.creditValue,
          originalCreditSystem: "credit_hours",
          clinicalHoursCompleted: 0,
          clinicalSite: null,
          preceptor: null,
          clinicalEvaluation: null,
          practiceHours: 0
        });
      }
    }

    // Add current in-progress courses for Fall 2024
    const inProgressCourses = ['FIN301', 'MKT301'];
    for (const courseCode of inProgressCourses) {
      const course = Array.from(this.courses.values()).find(c => c.courseCode === courseCode);
      if (course) {
        const enrollmentId = randomUUID();
        this.studentEnrollments.set(enrollmentId, {
          id: enrollmentId,
          studentId: expectedStudentId,
          courseId: course.id,
          semester: 'Fall 2024',
          year: 2024,
          academicSystem: "semester",
          grade: null,
          gradePoints: null,
          status: "in_progress",
          transferCredit: 0,
          originalCreditValue: course.creditValue,
          originalCreditSystem: "credit_hours",
          clinicalHoursCompleted: 0,
          clinicalSite: null,
          preceptor: null,
          clinicalEvaluation: null,
          practiceHours: 0
        });
      }
    }

    // Add nursing student completed prerequisite courses with clinical hours
    const nursingPrereqCourses = [
      { courseCode: 'BIOL103', grade: 'A-', gradePoints: 3.7, semester: 'Fall 2022', clinicalHours: 0 },
      { courseCode: 'BIOL104', grade: 'B+', gradePoints: 3.3, semester: 'Spring 2023', clinicalHours: 0 },
      { courseCode: 'BIOL205', grade: 'A', gradePoints: 4.0, semester: 'Fall 2023', clinicalHours: 0 },
      { courseCode: 'CHEM108', grade: 'B+', gradePoints: 3.3, semester: 'Summer 2023', clinicalHours: 0 },
      { courseCode: 'PSYC201', grade: 'A', gradePoints: 4.0, semester: 'Spring 2023', clinicalHours: 0 },
      { courseCode: 'STAT101', grade: 'B', gradePoints: 3.0, semester: 'Fall 2023', clinicalHours: 0 },
      { courseCode: 'NURS115', grade: 'A-', gradePoints: 3.7, semester: 'Spring 2024', clinicalHours: 72, site: 'Moravian Hospital', preceptor: 'Jane Smith, RN' },
      { courseCode: 'NURS212', grade: 'B+', gradePoints: 3.3, semester: 'Fall 2024', clinicalHours: 96, site: 'St. Luke Hospital', preceptor: 'Maria Lopez, RN' }
    ];

    // Add completed nursing courses for nursing student
    for (const courseEnrollment of nursingPrereqCourses) {
      const course = Array.from(this.courses.values()).find(c => c.courseCode === courseEnrollment.courseCode);
      if (course) {
        const enrollmentId = randomUUID();
        this.studentEnrollments.set(enrollmentId, {
          id: enrollmentId,
          studentId: nursingStudentId,
          courseId: course.id,
          semester: courseEnrollment.semester,
          year: parseInt(courseEnrollment.semester.split(' ')[1]),
          academicSystem: "semester",
          grade: courseEnrollment.grade,
          gradePoints: courseEnrollment.gradePoints.toString(),
          status: "completed",
          transferCredit: 0,
          originalCreditValue: course.creditValue,
          originalCreditSystem: "credit_hours",
          clinicalHoursCompleted: courseEnrollment.clinicalHours || 0,
          clinicalSite: courseEnrollment.site || null,
          preceptor: courseEnrollment.preceptor || null,
          clinicalEvaluation: courseEnrollment.clinicalHours > 0 ? "Satisfactory" : null,
          practiceHours: 0
        });
      }
    }

    // Add current nursing courses in progress
    const nursingInProgress = [
      { courseCode: 'NURS205', semester: 'Spring 2025' },
      { courseCode: 'NURS311', semester: 'Spring 2025', clinicalHours: 0, expectedClinicalHours: 120 }
    ];

    for (const courseEnrollment of nursingInProgress) {
      const course = Array.from(this.courses.values()).find(c => c.courseCode === courseEnrollment.courseCode);
      if (course) {
        const enrollmentId = randomUUID();
        this.studentEnrollments.set(enrollmentId, {
          id: enrollmentId,
          studentId: nursingStudentId,
          courseId: course.id,
          semester: courseEnrollment.semester,
          year: parseInt(courseEnrollment.semester.split(' ')[1]),
          academicSystem: "semester",
          grade: null,
          gradePoints: null,
          status: "enrolled",
          transferCredit: 0,
          originalCreditValue: course.creditValue,
          originalCreditSystem: "credit_hours",
          clinicalHoursCompleted: courseEnrollment.clinicalHours || 0,
          clinicalSite: null,
          preceptor: null,
          clinicalEvaluation: null,
          practiceHours: 0
        });
      }
    }

    // Add course enrollments for Accelerated BSN student (David Kim)
    const acceleratedCourses = [
      { courseCode: 'NURS115', grade: 'A', gradePoints: 4.0, semester: 'Summer 2024', clinicalHours: 72, site: 'Moravian Hospital', preceptor: 'Lisa Chen, RN' },
      { courseCode: 'NURS212', grade: 'A-', gradePoints: 3.7, semester: 'Fall 2024', clinicalHours: 96, site: 'Lehigh Valley Hospital', preceptor: 'Robert Davis, RN' },
      { courseCode: 'NURS205', grade: 'B+', gradePoints: 3.3, semester: 'Fall 2024', clinicalHours: 0 },
      { courseCode: 'NURS311', semester: 'Spring 2025', clinicalHours: 45, expectedClinicalHours: 120 }
    ];

    for (const courseEnrollment of acceleratedCourses) {
      const course = Array.from(this.courses.values()).find(c => c.courseCode === courseEnrollment.courseCode);
      if (course) {
        const enrollmentId = randomUUID();
        this.studentEnrollments.set(enrollmentId, {
          id: enrollmentId,
          studentId: acceleratedStudentId,
          courseId: course.id,
          semester: courseEnrollment.semester,
          year: parseInt(courseEnrollment.semester.split(' ')[1]),
          academicSystem: "semester",
          grade: courseEnrollment.grade || null,
          gradePoints: courseEnrollment.gradePoints?.toString() || null,
          status: courseEnrollment.grade ? "completed" : "enrolled",
          transferCredit: 0,
          originalCreditValue: course.creditValue,
          originalCreditSystem: "credit_hours",
          clinicalHoursCompleted: courseEnrollment.clinicalHours || 0,
          clinicalSite: courseEnrollment.site || null,
          preceptor: courseEnrollment.preceptor || null,
          clinicalEvaluation: courseEnrollment.clinicalHours > 0 && courseEnrollment.grade ? "Satisfactory" : null,
          practiceHours: 0
        });
      }
    }

    // Add course enrollments for RN-to-BSN student (Patricia Johnson) - has transfer credits
    const rnToBsnCourses = [
      { courseCode: 'NURS316', grade: 'A', gradePoints: 4.0, semester: 'Fall 2024', clinicalHours: 0 },
      { courseCode: 'NURS400', semester: 'Spring 2025', clinicalHours: 0 },
      { courseCode: 'NURS420', semester: 'Spring 2025', clinicalHours: 0 }
    ];

    for (const courseEnrollment of rnToBsnCourses) {
      const course = Array.from(this.courses.values()).find(c => c.courseCode === courseEnrollment.courseCode);
      if (course) {
        const enrollmentId = randomUUID();
        this.studentEnrollments.set(enrollmentId, {
          id: enrollmentId,
          studentId: rnToBsnStudentId,
          courseId: course.id,
          semester: courseEnrollment.semester,
          year: parseInt(courseEnrollment.semester.split(' ')[1]),
          academicSystem: "semester",
          grade: courseEnrollment.grade || null,
          gradePoints: courseEnrollment.gradePoints?.toString() || null,
          status: courseEnrollment.grade ? "completed" : "enrolled",
          transferCredit: 0,
          originalCreditValue: course.creditValue,
          originalCreditSystem: "credit_hours",
          clinicalHoursCompleted: courseEnrollment.clinicalHours || 0,
          clinicalSite: null,
          preceptor: null,
          clinicalEvaluation: null,
          practiceHours: 0
        });
      }
    }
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
        academicSystem: req.academicSystem as AcademicSystem,
        totalCreditsRequired: totalCredits,
        creditSystem: req.creditSystem as CreditSystem,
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
        creditValue: parseFloat(course.creditValue),
        originalCreditSystem: course.creditSystem as CreditSystem,
        targetCreditSystem: course.creditSystem as CreditSystem,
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

      const convertedValue = normalizeCredits(parseFloat(course.creditValue), course.creditSystem as CreditSystem, targetSystem as CreditSystem);
      const conversionInfo = getConversionInfo(parseFloat(course.creditValue), course.creditSystem as CreditSystem);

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
      
      let creditValue = parseFloat(course.creditValue);
      
      // Convert credits if systems don't match
      if (course.creditSystem !== targetCreditSystem) {
        creditValue = normalizeCredits(parseFloat(course.creditValue), course.creditSystem as CreditSystem, targetCreditSystem as CreditSystem);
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
        let requiredCredits = parseFloat(req.creditValueRequired || '0') || req.creditHoursRequired || 0;
        
        // Convert requirement credits if systems don't match
        if (req.creditSystem !== targetCreditSystem) {
          requiredCredits = normalizeCredits(requiredCredits, req.creditSystem as CreditSystem, targetCreditSystem as CreditSystem);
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
      academicSystem: student.academicSystem as AcademicSystem,
      preferredCreditSystem: student.preferredCreditSystem as CreditSystem,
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

  // ============================================================================
  // PLANNING ENGINE IMPLEMENTATION
  // ============================================================================

  // Course Offerings Management
  async getCourseOffering(id: string): Promise<CourseOffering | undefined> {
    return this.courseOfferings.get(id);
  }

  async getCourseOfferingsByCourse(courseId: string): Promise<CourseOffering[]> {
    return Array.from(this.courseOfferings.values()).filter(
      offering => offering.courseId === courseId && offering.isActive === 1
    );
  }

  async getAllCourseOfferings(filters?: CourseOfferingFilters): Promise<CourseOffering[]> {
    let offerings = Array.from(this.courseOfferings.values());
    
    if (filters?.availableOnly) {
      offerings = offerings.filter(o => o.isActive === 1);
    }
    
    if (filters?.season) {
      offerings = offerings.filter(o => o.seasons.includes(filters.season!));
    }
    
    return offerings;
  }

  async createCourseOffering(insertOffering: InsertCourseOffering): Promise<CourseOffering> {
    const id = randomUUID();
    const offering: CourseOffering = {
      ...insertOffering,
      id,
      frequency: insertOffering.frequency || "every_year",
      capacity: insertOffering.capacity || 30,
      isActive: insertOffering.isActive || 1,
      notes: insertOffering.notes || null
    };
    this.courseOfferings.set(id, offering);
    return offering;
  }

  async getCoursesWithOfferings(filters?: CourseOfferingFilters): Promise<CourseWithOfferings[]> {
    const courses = Array.from(this.courses.values());
    const coursesWithOfferings: CourseWithOfferings[] = [];
    
    for (const course of courses) {
      const offerings = await this.getCourseOfferingsByCourse(course.id);
      
      // Skip if filtering by department/level and course doesn't match
      if (filters?.department && course.department !== filters.department) continue;
      if (filters?.level && course.level !== filters.level) continue;
      
      // Determine next available terms
      const nextAvailable: string[] = [];
      const currentYear = new Date().getFullYear();
      
      for (const offering of offerings) {
        if (offering.isActive === 1) {
          for (const season of offering.seasons) {
            // Add next few instances based on frequency
            if (offering.frequency === "every_year") {
              nextAvailable.push(`${season} ${currentYear}`);
              nextAvailable.push(`${season} ${currentYear + 1}`);
            } else if (offering.frequency === "every_other_year") {
              nextAvailable.push(`${season} ${currentYear + 1}`);
            }
          }
        }
      }
      
      coursesWithOfferings.push({
        ...course,
        offerings: {
          seasons: offerings.flatMap(o => o.seasons),
          frequency: offerings[0]?.frequency || "varies",
          capacity: offerings[0]?.capacity || 30,
          nextAvailable: Array.from(new Set(nextAvailable)).sort()
        }
      });
    }
    
    return coursesWithOfferings;
  }

  // Remaining Requirements Analysis
  async computeRemainingRequirements(studentId: string): Promise<RemainingRequirement[]> {
    const student = await this.getStudent(studentId);
    if (!student) return [];
    
    const requirements = await this.getDegreeRequirements(
      student.degreeLevel, 
      student.major, 
      student.concentration || undefined
    );
    
    const enrollments = await this.getStudentEnrollments(studentId);
    const completedCourses = enrollments
      .filter(e => e.status === "completed")
      .map(e => e.courseId);
    
    const remainingRequirements: RemainingRequirement[] = [];
    
    for (const req of requirements) {
      const requiredCredits = parseFloat(req.creditValueRequired || '0') || req.creditHoursRequired || 0;
      
      // Calculate credits completed for this requirement
      let creditsCompleted = 0;
      const completedInCategory: string[] = [];
      
      if (req.requiredCourses && req.requiredCourses.length > 0) {
        // Specific courses required
        for (const courseCode of req.requiredCourses) {
          const course = Array.from(this.courses.values()).find(c => c.courseCode === courseCode);
          if (course && completedCourses.includes(course.id)) {
            creditsCompleted += parseFloat(course.creditValue);
            completedInCategory.push(courseCode);
          }
        }
      } else {
        // Category-based requirement - match by department or level
        for (const enrollment of enrollments) {
          if (enrollment.status === "completed") {
            const course = await this.getCourse(enrollment.courseId);
            if (course && this.courseMatchesRequirement(course, req)) {
              creditsCompleted += parseFloat(course.creditValue);
              completedInCategory.push(course.courseCode);
            }
          }
        }
      }
      
      const creditsRemaining = Math.max(0, requiredCredits - creditsCompleted);
      
      if (creditsRemaining > 0) {
        // Get suggested courses for this requirement
        const suggestedCourses = await this.getSuggestedCoursesForRequirement(req, completedInCategory);
        
        remainingRequirements.push({
          requirementType: req.requirementType as any,
          category: req.category || req.requirementType,
          creditHoursRequired: Math.round(requiredCredits),
          creditHoursRemaining: creditsRemaining,
          requiredCourses: req.requiredCourses || [],
          suggestedCourses,
          priority: this.getRequirementPriority(req, creditsRemaining)
        });
      }
    }
    
    return remainingRequirements;
  }

  private courseMatchesRequirement(course: Course, requirement: DegreeRequirement): boolean {
    // Match by department for general requirements
    if (requirement.requirementType === "general_ed") {
      return true; // General ed can be any course
    }
    
    if (requirement.requirementType === "major" && requirement.category) {
      return course.department.toLowerCase().includes(requirement.category.toLowerCase());
    }
    
    return false;
  }

  private async getSuggestedCoursesForRequirement(requirement: DegreeRequirement, completed: string[]): Promise<string[]> {
    if (requirement.requiredCourses && requirement.requiredCourses.length > 0) {
      // Return uncompleted required courses
      return requirement.requiredCourses.filter(code => !completed.includes(code));
    }
    
    // Suggest courses from relevant department
    const allCourses = Array.from(this.courses.values());
    const suggested = allCourses
      .filter(course => {
        if (requirement.requirementType === "major" && requirement.category) {
          return course.department.toLowerCase().includes(requirement.category.toLowerCase());
        }
        return course.level === "undergraduate"; // Default to undergrad courses
      })
      .map(c => c.courseCode)
      .slice(0, 5); // Limit suggestions
    
    return suggested;
  }

  private getRequirementPriority(requirement: DegreeRequirement, creditsRemaining: number): "high" | "medium" | "low" {
    if (requirement.requirementType === "core") return "high";
    if (creditsRemaining >= 12) return "high";
    if (creditsRemaining >= 6) return "medium";
    return "low";
  }

  // Planning Engine Core
  async optimizePlan(request: PlanRequest): Promise<PlanResult> {
    const requestId = randomUUID();
    
    // Get student and current progress
    const student = await this.getStudent(request.studentId);
    if (!student) {
      throw new Error("Student not found");
    }
    
    const currentProgress = await this.calculateStudentProgress(request.studentId);
    const remainingRequirements = await this.computeRemainingRequirements(request.studentId);
    
    // Get all remaining courses needed
    const remainingCourseIds = await this.getRemainingCourseIds(request.studentId, remainingRequirements);
    
    // Build prerequisite graph
    const prereqGraph = await this.buildPrerequisiteGraph(remainingCourseIds);
    
    // Generate academic terms based on preferences
    const startYear = new Date().getFullYear();
    const terms = getAcademicTerms(student.academicSystem as AcademicSystem, startYear, startYear + 6);
    
    // Generate scenarios
    const scenarios = {
      early: await this.generateScenario(request, "early", remainingCourseIds, prereqGraph, terms),
      on_time: await this.generateScenario(request, "on_time", remainingCourseIds, prereqGraph, terms),
      part_time: await this.generateScenario(request, "part_time", remainingCourseIds, prereqGraph, terms)
    };
    
    // Determine best scenario
    const bestScenario = this.selectBestScenario(scenarios);
    
    return {
      requestId,
      studentId: request.studentId,
      scenarios,
      currentProgress: {
        creditsEarned: currentProgress?.totalCreditsEarned || 0,
        creditsInProgress: currentProgress?.totalCreditsInProgress || 0,
        creditsRemaining: remainingRequirements.reduce((sum, req) => sum + req.creditHoursRemaining, 0),
        requirementsFulfilled: [],
        requirementsRemaining: remainingRequirements
      },
      recommendations: {
        bestScenario,
        reasoning: this.getScenarioReasoning(scenarios[bestScenario]),
        alternativeActions: ["Consider summer courses", "Take prerequisite courses early", "Balance course load"]
      },
      generatedAt: new Date().toISOString()
    };
  }

  private async getRemainingCourseIds(studentId: string, remainingRequirements: RemainingRequirement[]): Promise<string[]> {
    const courseIds: string[] = [];
    
    for (const req of remainingRequirements) {
      // Add specific required courses
      for (const courseCode of req.requiredCourses) {
        const course = Array.from(this.courses.values()).find(c => c.courseCode === courseCode);
        if (course) courseIds.push(course.id);
      }
      
      // Add suggested courses
      for (const courseCode of req.suggestedCourses) {
        const course = Array.from(this.courses.values()).find(c => c.courseCode === courseCode);
        if (course) courseIds.push(course.id);
      }
    }
    
    return Array.from(new Set(courseIds)); // Remove duplicates
  }

  private async generateScenario(
    request: PlanRequest, 
    scenario: PlanningScenario,
    remainingCourseIds: string[],
    prereqGraph: Map<string, PrerequisiteNode>,
    terms: AcademicTerm[]
  ): Promise<any> {
    const { maxCreditsPerTerm, minCreditsPerTerm, includeSummerTerms } = request.preferences;
    
    let maxCredits = maxCreditsPerTerm;
    let minCredits = minCreditsPerTerm;
    
    // Adjust credit loads based on scenario
    switch (scenario) {
      case "early":
        maxCredits = Math.min(21, maxCreditsPerTerm + 3);
        minCredits = Math.max(15, minCreditsPerTerm + 3);
        break;
      case "part_time":
        maxCredits = Math.min(12, maxCreditsPerTerm - 3);
        minCredits = Math.max(6, minCreditsPerTerm - 3);
        break;
    }
    
    // Filter terms if summer not included
    let availableTerms = terms;
    if (!includeSummerTerms) {
      availableTerms = terms.filter(t => t.season !== "Summer");
    }
    
    // Sort courses by prerequisite dependencies
    const sortedCourseIds = await this.topologicalSort(prereqGraph);
    
    // Pack courses into terms
    const termPacking = await this.packTerms(sortedCourseIds, availableTerms, maxCredits, minCredits);
    
    // Convert to PlannedTerm format
    const plannedTerms: PlannedTerm[] = [];
    let totalCredits = 0;
    const bottlenecks: any[] = [];
    const warnings: string[] = [];
    
    for (const packing of termPacking) {
      const term = availableTerms.find(t => t.id === packing.termId);
      if (!term) continue;
      
      const courses: PlannedCourse[] = [];
      
      for (const courseId of packing.courses) {
        const course = await this.getCourse(courseId);
        if (!course) continue;
        
        const isAvailable = await this.isCourseAvailableInTerm(courseId, term.season);
        
        courses.push({
          courseId: course.id,
          courseCode: course.courseCode,
          title: course.title,
          creditValue: parseFloat(course.creditValue),
          creditSystem: course.creditSystem as CreditSystem,
          isRequired: true, // Simplified for now
          prerequisitesMet: true, // Checked during topological sort
          availableInTerm: isAvailable,
          priority: "medium"
        });
        
        totalCredits += parseFloat(course.creditValue);
        
        if (!isAvailable) {
          warnings.push(`${course.courseCode} may not be available in ${term.season}`);
        }
      }
      
      const plannedTerm: PlannedTerm = {
        id: term.id,
        name: term.name,
        season: term.season,
        year: term.year,
        startMonth: term.startMonth,
        endMonth: term.endMonth,
        courses,
        totalCredits: packing.totalCredits,
        maxCredits,
        minCredits,
        isOptional: term.season === "Summer",
        warnings: packing.conflicts
      };
      
      plannedTerms.push(plannedTerm);
      
      // Check for bottlenecks
      if (packing.conflicts.length > 0) {
        bottlenecks.push({
          term: term.name,
          issues: packing.conflicts,
          suggestions: ["Consider alternative courses", "Adjust prerequisites"]
        });
      }
    }
    
    const lastTerm = plannedTerms[plannedTerms.length - 1];
    const predictedGraduation = lastTerm ? `${lastTerm.season} ${lastTerm.year}` : "TBD";
    
    return {
      scenario,
      terms: plannedTerms,
      predictedGraduation,
      totalTerms: plannedTerms.length,
      totalCredits,
      feasibilityScore: this.calculateFeasibilityScore(plannedTerms, warnings.length),
      bottlenecks,
      warnings,
      confidence: warnings.length === 0 ? "high" : warnings.length < 3 ? "medium" : "low"
    };
  }

  private async isCourseAvailableInTerm(courseId: string, season: string): Promise<boolean> {
    const offerings = await this.getCourseOfferingsByCourse(courseId);
    return offerings.some(offering => offering.seasons.includes(season) && offering.isActive === 1);
  }

  private calculateFeasibilityScore(terms: PlannedTerm[], warningCount: number): number {
    let score = 100;
    
    // Reduce score for warnings
    score -= warningCount * 5;
    
    // Check for overloaded terms
    for (const term of terms) {
      if (term.totalCredits > 18) {
        score -= 10;
      }
      if (term.totalCredits < 12 && !term.isOptional) {
        score -= 5;
      }
    }
    
    return Math.max(0, score);
  }

  private selectBestScenario(scenarios: any): PlanningScenario {
    const scores = {
      early: scenarios.early.feasibilityScore * 0.8, // Penalize aggressive schedules
      on_time: scenarios.on_time.feasibilityScore,
      part_time: scenarios.part_time.feasibilityScore * 0.9 // Slight penalty for extended timeline
    };
    
    return Object.keys(scores).reduce((a, b) => 
      scores[a as keyof typeof scores] > scores[b as keyof typeof scores] ? a : b
    ) as PlanningScenario;
  }

  private getScenarioReasoning(scenario: any): string {
    if (scenario.feasibilityScore >= 90) {
      return "Highly feasible plan with minimal conflicts";
    } else if (scenario.feasibilityScore >= 70) {
      return "Good plan with some minor scheduling considerations";
    } else {
      return "Challenging plan requiring careful scheduling and prerequisite management";
    }
  }

  async validatePlan(studentId: string, terms: PlannedTerm[]): Promise<PlanValidationResult> {
    const warnings: any[] = [];
    let prerequisiteViolations = 0;
    let creditLoadViolations = 0;
    
    // Build prerequisite tracking
    const completedCourses = new Set<string>();
    const student = await this.getStudent(studentId);
    
    if (student) {
      const enrollments = await this.getStudentEnrollments(studentId);
      enrollments
        .filter(e => e.status === "completed")
        .forEach(e => completedCourses.add(e.courseId));
    }
    
    let totalCredits = 0;
    
    for (const term of terms) {
      // Check credit load
      if (term.totalCredits > term.maxCredits) {
        creditLoadViolations++;
        warnings.push({
          termId: term.id,
          courseCode: "ALL",
          message: `Credit overload: ${term.totalCredits} exceeds maximum ${term.maxCredits}`,
          severity: "error" as const
        });
      }
      
      if (term.totalCredits < term.minCredits && !term.isOptional) {
        creditLoadViolations++;
        warnings.push({
          termId: term.id,
          courseCode: "ALL",
          message: `Below minimum credits: ${term.totalCredits} less than minimum ${term.minCredits}`,
          severity: "warning" as const
        });
      }
      
      // Check prerequisites for each course
      for (const course of term.courses) {
        const courseData = await this.getCourse(course.courseId);
        if (courseData && courseData.prerequisites && courseData.prerequisites.length > 0) {
          for (const prereqCode of courseData.prerequisites) {
            const prereqCourse = Array.from(this.courses.values()).find(c => c.courseCode === prereqCode);
            if (prereqCourse && !completedCourses.has(prereqCourse.id)) {
              prerequisiteViolations++;
              warnings.push({
                termId: term.id,
                courseCode: course.courseCode,
                message: `Missing prerequisite: ${prereqCode}`,
                severity: "error" as const
              });
            }
          }
        }
        
        // Check course availability
        if (!course.availableInTerm) {
          warnings.push({
            termId: term.id,
            courseCode: course.courseCode,
            message: `Course may not be offered in ${term.season}`,
            severity: "warning" as const
          });
        }
        
        totalCredits += course.creditValue;
      }
      
      // Mark courses as completed for next term's prerequisite checking
      term.courses.forEach(course => completedCourses.add(course.courseId));
    }
    
    const lastTerm = terms[terms.length - 1];
    const predictedGraduation = lastTerm ? `${lastTerm.season} ${lastTerm.year}` : "TBD";
    
    return {
      isValid: warnings.filter(w => w.severity === "error").length === 0,
      warnings,
      summary: {
        totalCredits,
        predictedGraduation,
        requirementsSatisfied: true, // Simplified for now
        prerequisiteViolations,
        creditLoadViolations
      }
    };
  }

  // Planning Engine Internal Methods
  async buildPrerequisiteGraph(courseIds: string[]): Promise<Map<string, PrerequisiteNode>> {
    const graph = new Map<string, PrerequisiteNode>();
    
    for (const courseId of courseIds) {
      const course = await this.getCourse(courseId);
      if (!course) continue;
      
      const prerequisites = course.prerequisites || [];
      const prereqIds = [];
      
      // Convert prerequisite course codes to IDs
      for (const prereqCode of prerequisites) {
        const prereqCourse = Array.from(this.courses.values()).find(c => c.courseCode === prereqCode);
        if (prereqCourse) {
          prereqIds.push(prereqCourse.courseCode); // Use course code for easier lookup
        }
      }
      
      graph.set(course.courseCode, {
        courseCode: course.courseCode,
        prerequisites: prereqIds,
        dependents: [],
        level: 0,
        earliestTerm: 0
      });
    }
    
    // Build dependent relationships
    for (const [courseCode, node] of Array.from(graph.entries())) {
      for (const prereqCode of node.prerequisites) {
        const prereqNode = graph.get(prereqCode);
        if (prereqNode) {
          prereqNode.dependents.push(courseCode);
        }
      }
    }
    
    // Calculate levels (topological depth)
    this.calculatePrerequisiteLevels(graph);
    
    return graph;
  }

  private calculatePrerequisiteLevels(graph: Map<string, PrerequisiteNode>): void {
    const visited = new Set<string>();
    
    const calculateLevel = (courseCode: string): number => {
      if (visited.has(courseCode)) return graph.get(courseCode)?.level || 0;
      
      visited.add(courseCode);
      const node = graph.get(courseCode);
      if (!node) return 0;
      
      let maxPrereqLevel = -1;
      for (const prereqCode of node.prerequisites) {
        maxPrereqLevel = Math.max(maxPrereqLevel, calculateLevel(prereqCode));
      }
      
      node.level = maxPrereqLevel + 1;
      return node.level;
    };
    
    for (const courseCode of Array.from(graph.keys())) {
      calculateLevel(courseCode);
    }
  }

  async topologicalSort(graph: Map<string, PrerequisiteNode>): Promise<string[]> {
    const result: string[] = [];
    const visited = new Set<string>();
    const visiting = new Set<string>();
    
    const visit = (courseCode: string): void => {
      if (visiting.has(courseCode)) {
        throw new Error(`Circular dependency detected involving ${courseCode}`);
      }
      if (visited.has(courseCode)) return;
      
      visiting.add(courseCode);
      const node = graph.get(courseCode);
      
      if (node) {
        for (const prereqCode of node.prerequisites) {
          visit(prereqCode);
        }
      }
      
      visiting.delete(courseCode);
      visited.add(courseCode);
      result.push(courseCode);
    };
    
    // Sort by level first, then visit
    const sortedByCodes = Array.from(graph.keys()).sort((a, b) => {
      const levelA = graph.get(a)?.level || 0;
      const levelB = graph.get(b)?.level || 0;
      return levelA - levelB;
    });
    
    for (const courseCode of sortedByCodes) {
      visit(courseCode);
    }
    
    return result;
  }

  async packTerms(
    availableCourses: string[], 
    terms: AcademicTerm[], 
    maxCreditsPerTerm: number, 
    minCreditsPerTerm: number
  ): Promise<TermPacking[]> {
    const packing: TermPacking[] = [];
    const remainingCourses = [...availableCourses];
    
    for (let i = 0; i < terms.length && remainingCourses.length > 0; i++) {
      const term = terms[i];
      const termCourses: string[] = [];
      let termCredits = 0;
      const conflicts: string[] = [];
      
      // Try to pack courses into this term
      for (let j = remainingCourses.length - 1; j >= 0; j--) {
        const courseCode = remainingCourses[j];
        const course = Array.from(this.courses.values()).find(c => c.courseCode === courseCode);
        
        if (!course) continue;
        
        // Check if adding this course would exceed credit limit
        if (termCredits + parseFloat(course.creditValue) <= maxCreditsPerTerm) {
          // Check if course is available in this term
          const isAvailable = await this.isCourseAvailableInTerm(course.id, term.season);
          
          if (isAvailable) {
            termCourses.push(courseCode);
            termCredits += parseFloat(course.creditValue);
            remainingCourses.splice(j, 1);
          } else {
            conflicts.push(`${courseCode} not available in ${term.season}`);
          }
        }
      }
      
      // Check if minimum credits requirement is met
      if (termCredits < minCreditsPerTerm && term.season !== "Summer") {
        conflicts.push(`Below minimum credits: ${termCredits} < ${minCreditsPerTerm}`);
      }
      
      packing.push({
        termId: term.id,
        courses: termCourses,
        totalCredits: termCredits,
        hasSpace: termCredits < maxCreditsPerTerm,
        conflicts
      });
    }
    
    return packing;
  }

  async getNextAvailableTerms(courseId: string, fromTerm: string): Promise<string[]> {
    const offerings = await this.getCourseOfferingsByCourse(courseId);
    const availableTerms: string[] = [];
    
    // Parse from term
    const [fromSeason, fromYearStr] = fromTerm.split(' ');
    const fromYear = parseInt(fromYearStr);
    
    for (const offering of offerings) {
      if (offering.isActive !== 1) continue;
      
      for (const season of offering.seasons) {
        // Add terms for next 2 years
        for (let year = fromYear; year <= fromYear + 2; year++) {
          const termName = `${season} ${year}`;
          
          // Only include terms after fromTerm
          if (year > fromYear || (year === fromYear && this.isSeasonAfter(season, fromSeason))) {
            availableTerms.push(termName);
          }
        }
      }
    }
    
    return availableTerms.sort();
  }

  private isSeasonAfter(season1: string, season2: string): boolean {
    const seasonOrder = ["Spring", "Summer", "Fall", "Winter"];
    return seasonOrder.indexOf(season1) > seasonOrder.indexOf(season2);
  }
}

export const storage = new MemStorage();
