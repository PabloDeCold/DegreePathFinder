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
  type UploadTranscriptResult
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
  
  // What-If Analysis
  listPrograms(): Promise<AvailableProgram[]>;
  analyzeWhatIf(request: WhatIfRequest): Promise<WhatIfResult>;
  
  // Transcript Analysis
  processTranscriptAnalysis(request: UploadTranscriptRequest, analysis: TranscriptAnalysis): Promise<UploadTranscriptResult>;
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
      academicStatus: insertStudent.academicStatus || "active",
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
      description: insertRequirement.description || null,
      requiredCourses: insertRequirement.requiredCourses || null,
      creditHoursRequired: insertRequirement.creditHoursRequired || null,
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
      grade: insertEnrollment.grade || null,
      gradePoints: insertEnrollment.gradePoints || null,
      status: insertEnrollment.status || "enrolled",
      transferCredit: insertEnrollment.transferCredit ?? 0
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
}

export const storage = new MemStorage();
