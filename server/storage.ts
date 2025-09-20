import { 
  // Multi-tenant foundation types
  type Institution,
  type InsertInstitution,
  type User,
  type InsertUser,
  type DegreeProgram,
  type InsertDegreeProgram,
  // Core entity types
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
  type PlanningScenario,
  type WorksheetUpload,
  type InsertWorksheetUpload,
  type WorksheetAnalysis,
  type InsertWorksheetAnalysis,
  type RequirementOverride,
  type InsertRequirementOverride,
  type WorksheetUploadRequest,
  type WorksheetAnalysisResult,
  // JST (Joint Service Transcript) types
  type JstUploadRequest,
  type JstUploadResult,
  type JstAnalysis,
  type MilitaryCreditMapping,
  type InsertMilitaryCreditMapping,
  type StudentMilitaryRecord,
  type InsertStudentMilitaryRecord,
  type StudentMilitaryCredit,
  type InsertStudentMilitaryCredit,
  type EnhancedTranscriptAnalysis,
  type MilitaryBranch,
  // FERPA Student Rights Types
  type StudentRecordAmendment,
  type InsertStudentRecordAmendment,
  type StudentRecordAccessHistory,
  type InsertStudentRecordAccessHistory,
  type DataRetentionPolicy,
  type InsertDataRetentionPolicy,
  type DataRetentionExecutionLog,
  type InsertDataRetentionExecutionLog,
  type StudentRightsExerciseLog,
  type InsertStudentRightsExerciseLog,
  type StudentDataConsent,
  type InsertStudentDataConsent,
  type StudentRecordAuditLog,
  type InsertStudentRecordAuditLog,
  type FileUploadAuditLog,
  type InsertFileUploadAuditLog,
  type SecurityIncidentLog,
  type InsertSecurityIncidentLog,
  type AiDataProcessingLog,
  type InsertAiDataProcessingLog,
  type ComplianceReport,
  type InsertComplianceReport,
  type UserSession,
  type InsertUserSession,
  type TokenBlacklist,
  type InsertTokenBlacklist,
  // Additional types
  type UserRole,
  type DegreeRequirementsSpec,
  // ROTC Program Support types
  type RotcProgram,
  type InsertRotcProgram,
  type RotcCadet,
  type InsertRotcCadet,
  type RotcCourseRequirement,
  type InsertRotcCourseRequirement,
  type RotcTrainingEvent,
  type InsertRotcTrainingEvent,
  type RotcFitnessRecord,
  type InsertRotcFitnessRecord,
  type RotcDashboardSummary,
  type RotcCommissioningTimelineRequest,
  type RotcCommissioningTimelineResult,
  // Career Pathway Alignment types
  type CareerPathway,
  type InsertCareerPathway,
  type ProfessionalCertification,
  type InsertProfessionalCertification,
  type StudentCareerPlanning,
  type InsertStudentCareerPlanning,
  type IndustryPartnership,
  type InsertIndustryPartnership,
  type AlumniCareerTracking,
  type InsertAlumniCareerTracking,
  type CareerPathwayAnalysisRequest,
  type CareerPathwayAnalysisResult,
  type SkillsGapAnalysisRequest,
  type SkillsGapAnalysisResult,
  // Enhanced Transfer Credit types
  type TransferCreditAnalysisRequest,
  type TransferCreditAnalysisResult,
  type ComprehensiveTransferPortfolioRequest,
  type ComprehensiveTransferPortfolioResult,
  type ClearinghouseVerificationRequest,
  type MilitaryDatabaseLookup,
  type JobMarketAnalysisRequest,
  // USACC Form 104-R types
  type Usacc104RForm,
  type InsertUsacc104RForm,
  type Usacc104RTerm,
  type InsertUsacc104RTerm,
  type Usacc104RCourse,
  type InsertUsacc104RCourse,
  type Usacc104RSignature,
  type InsertUsacc104RSignature,
  type Complete104RForm,
  // Institutional Setup types
  // Institution and InsertInstitution already imported above
  type SetupWizardProgress,
  type InsertSetupWizardProgress,
  type InstitutionSetupDetails,
  type InstitutionBranding,
  type InstitutionProgram,
  type InstitutionAdmin,
  type CompleteInstitutionalSetup,
  type SetupWizardStepData,
  type SetupWizardStatusResponse,
  type SetupWizardUpdateResponse,
  // Program Template System types
  type DegreeProgramTemplate,
  type InsertDegreeProgramTemplate,
  type TemplateRequirement,
  type InsertTemplateRequirement,
  type TemplateCourse,
  type InsertTemplateCourse,
  type TemplateUsageTracking,
  type InsertTemplateUsageTracking,
  type TemplateCustomization,
  type InsertTemplateCustomization,
  type TemplateWithDetails,
  type TemplatePreview,
  type TemplateSearchResult,
  type TemplateSearchFilters,
  type TemplateApplicationResult,
  type TemplateCustomizationResult,
  type TemplateAnalytics,
  type ApplyTemplateRequest,
  type CustomizeTemplateRequest,
  type RateTemplateRequest,
  // Advisor Dashboard types
  type AdvisorAlert,
  type InsertAdvisorAlert,
  type StudentProgressSnapshot,
  type InsertStudentProgressSnapshot,
  type AdvisorStudentInteraction,
  type InsertAdvisorStudentInteraction,
  type AdvisorDashboardSummary,
  type StudentSummaryForAdvisor,
  type AdvisorStudentList,
  // Comprehensive Academic Planning types
  type StudentSchedule,
  type InsertStudentSchedule,
  type ScheduleTimeSlot,
  type InsertScheduleTimeSlot,
  type ScheduleConflict,
  type InsertScheduleConflict,
  type GpaCalculation,
  type InsertGpaCalculation,
  type GpaScenario,
  type InsertGpaScenario,
  type CourseDifficultyProfile,
  type InsertCourseDifficultyProfile,
  type StudentWorkloadPrediction,
  type InsertStudentWorkloadPrediction,
  type AcademicPlanningPreferences,
  type InsertAcademicPlanningPreferences,
  // Comprehensive Planning API types
  type ScheduleOptimizationRequest,
  type ScheduleOptimizationResult,
  type GpaCalculationRequest,
  type GpaCalculationResult,
  type WhatIfScenarioRequest,
  type WhatIfScenarioResult,
  type WorkloadPredictionRequest,
  type WorkloadPredictionResult,
  type PlanningDashboardSummary,
  // Collaborative Learning types
  type InstructorRating,
  type InsertInstructorRating,
  type StudyGroup,
  type InsertStudyGroup,
  type StudyGroupMember,
  type InsertStudyGroupMember,
  type StudySession,
  type InsertStudySession,
  type StudySessionAttendance,
  type InsertStudySessionAttendance,
  type ReviewInteraction,
  type InsertReviewInteraction,
  // Course-related types
  type Instructor,
  type InsertInstructor,
  type CourseSection,
  type InsertCourseSection,
  type CourseStatistics,
  type InsertCourseStatistics,
  type CourseReview,
  type InsertCourseReview,
  type PrerequisiteEdge,
  type InsertPrerequisiteEdge,
  // Course search and analytics types
  type CourseSearchFilters,
  type CourseSearchResult,
  type CourseAutocompleteResult,
  type EnhancedCourseDetails,
  type CourseAnalytics,
  type PrerequisiteGraph,
  type InstructorDetails,
  // Transfer credit types
  type ExternalInstitution,
  type InsertExternalInstitution,
  type ArticulationAgreement,
  type InsertArticulationAgreement,
  type CourseEquivalency,
  type InsertCourseEquivalency,
  type TransferCreditApplication,
  type InsertTransferCreditApplication,
  type TransferCreditApplicationWithDetails,
  type TransferCreditEvaluation,
  type InsertTransferCreditEvaluation,
  type TransferCreditEvaluationWithDetails,
  type TransferCreditAppeal,
  type InsertTransferCreditAppeal,
  type TransferCreditSearchFilters,
  type BulkTransferCreditRequest,
  type BulkTransferCreditResult,
  type TransferCreditStatistics,
  type TransferCreditAuditTrail,
  type EquivalencySearchRequest,
  type EquivalencySearchResult
} from "@shared/schema";
import type { ParsedWorksheetData } from "./worksheetParsers";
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
import { 
  ALL_DEGREE_TEMPLATES, 
  generateTemplateRequirements, 
  generateTemplateCourses 
} from "@shared/templateData";

// AuthContext type for tenant filtering
export interface AuthContext {
  userId: string;
  tenantId: string;
  role: string;
  permissions: string[];
  studentId?: string;
  assignedStudents?: string[];
}

export interface IStorage {
  // Students - SECURITY: All methods now require AuthContext for tenant filtering
  getStudent(id: string, authContext: AuthContext): Promise<Student | undefined>;
  getStudentByStudentId(studentId: string, authContext: AuthContext): Promise<Student | undefined>;
  getAllStudents(authContext: AuthContext): Promise<Student[]>;
  createStudent(student: InsertStudent, authContext: AuthContext): Promise<Student>;
  updateStudent(id: string, student: Partial<InsertStudent>, authContext: AuthContext): Promise<Student | undefined>;
  
  // Courses - SECURITY: All methods now require AuthContext for tenant filtering
  getCourse(id: string, authContext: AuthContext): Promise<Course | undefined>;
  getCourseByCode(courseCode: string, authContext: AuthContext): Promise<Course | undefined>;
  getAllCourses(authContext: AuthContext): Promise<Course[]>;
  getCoursesByDepartment(department: string, authContext: AuthContext): Promise<Course[]>;
  createCourse(course: InsertCourse, authContext: AuthContext): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>, authContext: AuthContext): Promise<Course | undefined>;
  
  // Enhanced Course Queries
  searchCourses(filters: CourseSearchFilters, authContext: AuthContext): Promise<CourseSearchResult>;
  autocompleteCourses(query: string, authContext: AuthContext, limit?: number): Promise<CourseAutocompleteResult>;
  getCourseDetails(courseId: string, authContext: AuthContext): Promise<EnhancedCourseDetails | undefined>;
  getCoursesByTags(tags: string[], authContext: AuthContext): Promise<Course[]>;
  getCoursesByDifficulty(difficultyLevel: string, authContext: AuthContext): Promise<Course[]>;
  getCoursesByInstructor(instructorId: string, authContext: AuthContext): Promise<Course[]>;
  getCourseAnalytics(courseId: string, authContext: AuthContext): Promise<CourseAnalytics | undefined>;
  getPrerequisiteGraph(courseId: string, authContext: AuthContext): Promise<PrerequisiteGraph>;
  
  // =============================================================================
  // ADVANCED COURSE CATALOG STORAGE METHODS - NEW ENTITIES
  // =============================================================================
  
  // Instructors
  getInstructor(id: string): Promise<Instructor | undefined>;
  getInstructorByEmail(email: string): Promise<Instructor | undefined>;
  getAllInstructors(): Promise<Instructor[]>;
  getInstructorsByDepartment(department: string): Promise<Instructor[]>;
  createInstructor(instructor: InsertInstructor): Promise<Instructor>;
  updateInstructor(id: string, instructor: Partial<InsertInstructor>): Promise<Instructor | undefined>;
  getInstructorDetails(instructorId: string): Promise<InstructorDetails | undefined>;
  
  // Course Sections
  getCourseSection(id: string): Promise<CourseSection | undefined>;
  getCourseSectionsByCourse(courseId: string): Promise<CourseSection[]>;
  getCourseSectionsByInstructor(instructorId: string): Promise<CourseSection[]>;
  getCourseSectionsByTerm(semester: string, year: number): Promise<CourseSection[]>;
  createCourseSection(section: InsertCourseSection): Promise<CourseSection>;
  updateCourseSection(id: string, section: Partial<InsertCourseSection>): Promise<CourseSection | undefined>;
  getAvailableSections(courseId: string, semester?: string): Promise<CourseSection[]>;
  
  // Course Statistics
  getCourseStatistics(id: string): Promise<CourseStatistics | undefined>;
  getCourseStatisticsByCourse(courseId: string): Promise<CourseStatistics[]>;
  getCourseStatisticsByTerm(academicTerm: string, year: number): Promise<CourseStatistics[]>;
  createCourseStatistics(statistics: InsertCourseStatistics): Promise<CourseStatistics>;
  updateCourseStatistics(id: string, statistics: Partial<InsertCourseStatistics>): Promise<CourseStatistics | undefined>;
  calculateCourseStatistics(courseId: string, academicTerm: string, year: number): Promise<CourseStatistics>;
  
  // Course Reviews
  getCourseReview(id: string): Promise<CourseReview | undefined>;
  getCourseReviewsByCourse(courseId: string): Promise<CourseReview[]>;
  getCourseReviewsByStudent(studentId: string): Promise<CourseReview[]>;
  getCourseReviewsByInstructor(instructorId: string): Promise<CourseReview[]>;
  createCourseReview(review: InsertCourseReview): Promise<CourseReview>;
  updateCourseReview(id: string, review: Partial<InsertCourseReview>): Promise<CourseReview | undefined>;
  moderateCourseReview(reviewId: string, moderatedBy: string, approved: boolean, notes?: string): Promise<CourseReview | undefined>;
  getAverageRatings(courseId: string): Promise<{
    overallRating: number;
    difficultyRating: number;
    workloadRating: number;
    recommendationRating: number;
    totalReviews: number;
  }>;
  
  // Course Aggregates - Unified data for collaborative features display
  getCourseAggregates(courseId: string): Promise<{
    courseId: string;
    avgRating: number;
    ratingCount: number;
    reviewCount: number;
    studyGroupCount: number;
    avgDifficulty: number;
  }>;
  
  // =============================================================================
  // COLLABORATIVE LEARNING STORAGE METHODS - NEW COLLABORATIVE FEATURES
  // =============================================================================
  
  // Instructor Ratings
  getInstructorRating(id: string): Promise<InstructorRating | undefined>;
  getInstructorRatingsByInstructor(instructorId: string): Promise<InstructorRating[]>;
  getInstructorRatingsByStudent(studentId: string): Promise<InstructorRating[]>;
  getInstructorRatingsByCourse(courseId: string): Promise<InstructorRating[]>;
  createInstructorRating(rating: InsertInstructorRating): Promise<InstructorRating>;
  updateInstructorRating(id: string, rating: Partial<InsertInstructorRating>): Promise<InstructorRating | undefined>;
  moderateInstructorRating(ratingId: string, moderatedBy: string, approved: boolean, notes?: string): Promise<InstructorRating | undefined>;
  getInstructorAverageRatings(instructorId: string): Promise<{
    overallTeachingRating: number;
    clarityRating: number;
    organizationRating: number;
    availabilityRating: number;
    fairnessRating: number;
    engagementRating: number;
    totalRatings: number;
  }>;
  
  // Study Groups
  getStudyGroup(id: string): Promise<StudyGroup | undefined>;
  getStudyGroupsByStudent(studentId: string): Promise<StudyGroup[]>;
  getStudyGroupsByCourse(courseId: string): Promise<StudyGroup[]>;
  getStudyGroupsByTerm(semester: string, year: number): Promise<StudyGroup[]>;
  getPublicStudyGroups(courseId?: string): Promise<StudyGroup[]>;
  searchStudyGroups(filters: {
    courseId?: string;
    studyStyle?: string[];
    targetGrades?: string[];
    meetingFrequency?: string;
    isPublic?: boolean;
    hasOpenSpots?: boolean;
    semester?: string;
    year?: number;
  }): Promise<StudyGroup[]>;
  createStudyGroup(group: InsertStudyGroup): Promise<StudyGroup>;
  updateStudyGroup(id: string, group: Partial<InsertStudyGroup>): Promise<StudyGroup | undefined>;
  deleteStudyGroup(id: string): Promise<boolean>;
  
  // Study Group Members
  getStudyGroupMember(id: string): Promise<StudyGroupMember | undefined>;
  getStudyGroupMembers(groupId: string): Promise<StudyGroupMember[]>;
  getStudentStudyGroupMemberships(studentId: string): Promise<StudyGroupMember[]>;
  createStudyGroupMember(member: InsertStudyGroupMember): Promise<StudyGroupMember>;
  updateStudyGroupMember(id: string, member: Partial<InsertStudyGroupMember>): Promise<StudyGroupMember | undefined>;
  removeStudyGroupMember(groupId: string, studentId: string): Promise<boolean>;
  joinStudyGroup(groupId: string, studentId: string, preferences?: Partial<InsertStudyGroupMember>): Promise<StudyGroupMember>;
  leaveStudyGroup(groupId: string, studentId: string): Promise<boolean>;
  approveStudyGroupMember(groupId: string, studentId: string, approvedBy: string): Promise<StudyGroupMember | undefined>;
  getStudyGroupCompatibility(studentId: string, groupId: string): Promise<{
    compatibilityScore: number;
    matchingFactors: string[];
    potentialIssues: string[];
    recommendation: 'highly_recommended' | 'recommended' | 'neutral' | 'not_recommended';
  }>;
  
  // Study Sessions
  getStudySession(id: string): Promise<StudySession | undefined>;
  getStudySessionsByGroup(groupId: string): Promise<StudySession[]>;
  getStudySessionsByStudent(studentId: string): Promise<StudySession[]>;
  getUpcomingStudySessions(studentId?: string): Promise<StudySession[]>;
  createStudySession(session: InsertStudySession): Promise<StudySession>;
  updateStudySession(id: string, session: Partial<InsertStudySession>): Promise<StudySession | undefined>;
  cancelStudySession(id: string, canceledBy: string, reason?: string): Promise<StudySession | undefined>;
  deleteStudySession(id: string): Promise<boolean>;
  
  // Study Session Attendance
  getStudySessionAttendance(id: string): Promise<StudySessionAttendance | undefined>;
  getStudySessionAttendees(sessionId: string): Promise<StudySessionAttendance[]>;
  getStudentAttendanceHistory(studentId: string): Promise<StudySessionAttendance[]>;
  createStudySessionAttendance(attendance: InsertStudySessionAttendance): Promise<StudySessionAttendance>;
  updateStudySessionAttendance(id: string, attendance: Partial<InsertStudySessionAttendance>): Promise<StudySessionAttendance | undefined>;
  rsvpToStudySession(sessionId: string, studentId: string, rsvpStatus: 'yes' | 'no' | 'maybe'): Promise<StudySessionAttendance>;
  markSessionAttendance(sessionId: string, studentId: string, attended: boolean, participationLevel?: number): Promise<StudySessionAttendance>;
  
  // Review Interactions (for both course reviews and instructor ratings)
  getReviewInteraction(id: string): Promise<ReviewInteraction | undefined>;
  getReviewInteractions(reviewId: string, reviewType: 'course_review' | 'instructor_rating'): Promise<ReviewInteraction[]>;
  getStudentReviewInteractions(studentId: string): Promise<ReviewInteraction[]>;
  createReviewInteraction(interaction: InsertReviewInteraction): Promise<ReviewInteraction>;
  markReviewHelpful(reviewId: string, reviewType: 'course_review' | 'instructor_rating', studentId: string, helpful: boolean): Promise<ReviewInteraction>;
  reportReview(reviewId: string, reviewType: 'course_review' | 'instructor_rating', studentId: string, reason: string, details?: string): Promise<ReviewInteraction>;
  getReviewHelpfulnessStats(reviewId: string, reviewType: 'course_review' | 'instructor_rating'): Promise<{
    helpfulVotes: number;
    notHelpfulVotes: number;
    reportCount: number;
    helpfulnessRatio: number;
  }>;
  
  // Collaborative Analytics & Recommendations
  getStudyGroupRecommendations(studentId: string, courseId?: string): Promise<Array<{
    group: StudyGroup;
    compatibilityScore: number;
    reasons: string[];
  }>>;
  getStudyGroupAnalytics(groupId: string): Promise<{
    totalSessions: number;
    averageAttendance: number;
    sessionEffectiveness: number;
    memberRetention: number;
    academicImpact: {
      averageGradeImprovement: number;
      participantSuccessRate: number;
    };
  }>;
  getCommunityModerationQueue(): Promise<Array<{
    id: string;
    type: 'course_review' | 'instructor_rating' | 'study_group' | 'study_session';
    content: string;
    reportCount: number;
    flaggedReason: string;
    createdAt: string;
  }>>;
  
  // Prerequisite Edges
  getPrerequisiteEdge(id: string): Promise<PrerequisiteEdge | undefined>;
  getPrerequisiteEdgesByFromCourse(fromCourseId: string): Promise<PrerequisiteEdge[]>;
  getPrerequisiteEdgesByToCourse(toCourseId: string): Promise<PrerequisiteEdge[]>;
  createPrerequisiteEdge(edge: InsertPrerequisiteEdge): Promise<PrerequisiteEdge>;
  updatePrerequisiteEdge(id: string, edge: Partial<InsertPrerequisiteEdge>): Promise<PrerequisiteEdge | undefined>;
  deletePrerequisiteEdge(id: string): Promise<boolean>;
  validatePrerequisites(studentId: string, courseId: string, authContext: AuthContext): Promise<{
    hasAllPrerequisites: boolean;
    missingPrerequisites: Course[];
    warningPrerequisites: Course[];
  }>;
  
  // Degree Requirements
  getDegreeRequirements(degreeLevel: string, major: string, authContext: AuthContext, concentration?: string): Promise<DegreeRequirement[]>;
  createDegreeRequirement(requirement: InsertDegreeRequirement, authContext: AuthContext): Promise<DegreeRequirement>;
  
  // Student Enrollments
  getStudentEnrollments(studentId: string, authContext: AuthContext): Promise<StudentEnrollment[]>;
  createStudentEnrollment(enrollment: InsertStudentEnrollment, authContext: AuthContext): Promise<StudentEnrollment>;
  updateStudentEnrollment(id: string, enrollment: Partial<InsertStudentEnrollment>, authContext: AuthContext): Promise<StudentEnrollment | undefined>;
  
  // Progress calculation
  calculateStudentProgress(studentId: string, authContext: AuthContext): Promise<StudentProgress | undefined>;
  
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
  getStudentAchievementsWithStatus(studentId: string, authContext: AuthContext): Promise<AchievementWithStatus[]>;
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
  
  // Worksheet Analysis System
  // Worksheet Uploads
  createWorksheetUpload(upload: InsertWorksheetUpload): Promise<WorksheetUpload>;
  getWorksheetUpload(id: string): Promise<WorksheetUpload | undefined>;
  getWorksheetUploads(studentId: string): Promise<WorksheetUpload[]>;
  updateWorksheetUpload(id: string, updates: Partial<InsertWorksheetUpload>): Promise<WorksheetUpload | undefined>;
  
  // Worksheet Analyses
  createWorksheetAnalysis(analysis: InsertWorksheetAnalysis): Promise<WorksheetAnalysis>;
  getWorksheetAnalysis(id: string): Promise<WorksheetAnalysis | undefined>;
  getWorksheetAnalysesByStudent(studentId: string): Promise<WorksheetAnalysis[]>;
  updateWorksheetAnalysis(id: string, updates: Partial<InsertWorksheetAnalysis>): Promise<WorksheetAnalysis | undefined>;
  processWorksheetAnalysis(upload: WorksheetUpload, parsedData: ParsedWorksheetData, request: WorksheetUploadRequest): Promise<WorksheetAnalysisResult>;
  
  // Requirement Overrides
  createRequirementOverride(override: InsertRequirementOverride): Promise<RequirementOverride>;
  getRequirementOverride(id: string): Promise<RequirementOverride | undefined>;
  getRequirementOverridesByStudent(studentId: string): Promise<RequirementOverride[]>;
  getRequirementOverridesByWorksheet(worksheetAnalysisId: string): Promise<RequirementOverride[]>;
  updateRequirementOverride(id: string, updates: Partial<InsertRequirementOverride>): Promise<RequirementOverride | undefined>;
  approveRequirementOverrides(overrideIds: string[], approvedBy: string): Promise<RequirementOverride[]>;
  
  // USACC FORM 104-R (PLANNED ACADEMIC PROGRAM WORKSHEET) - ROTC SYSTEM
  
  // Form 104-R Management
  getUsacc104RForm(id: string): Promise<Complete104RForm | undefined>;
  getUsacc104RFormByStudent(studentId: string): Promise<Complete104RForm[]>;
  getUsacc104RFormLatest(studentId: string): Promise<Complete104RForm | undefined>;
  createUsacc104RForm(formData: InsertUsacc104RForm): Promise<Usacc104RForm>;
  updateUsacc104RForm(id: string, updates: Partial<InsertUsacc104RForm>): Promise<Usacc104RForm | undefined>;
  deleteUsacc104RForm(id: string): Promise<boolean>;
  
  // Form 104-R Terms Management
  createUsacc104RTerm(termData: InsertUsacc104RTerm): Promise<Usacc104RTerm>;
  updateUsacc104RTerm(id: string, updates: Partial<InsertUsacc104RTerm>): Promise<Usacc104RTerm | undefined>;
  deleteUsacc104RTerm(id: string): Promise<boolean>;
  
  // Form 104-R Courses Management
  createUsacc104RCourse(courseData: InsertUsacc104RCourse): Promise<Usacc104RCourse>;
  updateUsacc104RCourse(id: string, updates: Partial<InsertUsacc104RCourse>): Promise<Usacc104RCourse | undefined>;
  deleteUsacc104RCourse(id: string): Promise<boolean>;
  
  // Form 104-R Signatures Management
  createUsacc104RSignature(signatureData: InsertUsacc104RSignature): Promise<Usacc104RSignature>;
  updateUsacc104RSignature(id: string, updates: Partial<InsertUsacc104RSignature>): Promise<Usacc104RSignature | undefined>;
  getUsacc104RSignature(formId: string): Promise<Usacc104RSignature | undefined>;

  // JST (Joint Service Transcript) System
  // JST Analysis Processing
  processJstUpload(request: JstUploadRequest, result: JstUploadResult): Promise<void>;
  
  // Military Credit Mappings
  getMilitaryCreditMapping(id: string): Promise<MilitaryCreditMapping | undefined>;
  getMilitaryCreditMappingByMilitary(branch: MilitaryBranch, militaryCourseCode: string): Promise<MilitaryCreditMapping | undefined>;
  getAllMilitaryCreditMappings(): Promise<MilitaryCreditMapping[]>;
  createMilitaryCreditMapping(mapping: InsertMilitaryCreditMapping): Promise<MilitaryCreditMapping>;
  updateMilitaryCreditMapping(id: string, updates: Partial<InsertMilitaryCreditMapping>): Promise<MilitaryCreditMapping | undefined>;
  
  // Student Military Records
  getStudentMilitaryRecord(id: string): Promise<StudentMilitaryRecord | undefined>;
  getStudentMilitaryRecordByStudent(studentId: string): Promise<StudentMilitaryRecord | undefined>;
  createStudentMilitaryRecord(record: InsertStudentMilitaryRecord): Promise<StudentMilitaryRecord>;
  updateStudentMilitaryRecord(id: string, updates: Partial<InsertStudentMilitaryRecord>): Promise<StudentMilitaryRecord | undefined>;
  
  // Student Military Credits
  getStudentMilitaryCredit(id: string): Promise<StudentMilitaryCredit | undefined>;
  getStudentMilitaryCredits(studentId: string): Promise<StudentMilitaryCredit[]>;
  getStudentMilitaryCreditsByRecord(militaryRecordId: string): Promise<StudentMilitaryCredit[]>;
  createStudentMilitaryCredit(credit: InsertStudentMilitaryCredit): Promise<StudentMilitaryCredit>;
  updateStudentMilitaryCredit(id: string, updates: Partial<InsertStudentMilitaryCredit>): Promise<StudentMilitaryCredit | undefined>;
  getMilitaryCreditsBySubject(studentId: string): Promise<Record<string, { credits: number; courses: number }>>;
  
  // JST Integration with Degree Audit
  calculateMilitaryCreditsProgress(studentId: string): Promise<{
    totalMilitaryCredits: number;
    aceRecommendedCredits: number;
    transferableCredits: number;
    appliedToRequirements: number;
    remainingToApply: number;
  }>;

  // FERPA COMPLIANCE - STUDENT RIGHTS SYSTEM
  
  // Student Record Access & Review (FERPA Section 99.12)
  getStudentEducationalRecords(studentId: string): Promise<{
    transcripts: StudentEnrollment[];
    degreeProgress: StudentProgress;
    achievements: StudentAchievement[];
    militaryCredits: StudentMilitaryCredit[];
    worksheetAnalyses: WorksheetAnalysis[];
    accessHistory: StudentRecordAccessHistory[];
  }>;
  logStudentRecordAccess(accessLog: InsertStudentRecordAccessHistory): Promise<StudentRecordAccessHistory>;
  exportStudentRecords(studentId: string, format: 'pdf' | 'json' | 'csv'): Promise<{ content: Buffer | string; filename: string }>;
  
  // Record Amendment Requests (FERPA Section 99.20)
  createAmendmentRequest(request: InsertStudentRecordAmendment): Promise<StudentRecordAmendment>;
  getAmendmentRequest(id: string): Promise<StudentRecordAmendment | undefined>;
  getAmendmentRequests(studentId: string): Promise<StudentRecordAmendment[]>;
  updateAmendmentRequest(id: string, updates: Partial<InsertStudentRecordAmendment>): Promise<StudentRecordAmendment | undefined>;
  processAmendmentDecision(requestId: string, decision: 'approve' | 'deny' | 'partial_approve', reviewedBy: string, reason?: string): Promise<StudentRecordAmendment>;
  
  // Privacy Consent Management (FERPA Section 99.30)
  getStudentConsents(studentId: string): Promise<StudentDataConsent[]>;
  updateStudentConsent(studentId: string, consentType: string, updates: Partial<InsertStudentDataConsent>): Promise<StudentDataConsent>;
  recordConsentDecision(consent: InsertStudentDataConsent): Promise<StudentDataConsent>;
  checkConsentStatus(studentId: string, consentType: string): Promise<StudentDataConsent | undefined>;
  
  // Data Retention & Lifecycle Management
  getDataRetentionPolicies(tenantId: string): Promise<DataRetentionPolicy[]>;
  createDataRetentionPolicy(policy: InsertDataRetentionPolicy): Promise<DataRetentionPolicy>;
  updateDataRetentionPolicy(id: string, updates: Partial<InsertDataRetentionPolicy>): Promise<DataRetentionPolicy | undefined>;
  executeDataRetention(policyId: string, recordIds: string[]): Promise<DataRetentionExecutionLog[]>;
  getRetentionExecutionLog(tenantId: string, dateRange?: { start: Date; end: Date }): Promise<DataRetentionExecutionLog[]>;
  
  // Student Rights Exercise Tracking
  logStudentRightsExercise(exerciseLog: InsertStudentRightsExerciseLog): Promise<StudentRightsExerciseLog>;
  getStudentRightsHistory(studentId: string): Promise<StudentRightsExerciseLog[]>;
  updateRightsExerciseResponse(logId: string, response: Partial<InsertStudentRightsExerciseLog>): Promise<StudentRightsExerciseLog>;
  
  // FERPA Audit & Security Logging
  createAuditLog(auditEntry: InsertStudentRecordAuditLog): Promise<StudentRecordAuditLog>;
  getAuditLogs(filters: { studentId?: string; userId?: string; dateRange?: { start: Date; end: Date }; recordType?: string }): Promise<StudentRecordAuditLog[]>;
  
  // Security & File Management
  createFileUploadAudit(auditEntry: InsertFileUploadAuditLog): Promise<FileUploadAuditLog>;
  getFileUploadAudits(studentId?: string): Promise<FileUploadAuditLog[]>;
  createSecurityIncident(incident: InsertSecurityIncidentLog): Promise<SecurityIncidentLog>;
  getSecurityIncidents(tenantId: string, filters?: { severity?: string; status?: string }): Promise<SecurityIncidentLog[]>;
  logSecurityIncident(incident: InsertSecurityIncidentLog): Promise<SecurityIncidentLog>;
  
  // AI Data Processing Compliance
  logAiDataProcessing(processingLog: InsertAiDataProcessingLog): Promise<AiDataProcessingLog>;
  getAiProcessingLogs(studentId: string): Promise<AiDataProcessingLog[]>;
  
  // Compliance Reporting
  generateComplianceReport(reportType: string, tenantId: string, parameters: any): Promise<ComplianceReport>;
  getComplianceReports(tenantId: string): Promise<ComplianceReport[]>;
  
  // Authentication & Authorization Support
  isTokenBlacklisted(tokenHash: string): Promise<boolean>;
  blacklistToken(tokenEntry: InsertTokenBlacklist): Promise<TokenBlacklist>;
  createUserSession(session: InsertUserSession): Promise<UserSession>;
  getUserSession(sessionId: string): Promise<UserSession | undefined>;
  updateUserSession(sessionId: string, updates: Partial<InsertUserSession>): Promise<UserSession | undefined>;
  getStudentById(studentId: string): Promise<Student | undefined>;
  getAssignedStudents(advisorId: string): Promise<Student[]>;

  // INSTITUTIONAL SETUP WIZARD SYSTEM
  
  // Institution Management
  getInstitution(id: string): Promise<Institution | undefined>;
  getInstitutionByDomain(domain: string): Promise<Institution | undefined>;
  getInstitutionByShortName(shortName: string): Promise<Institution | undefined>;
  createInstitution(institution: InstitutionSetupDetails): Promise<Institution>;
  updateInstitution(id: string, updates: Partial<Institution>): Promise<Institution | undefined>;
  updateInstitutionBranding(id: string, branding: InstitutionBranding): Promise<Institution | undefined>;
  
  // Setup Wizard Progress Tracking
  getSetupWizardProgress(institutionId: string): Promise<SetupWizardProgress | undefined>;
  createSetupWizardProgress(progress: InsertSetupWizardProgress): Promise<SetupWizardProgress>;
  updateSetupWizardProgress(institutionId: string, updates: Partial<SetupWizardProgress>): Promise<SetupWizardProgress | undefined>;
  updateSetupWizardStep(institutionId: string, step: string, stepData: any, completed?: boolean): Promise<SetupWizardProgress | undefined>;
  completeInstitutionalSetup(setupData: CompleteInstitutionalSetup): Promise<SetupWizardUpdateResponse>;
  
  // Setup Wizard Status & Validation
  getSetupWizardStatus(institutionId: string): Promise<SetupWizardStatusResponse>;
  validateSetupWizardStep(step: string, data: any): Promise<{ valid: boolean; errors?: string[] }>;
  canCompleteSetup(institutionId: string): Promise<{ canComplete: boolean; missingSteps?: string[]; errors?: string[] }>;
  
  // Institution Asset Management (for file uploads)
  saveInstitutionAsset(institutionId: string, assetType: string, filename: string, data: Buffer): Promise<string>; // Returns asset URL
  deleteInstitutionAsset(institutionId: string, assetUrl: string): Promise<boolean>;
  getInstitutionAssets(institutionId: string): Promise<{ [assetType: string]: string }>; // Returns asset URLs by type

  // PROGRAM TEMPLATE SYSTEM
  
  // Template Management
  getAllTemplates(): Promise<DegreeProgramTemplate[]>;
  getTemplate(templateId: string): Promise<DegreeProgramTemplate | undefined>;
  getTemplateByCode(code: string): Promise<DegreeProgramTemplate | undefined>;
  createTemplate(template: InsertDegreeProgramTemplate): Promise<DegreeProgramTemplate>;
  updateTemplate(templateId: string, updates: Partial<InsertDegreeProgramTemplate>): Promise<DegreeProgramTemplate | undefined>;
  deleteTemplate(templateId: string): Promise<boolean>;
  
  // Template Requirements Management
  getTemplateRequirements(templateId: string): Promise<TemplateRequirement[]>;
  createTemplateRequirement(requirement: InsertTemplateRequirement): Promise<TemplateRequirement>;
  updateTemplateRequirement(requirementId: string, updates: Partial<InsertTemplateRequirement>): Promise<TemplateRequirement | undefined>;
  deleteTemplateRequirement(requirementId: string): Promise<boolean>;
  
  // Template Courses Management
  getTemplateCourses(templateId: string): Promise<TemplateCourse[]>;
  createTemplateCourse(course: InsertTemplateCourse): Promise<TemplateCourse>;
  updateTemplateCourse(courseId: string, updates: Partial<InsertTemplateCourse>): Promise<TemplateCourse | undefined>;
  deleteTemplateCourse(courseId: string): Promise<boolean>;
  
  // Template Search and Browsing
  searchTemplates(filters: TemplateSearchFilters): Promise<TemplateSearchResult>;
  getTemplatePreview(templateId: string): Promise<TemplatePreview | undefined>;
  getTemplateWithDetails(templateId: string): Promise<TemplateWithDetails | undefined>;
  getPopularTemplates(limit?: number): Promise<TemplatePreview[]>;
  getTemplatesByCategory(category: string): Promise<TemplatePreview[]>;
  getTemplatesByDegreeLevel(degreeLevel: string): Promise<TemplatePreview[]>;
  
  // Template Application
  applyTemplate(request: ApplyTemplateRequest): Promise<TemplateApplicationResult>;
  previewTemplateApplication(templateId: string, institutionId: string): Promise<{ warnings: string[]; conflicts: string[] }>;
  
  // Template Customization
  customizeTemplate(request: CustomizeTemplateRequest): Promise<TemplateCustomizationResult>;
  getTemplateCustomizations(institutionId: string, templateId?: string): Promise<TemplateCustomization[]>;
  applyTemplateCustomization(customizationId: string): Promise<TemplateApplicationResult>;
  deleteTemplateCustomization(customizationId: string): Promise<boolean>;
  
  // Template Usage Tracking
  trackTemplateUsage(tracking: InsertTemplateUsageTracking): Promise<TemplateUsageTracking>;
  getTemplateUsage(templateId: string): Promise<TemplateUsageTracking[]>;
  getTemplateAnalytics(templateId: string): Promise<TemplateAnalytics>;
  getInstitutionTemplateUsage(institutionId: string): Promise<TemplateUsageTracking[]>;
  
  // Template Rating
  rateTemplate(request: RateTemplateRequest): Promise<void>;
  getTemplateRating(templateId: string): Promise<{ averageRating: number; totalRatings: number }>;
  
  // Template Management Utilities
  initializeDefaultTemplates(): Promise<void>;
  validateTemplateStructure(template: InsertDegreeProgramTemplate): Promise<{ valid: boolean; errors?: string[] }>;
  cloneTemplate(templateId: string, newCode: string, institutionId?: string): Promise<DegreeProgramTemplate>;
  exportTemplate(templateId: string): Promise<any>; // Returns JSON representation
  importTemplate(templateData: any): Promise<DegreeProgramTemplate>;
  
  // TRANSFER CREDIT EVALUATION SYSTEM
  
  // External Institution Management
  getAllExternalInstitutions(tenantId: string): Promise<ExternalInstitution[]>;
  getExternalInstitution(institutionId: string): Promise<ExternalInstitution | undefined>;
  getExternalInstitutionByName(tenantId: string, name: string): Promise<ExternalInstitution | undefined>;
  createExternalInstitution(institution: InsertExternalInstitution): Promise<ExternalInstitution>;
  updateExternalInstitution(institutionId: string, updates: Partial<InsertExternalInstitution>): Promise<ExternalInstitution | undefined>;
  deleteExternalInstitution(institutionId: string): Promise<boolean>;
  searchExternalInstitutions(tenantId: string, query: string): Promise<ExternalInstitution[]>;
  
  // Articulation Agreement Management
  getAllArticulationAgreements(tenantId: string): Promise<ArticulationAgreement[]>;
  getArticulationAgreement(agreementId: string): Promise<ArticulationAgreement | undefined>;
  getArticulationAgreementsByInstitution(externalInstitutionId: string): Promise<ArticulationAgreement[]>;
  createArticulationAgreement(agreement: InsertArticulationAgreement): Promise<ArticulationAgreement>;
  updateArticulationAgreement(agreementId: string, updates: Partial<InsertArticulationAgreement>): Promise<ArticulationAgreement | undefined>;
  deleteArticulationAgreement(agreementId: string): Promise<boolean>;
  
  // Course Equivalency Management
  getAllCourseEquivalencies(tenantId: string): Promise<CourseEquivalency[]>;
  getCourseEquivalency(equivalencyId: string): Promise<CourseEquivalency | undefined>;
  getCourseEquivalenciesByInstitution(externalInstitutionId: string): Promise<CourseEquivalency[]>;
  findEquivalency(tenantId: string, externalInstitutionId: string, externalCourseCode: string): Promise<CourseEquivalency | undefined>;
  createCourseEquivalency(equivalency: InsertCourseEquivalency): Promise<CourseEquivalency>;
  updateCourseEquivalency(equivalencyId: string, updates: Partial<InsertCourseEquivalency>): Promise<CourseEquivalency | undefined>;
  deleteCourseEquivalency(equivalencyId: string): Promise<boolean>;
  searchEquivalencies(request: EquivalencySearchRequest): Promise<EquivalencySearchResult>;
  
  // Transfer Credit Application Management
  getAllTransferCreditApplications(tenantId: string, filters?: TransferCreditSearchFilters): Promise<TransferCreditApplication[]>;
  getTransferCreditApplication(applicationId: string): Promise<TransferCreditApplication | undefined>;
  getTransferCreditApplicationWithDetails(applicationId: string): Promise<TransferCreditApplicationWithDetails | undefined>;
  getStudentTransferApplications(studentId: string): Promise<TransferCreditApplication[]>;
  createTransferCreditApplication(application: InsertTransferCreditApplication): Promise<TransferCreditApplication>;
  updateTransferCreditApplication(applicationId: string, updates: Partial<InsertTransferCreditApplication>): Promise<TransferCreditApplication | undefined>;
  deleteTransferCreditApplication(applicationId: string): Promise<boolean>;
  generateApplicationNumber(tenantId: string): Promise<string>;
  
  // Transfer Credit Evaluation Management
  getAllTransferCreditEvaluations(applicationId: string): Promise<TransferCreditEvaluation[]>;
  getTransferCreditEvaluation(evaluationId: string): Promise<TransferCreditEvaluation | undefined>;
  getTransferCreditEvaluationWithDetails(evaluationId: string): Promise<TransferCreditEvaluationWithDetails | undefined>;
  createTransferCreditEvaluation(evaluation: InsertTransferCreditEvaluation): Promise<TransferCreditEvaluation>;
  updateTransferCreditEvaluation(evaluationId: string, updates: Partial<InsertTransferCreditEvaluation>): Promise<TransferCreditEvaluation | undefined>;
  deleteTransferCreditEvaluation(evaluationId: string): Promise<boolean>;
  bulkCreateTransferCreditEvaluations(request: BulkTransferCreditRequest): Promise<BulkTransferCreditResult>;
  
  // Transfer Credit Appeal Management
  getAllTransferCreditAppeals(applicationId: string): Promise<TransferCreditAppeal[]>;
  getTransferCreditAppeal(appealId: string): Promise<TransferCreditAppeal | undefined>;
  createTransferCreditAppeal(appeal: InsertTransferCreditAppeal): Promise<TransferCreditAppeal>;
  updateTransferCreditAppeal(appealId: string, updates: Partial<InsertTransferCreditAppeal>): Promise<TransferCreditAppeal | undefined>;
  resolveTransferCreditAppeal(appealId: string, resolution: string, reasoning: string, newEvaluationId?: string): Promise<TransferCreditAppeal | undefined>;
  
  // Transfer Credit Statistics and Analytics
  getTransferCreditStatistics(tenantId: string, dateRange?: { start: string; end: string }): Promise<TransferCreditStatistics>;
  getEvaluatorWorkload(evaluationuatorId: string): Promise<{ pending: number; inProgress: number; completed: number }>;
  getInstitutionTransferHistory(externalInstitutionId: string): Promise<{ applications: number; approvalRate: number; avgProcessingTime: number }>;
  
  // Transfer Credit Audit and Compliance
  logTransferCreditAction(action: string, entityType: string, entityId: string, performedBy: string, details?: any): Promise<void>;
  getTransferCreditAuditTrail(entityId: string, entityType?: string): Promise<TransferCreditAuditTrail[]>;
  
  // ADVISOR DASHBOARD SYSTEM
  
  // Advisor Dashboard Summary and Overview
  getAdvisorDashboardSummary(advisorId: string): Promise<AdvisorDashboardSummary>;
  getAdvisorStudentList(advisorId: string, filters?: { riskLevel?: string; searchQuery?: string; sortBy?: string; sortOrder?: string }): Promise<AdvisorStudentList>;
  
  // Alert Management
  getAdvisorAlerts(advisorId: string, filters?: { severity?: string; status?: string; alertType?: string }): Promise<AdvisorAlert[]>;
  createAdvisorAlert(alert: InsertAdvisorAlert): Promise<AdvisorAlert>;
  updateAdvisorAlert(alertId: string, updates: Partial<InsertAdvisorAlert>): Promise<AdvisorAlert | undefined>;
  acknowledgeAlert(alertId: string, advisorId: string): Promise<AdvisorAlert | undefined>;
  resolveAlert(alertId: string, advisorId: string, resolutionNotes?: string): Promise<AdvisorAlert | undefined>;
  dismissAlert(alertId: string, advisorId: string): Promise<AdvisorAlert | undefined>;
  
  // Student Progress Monitoring
  getStudentProgressHistory(studentId: string, limit?: number): Promise<StudentProgressSnapshot[]>;
  createStudentProgressSnapshot(snapshot: InsertStudentProgressSnapshot): Promise<StudentProgressSnapshot>;
  getStudentRiskAssessment(studentId: string): Promise<{ riskLevel: string; factors: string[]; recommendations: string[] }>;
  generateProgressSnapshot(studentId: string, academicTerm: string): Promise<StudentProgressSnapshot>;
  
  // Advisor-Student Interaction Tracking
  getAdvisorStudentInteractions(advisorId: string, studentId?: string, limit?: number): Promise<AdvisorStudentInteraction[]>;
  createAdvisorStudentInteraction(interaction: InsertAdvisorStudentInteraction): Promise<AdvisorStudentInteraction>;
  updateAdvisorStudentInteraction(interactionId: string, updates: Partial<InsertAdvisorStudentInteraction>): Promise<AdvisorStudentInteraction | undefined>;
  getRecentInteractionsByStudent(studentId: string, limit?: number): Promise<AdvisorStudentInteraction[]>;
  getUpcomingMeetings(advisorId: string): Promise<AdvisorStudentInteraction[]>;
  getOverdueMeetings(advisorId: string): Promise<AdvisorStudentInteraction[]>;
  
  // Student Monitoring and Analytics
  getStudentsAtRisk(advisorId: string): Promise<StudentSummaryForAdvisor[]>;
  getStudentEngagementMetrics(advisorId: string, dateRange?: { start: Date; end: Date }): Promise<{ engaged: number; neutral: number; resistant: number; distressed: number }>;
  getAdvisorCaseload(advisorId: string): Promise<{ totalStudents: number; byRiskLevel: Record<string, number>; byMajor: Record<string, number> }>;
  generateStudentProgressTrend(studentId: string): Promise<{ trend: string; confidence: number; details: any }>;

  // =============================================================================
  // COMPREHENSIVE ACADEMIC PLANNING METHODS
  // =============================================================================

  // Schedule Optimization Methods
  getStudentSchedule(id: string): Promise<StudentSchedule | undefined>;
  getStudentSchedulesByStudent(studentId: string): Promise<StudentSchedule[]>;
  getStudentSchedulesByTerm(studentId: string, academicTerm: string): Promise<StudentSchedule[]>;
  createStudentSchedule(schedule: InsertStudentSchedule): Promise<StudentSchedule>;
  updateStudentSchedule(id: string, schedule: Partial<InsertStudentSchedule>): Promise<StudentSchedule | undefined>;
  deleteStudentSchedule(id: string): Promise<boolean>;

  // Schedule Time Slots
  getScheduleTimeSlot(id: string): Promise<ScheduleTimeSlot | undefined>;
  getScheduleTimeSlotsBySchedule(scheduleId: string): Promise<ScheduleTimeSlot[]>;
  createScheduleTimeSlot(timeSlot: InsertScheduleTimeSlot): Promise<ScheduleTimeSlot>;
  updateScheduleTimeSlot(id: string, timeSlot: Partial<InsertScheduleTimeSlot>): Promise<ScheduleTimeSlot | undefined>;
  deleteScheduleTimeSlot(id: string): Promise<boolean>;
  detectScheduleConflicts(scheduleId: string): Promise<ScheduleConflict[]>;

  // Schedule Conflicts
  getScheduleConflict(id: string): Promise<ScheduleConflict | undefined>;
  getScheduleConflictsBySchedule(scheduleId: string): Promise<ScheduleConflict[]>;
  createScheduleConflict(conflict: InsertScheduleConflict): Promise<ScheduleConflict>;
  updateScheduleConflict(id: string, conflict: Partial<InsertScheduleConflict>): Promise<ScheduleConflict | undefined>;
  resolveScheduleConflict(id: string, resolutionMethod: string, notes?: string): Promise<ScheduleConflict | undefined>;

  // Schedule Optimization
  optimizeSchedule(request: ScheduleOptimizationRequest): Promise<ScheduleOptimizationResult>;
  validateScheduleFeasibility(scheduleId: string): Promise<{ isValid: boolean; issues: string[]; score: number }>;
  calculateScheduleMetrics(scheduleId: string): Promise<{ workloadScore: number; balanceScore: number; feasibilityScore: number }>;

  // GPA Calculation Methods
  getGpaCalculation(id: string): Promise<GpaCalculation | undefined>;
  getGpaCalculationsByStudent(studentId: string): Promise<GpaCalculation[]>;
  getGpaCalculationsByType(studentId: string, calculationType: string): Promise<GpaCalculation[]>;
  createGpaCalculation(calculation: InsertGpaCalculation): Promise<GpaCalculation>;
  updateGpaCalculation(id: string, calculation: Partial<InsertGpaCalculation>): Promise<GpaCalculation | undefined>;
  deleteGpaCalculation(id: string): Promise<boolean>;

  // GPA Scenarios
  getGpaScenario(id: string): Promise<GpaScenario | undefined>;
  getGpaScenariosByStudent(studentId: string): Promise<GpaScenario[]>;
  createGpaScenario(scenario: InsertGpaScenario): Promise<GpaScenario>;
  updateGpaScenario(id: string, scenario: Partial<InsertGpaScenario>): Promise<GpaScenario | undefined>;
  deleteGpaScenario(id: string): Promise<boolean>;

  // GPA Calculation Services
  calculateCurrentGpa(request: GpaCalculationRequest): Promise<GpaCalculationResult>;
  calculateProjectedGpa(request: GpaCalculationRequest): Promise<GpaCalculationResult>;
  analyzeWhatIfScenario(request: WhatIfScenarioRequest): Promise<WhatIfScenarioResult>;
  getGpaTrends(studentId: string, dateRange?: { start: Date; end: Date }): Promise<{ trends: Array<{ term: string; gpa: number; credits: number }>; analysis: string }>;

  // Workload Prediction Methods
  getCourseDifficultyProfile(id: string): Promise<CourseDifficultyProfile | undefined>;
  getCourseDifficultyProfileByCourse(courseId: string, instructorId?: string): Promise<CourseDifficultyProfile | undefined>;
  getCourseDifficultyProfiles(): Promise<CourseDifficultyProfile[]>;
  createCourseDifficultyProfile(profile: InsertCourseDifficultyProfile): Promise<CourseDifficultyProfile>;
  updateCourseDifficultyProfile(id: string, profile: Partial<InsertCourseDifficultyProfile>): Promise<CourseDifficultyProfile | undefined>;

  // Student Workload Predictions
  getStudentWorkloadPrediction(id: string): Promise<StudentWorkloadPrediction | undefined>;
  getStudentWorkloadPredictionsByStudent(studentId: string): Promise<StudentWorkloadPrediction[]>;
  getStudentWorkloadPredictionsByTerm(studentId: string, academicTerm: string): Promise<StudentWorkloadPrediction[]>;
  createStudentWorkloadPrediction(prediction: InsertStudentWorkloadPrediction): Promise<StudentWorkloadPrediction>;
  updateStudentWorkloadPrediction(id: string, prediction: Partial<InsertStudentWorkloadPrediction>): Promise<StudentWorkloadPrediction | undefined>;

  // Academic Planning Preferences
  getAcademicPlanningPreferences(studentId: string): Promise<AcademicPlanningPreferences | undefined>;
  createAcademicPlanningPreferences(preferences: InsertAcademicPlanningPreferences): Promise<AcademicPlanningPreferences>;
  updateAcademicPlanningPreferences(studentId: string, preferences: Partial<InsertAcademicPlanningPreferences>): Promise<AcademicPlanningPreferences | undefined>;

  // Workload Prediction Services
  predictCourseWorkload(request: WorkloadPredictionRequest): Promise<WorkloadPredictionResult>;
  analyzeCourseLoadBalance(courseIds: string[], studentId: string): Promise<{ isBalanced: boolean; recommendations: string[]; riskFactors: string[] }>;
  getPersonalizedDifficultyScore(courseId: string, studentId: string): Promise<{ score: number; confidence: number; factors: string[] }>;

  // Comprehensive Planning Dashboard
  getPlanningDashboardSummary(studentId: string): Promise<PlanningDashboardSummary>;
  getStudentPlanningInsights(studentId: string): Promise<{ scheduleHealth: string; gpaProjection: string; workloadWarnings: string[] }>;

  // =============================================================================
  // SPECIALIZED INTEGRATIONS: ROTC PROGRAM SUPPORT
  // =============================================================================
  
  // ROTC Programs Management
  getAllRotcPrograms(tenantId: string): Promise<RotcProgram[]>;
  getRotcProgram(programId: string): Promise<RotcProgram | undefined>;
  getRotcProgramByBranch(tenantId: string, branch: string): Promise<RotcProgram | undefined>;
  createRotcProgram(program: InsertRotcProgram): Promise<RotcProgram>;
  updateRotcProgram(programId: string, updates: Partial<InsertRotcProgram>): Promise<RotcProgram | undefined>;
  deleteRotcProgram(programId: string): Promise<boolean>;
  
  // ROTC Cadet Management
  getAllRotcCadets(tenantId: string): Promise<RotcCadet[]>;
  getRotcCadet(cadetId: string): Promise<RotcCadet | undefined>;
  getRotcCadetByStudent(studentId: string): Promise<RotcCadet | undefined>;
  getCadetsByProgram(rotcProgramId: string): Promise<RotcCadet[]>;
  getCadetsByRank(tenantId: string, cadetRank: string): Promise<RotcCadet[]>;
  createRotcCadet(cadet: InsertRotcCadet): Promise<RotcCadet>;
  updateRotcCadet(cadetId: string, updates: Partial<InsertRotcCadet>): Promise<RotcCadet | undefined>;
  deleteRotcCadet(cadetId: string): Promise<boolean>;
  enrollCadetInProgram(studentId: string, rotcProgramId: string, contractStatus: string): Promise<RotcCadet>;
  updateCadetStatus(cadetId: string, status: string, reason?: string): Promise<RotcCadet | undefined>;
  
  // ROTC Course Requirements
  getAllRotcCourseRequirements(rotcProgramId: string): Promise<RotcCourseRequirement[]>;
  getRotcCourseRequirement(requirementId: string): Promise<RotcCourseRequirement | undefined>;
  getRotcCoursesByLevel(rotcProgramId: string, academicLevel: string): Promise<RotcCourseRequirement[]>;
  createRotcCourseRequirement(requirement: InsertRotcCourseRequirement): Promise<RotcCourseRequirement>;
  updateRotcCourseRequirement(requirementId: string, updates: Partial<InsertRotcCourseRequirement>): Promise<RotcCourseRequirement | undefined>;
  deleteRotcCourseRequirement(requirementId: string): Promise<boolean>;
  getRotcCommissioningRequirements(cadetId: string): Promise<RotcCourseRequirement[]>;
  
  // ROTC Training Events
  getAllRotcTrainingEvents(rotcProgramId: string): Promise<RotcTrainingEvent[]>;
  getRotcTrainingEvent(eventId: string): Promise<RotcTrainingEvent | undefined>;
  getUpcomingRotcEvents(rotcProgramId: string, days?: number): Promise<RotcTrainingEvent[]>;
  getRotcEventsByType(rotcProgramId: string, eventType: string): Promise<RotcTrainingEvent[]>;
  createRotcTrainingEvent(event: InsertRotcTrainingEvent): Promise<RotcTrainingEvent>;
  updateRotcTrainingEvent(eventId: string, updates: Partial<InsertRotcTrainingEvent>): Promise<RotcTrainingEvent | undefined>;
  deleteRotcTrainingEvent(eventId: string): Promise<boolean>;
  registerCadetForEvent(cadetId: string, eventId: string): Promise<boolean>;
  getEventRegistrations(eventId: string): Promise<RotcCadet[]>;
  
  // ROTC Fitness Tracking
  getAllRotcFitnessRecords(cadetId: string): Promise<RotcFitnessRecord[]>;
  getRotcFitnessRecord(recordId: string): Promise<RotcFitnessRecord | undefined>;
  getLatestFitnessRecord(cadetId: string): Promise<RotcFitnessRecord | undefined>;
  getFitnessRecordsByTest(cadetId: string, testType: string): Promise<RotcFitnessRecord[]>;
  createRotcFitnessRecord(record: InsertRotcFitnessRecord): Promise<RotcFitnessRecord>;
  updateRotcFitnessRecord(recordId: string, updates: Partial<InsertRotcFitnessRecord>): Promise<RotcFitnessRecord | undefined>;
  deleteRotcFitnessRecord(recordId: string): Promise<boolean>;
  analyzeFitnessProgress(cadetId: string): Promise<{ trend: 'improving' | 'declining' | 'stable'; improvement: number; nextTestDue: string }>;
  
  // ROTC Dashboard and Analytics
  getRotcDashboardSummary(cadetId: string): Promise<RotcDashboardSummary>;
  getRotcCommissioningTimeline(request: RotcCommissioningTimelineRequest): Promise<RotcCommissioningTimelineResult>;
  getRotcProgramStatistics(rotcProgramId: string): Promise<{
    totalCadets: number;
    contractedCadets: number;
    scholarshipCadets: number;
    averageGpa: number;
    commissioningRate: number;
    branchPreferences: Record<string, number>;
  }>;
  
  // =============================================================================
  // SPECIALIZED INTEGRATIONS: CAREER PATHWAY ALIGNMENT
  // =============================================================================
  
  // Career Pathways Management
  getAllCareerPathways(tenantId: string): Promise<CareerPathway[]>;
  getCareerPathway(pathwayId: string): Promise<CareerPathway | undefined>;
  getCareerPathwaysByIndustry(tenantId: string, industryCategory: string): Promise<CareerPathway[]>;
  getCareerPathwaysByMajor(tenantId: string, major: string): Promise<CareerPathway[]>;
  createCareerPathway(pathway: InsertCareerPathway): Promise<CareerPathway>;
  updateCareerPathway(pathwayId: string, updates: Partial<InsertCareerPathway>): Promise<CareerPathway | undefined>;
  deleteCareerPathway(pathwayId: string): Promise<boolean>;
  searchCareerPathways(tenantId: string, query: string): Promise<CareerPathway[]>;
  
  // Professional Certifications
  getAllProfessionalCertifications(tenantId: string): Promise<ProfessionalCertification[]>;
  getProfessionalCertification(certificationId: string): Promise<ProfessionalCertification | undefined>;
  getCertificationsByIndustry(tenantId: string, industry: string): Promise<ProfessionalCertification[]>;
  getCertificationsByDemand(tenantId: string, minDemandScore: number): Promise<ProfessionalCertification[]>;
  createProfessionalCertification(certification: InsertProfessionalCertification): Promise<ProfessionalCertification>;
  updateProfessionalCertification(certificationId: string, updates: Partial<InsertProfessionalCertification>): Promise<ProfessionalCertification | undefined>;
  deleteProfessionalCertification(certificationId: string): Promise<boolean>;
  
  // Student Career Planning
  getStudentCareerPlanning(studentId: string): Promise<StudentCareerPlanning | undefined>;
  createStudentCareerPlanning(planning: InsertStudentCareerPlanning): Promise<StudentCareerPlanning>;
  updateStudentCareerPlanning(studentId: string, updates: Partial<InsertStudentCareerPlanning>): Promise<StudentCareerPlanning | undefined>;
  deleteStudentCareerPlanning(studentId: string): Promise<boolean>;
  getStudentsByCareerPathway(pathwayId: string): Promise<StudentCareerPlanning[]>;
  updateStudentSkills(studentId: string, currentSkills: string[], targetSkills: string[]): Promise<StudentCareerPlanning | undefined>;
  
  // Industry Partnerships
  getAllIndustryPartnerships(tenantId: string): Promise<IndustryPartnership[]>;
  getIndustryPartnership(partnershipId: string): Promise<IndustryPartnership | undefined>;
  getPartnershipsByType(tenantId: string, partnershipType: string): Promise<IndustryPartnership[]>;
  getPartnershipsByMajor(tenantId: string, major: string): Promise<IndustryPartnership[]>;
  createIndustryPartnership(partnership: InsertIndustryPartnership): Promise<IndustryPartnership>;
  updateIndustryPartnership(partnershipId: string, updates: Partial<InsertIndustryPartnership>): Promise<IndustryPartnership | undefined>;
  deleteIndustryPartnership(partnershipId: string): Promise<boolean>;
  getAvailableOpportunities(studentId: string): Promise<IndustryPartnership[]>;
  
  // Alumni Career Tracking
  getAllAlumniCareerTracking(tenantId: string): Promise<AlumniCareerTracking[]>;
  getAlumniCareerTracking(trackingId: string): Promise<AlumniCareerTracking | undefined>;
  getAlumniByMajor(tenantId: string, major: string): Promise<AlumniCareerTracking[]>;
  getAlumniByGraduationYear(tenantId: string, year: number): Promise<AlumniCareerTracking[]>;
  createAlumniCareerTracking(tracking: InsertAlumniCareerTracking): Promise<AlumniCareerTracking>;
  updateAlumniCareerTracking(trackingId: string, updates: Partial<InsertAlumniCareerTracking>): Promise<AlumniCareerTracking | undefined>;
  deleteAlumniCareerTracking(trackingId: string): Promise<boolean>;
  getCareerOutcomeStatistics(tenantId: string, major?: string): Promise<{
    avgTimeToFirstJob: number;
    avgStartingSalary: number;
    topIndustries: Array<{ industry: string; count: number }>;
    employmentRate: number;
  }>;
  
  // Career Pathway Analytics
  getCareerPathwayAnalysis(request: CareerPathwayAnalysisRequest): Promise<CareerPathwayAnalysisResult>;
  getSkillsGapAnalysis(request: SkillsGapAnalysisRequest): Promise<SkillsGapAnalysisResult>;
  updateCareerMarketData(pathwayId: string, marketData: any): Promise<CareerPathway | undefined>;
  getCertificationRecommendations(studentId: string): Promise<Array<ProfessionalCertification & { priorityScore: number }>>;
  getAlumniSimilarOutcomes(studentId: string): Promise<AlumniCareerTracking[]>;
  
  // =============================================================================
  // SPECIALIZED INTEGRATIONS: ENHANCED TRANSFER CREDIT SYSTEM
  // =============================================================================
  
  // Enhanced Transfer Credit Analysis
  getTransferCreditAnalysis(request: TransferCreditAnalysisRequest): Promise<TransferCreditAnalysisResult>;
  getComprehensiveTransferPortfolio(request: ComprehensiveTransferPortfolioRequest): Promise<ComprehensiveTransferPortfolioResult>;
  analyzeTransferCreditImpact(studentId: string, transferCredits: any[]): Promise<{
    graduationImpact: { semestersSaved: number; costSavings: number };
    requirementsFulfilled: Array<{ category: string; creditsFulfilled: number }>;
    recommendations: Array<{ type: string; description: string; priority: string }>;
  }>;
  
  // Batch Transfer Credit Processing
  processBulkTransferCredits(tenantId: string, transfers: Array<{
    studentId: string;
    externalInstitution: string;
    courseData: Array<{ code: string; title: string; credits: number; grade: string }>;
  }>): Promise<Array<{ studentId: string; processed: number; errors: string[] }>>;
  
  // Transfer Credit Verification and Authentication
  verifyTransferCredits(applicationId: string, verificationMethod: 'clearinghouse' | 'manual' | 'transcript'): Promise<{
    verified: boolean;
    confidence: number;
    issues: string[];
    verificationDate: string;
  }>;
  authenticateTranscript(transcriptData: Buffer, institutionId: string): Promise<{
    authentic: boolean;
    confidence: number;
    securityFeatures: string[];
    warnings: string[];
  }>;
  
  // Transfer Credit Articulation Agreements
  getArticulationMatrix(sourceInstitutionId: string, targetInstitutionId: string): Promise<Array<{
    sourceCode: string;
    targetCode: string;
    equivalencyType: string;
    lastUpdated: string;
    notes: string;
  }>>;
  updateArticulationAgreement(agreementId: string, courseMapping: Array<{
    externalCourseCode: string;
    internalCourseCode: string;
    equivalencyType: string;
  }>): Promise<boolean>;
  
  // External API Integration Support
  clearinghouseVerification(request: ClearinghouseVerificationRequest): Promise<{
    verified: boolean;
    transcriptData: any;
    verificationId: string;
    status: string;
  }>;
  militaryDatabaseLookup(request: MilitaryDatabaseLookup): Promise<{
    found: boolean;
    serviceRecord: any;
    educationHistory: any;
    verificationStatus: string;
  }>;
  jobMarketAnalysis(request: JobMarketAnalysisRequest): Promise<{
    marketTrends: any;
    salaryData: any;
    skillDemand: any;
    industryOutlook: any;
  }>;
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
  private worksheetUploads: Map<string, WorksheetUpload>;
  private worksheetAnalyses: Map<string, WorksheetAnalysis>;
  private requirementOverrides: Map<string, RequirementOverride>;
  private militaryCreditMappings: Map<string, MilitaryCreditMapping>;
  private studentMilitaryRecords: Map<string, StudentMilitaryRecord>;
  private studentMilitaryCredits: Map<string, StudentMilitaryCredit>;
  
  // USACC Form 104-R Storage Maps
  private usacc104RForms: Map<string, Usacc104RForm>;
  private usacc104RTerms: Map<string, Usacc104RTerm>;
  private usacc104RCourses: Map<string, Usacc104RCourse>;
  private usacc104RSignatures: Map<string, Usacc104RSignature>;
  
  // FERPA Compliance Storage Maps
  private studentRecordAmendments: Map<string, StudentRecordAmendment>;
  private studentRecordAccessHistory: Map<string, StudentRecordAccessHistory>;
  private dataRetentionPolicies: Map<string, DataRetentionPolicy>;
  private dataRetentionExecutionLogs: Map<string, DataRetentionExecutionLog>;
  private studentRightsExerciseLogs: Map<string, StudentRightsExerciseLog>;
  private studentDataConsents: Map<string, StudentDataConsent>;
  private studentRecordAuditLogs: Map<string, StudentRecordAuditLog>;
  private fileUploadAuditLogs: Map<string, FileUploadAuditLog>;
  private securityIncidentLogs: Map<string, SecurityIncidentLog>;
  private aiDataProcessingLogs: Map<string, AiDataProcessingLog>;
  private complianceReports: Map<string, ComplianceReport>;
  private userSessions: Map<string, UserSession>;
  private tokenBlacklist: Map<string, TokenBlacklist>;

  // Institutional Setup Storage Maps  
  private institutions: Map<string, Institution>;
  private setupWizardProgress: Map<string, SetupWizardProgress>;
  private institutionAssets: Map<string, Map<string, string>>; // institutionId -> assetType -> URL

  // Program Template System Storage Maps
  private degreeProgramTemplates: Map<string, DegreeProgramTemplate>;
  private templateRequirements: Map<string, TemplateRequirement>;
  private templateCourses: Map<string, TemplateCourse>;
  private templateUsageTracking: Map<string, TemplateUsageTracking>;
  private templateCustomizations: Map<string, TemplateCustomization>;

  // Transfer Credit Evaluation System Storage Maps - placeholders
  // TODO: Define these types when transfer credit system is implemented
  private externalInstitutions: Map<string, any>;
  private articulationAgreements: Map<string, any>;
  private courseEquivalencies: Map<string, any>;
  private transferCreditApplications: Map<string, any>;
  private transferCreditEvaluations: Map<string, any>;
  private transferCreditAppeals: Map<string, any>;
  private transferCreditAuditTrail: Map<string, any>;

  // Advisor Dashboard System Storage Maps
  private advisorAlerts: Map<string, AdvisorAlert>;
  private studentProgressSnapshots: Map<string, StudentProgressSnapshot>;
  private advisorStudentInteractions: Map<string, AdvisorStudentInteraction>;

  // Enhanced Course Catalog Storage Maps - NEW ENTITIES
  private instructors: Map<string, Instructor>;
  private courseSections: Map<string, CourseSection>;
  private courseStatistics: Map<string, CourseStatistics>;
  private courseReviews: Map<string, CourseReview>;
  private prerequisiteEdges: Map<string, PrerequisiteEdge>;
  
  // Collaborative Learning Storage Maps
  private instructorRatings: Map<string, InstructorRating>;
  private studyGroups: Map<string, StudyGroup>;
  private studyGroupMembers: Map<string, StudyGroupMember>;
  private studySessions: Map<string, StudySession>;
  private studySessionAttendance: Map<string, StudySessionAttendance>;
  private reviewInteractions: Map<string, ReviewInteraction>;

  // ROTC Program Storage Maps
  private rotcPrograms: Map<string, RotcProgram>;
  private rotcCadets: Map<string, RotcCadet>;
  private rotcCourseRequirements: Map<string, RotcCourseRequirement>;
  private rotcTrainingEvents: Map<string, RotcTrainingEvent>;
  private rotcFitnessRecords: Map<string, RotcFitnessRecord>;

  // Career Pathway Storage Maps
  private careerPathways: Map<string, CareerPathway>;
  private professionalCertifications: Map<string, ProfessionalCertification>;
  private studentCareerPlanning: Map<string, StudentCareerPlanning>;
  private industryPartnerships: Map<string, IndustryPartnership>;
  private alumniCareerTracking: Map<string, AlumniCareerTracking>;

  constructor() {
    this.students = new Map();
    this.courses = new Map();
    this.degreeRequirements = new Map();
    this.studentEnrollments = new Map();
    this.achievements = new Map();
    this.studentGamification = new Map();
    this.studentAchievements = new Map();
    this.courseOfferings = new Map();
    this.worksheetUploads = new Map();
    this.worksheetAnalyses = new Map();
    this.requirementOverrides = new Map();
    this.militaryCreditMappings = new Map();
    this.studentMilitaryRecords = new Map();
    this.studentMilitaryCredits = new Map();
    
    // Initialize USACC Form 104-R Maps
    this.usacc104RForms = new Map();
    this.usacc104RTerms = new Map();
    this.usacc104RCourses = new Map();
    this.usacc104RSignatures = new Map();
    
    // Initialize FERPA Compliance Maps
    this.studentRecordAmendments = new Map();
    this.studentRecordAccessHistory = new Map();
    this.dataRetentionPolicies = new Map();
    this.dataRetentionExecutionLogs = new Map();
    this.studentRightsExerciseLogs = new Map();
    this.studentDataConsents = new Map();
    this.studentRecordAuditLogs = new Map();
    this.fileUploadAuditLogs = new Map();
    this.securityIncidentLogs = new Map();
    this.aiDataProcessingLogs = new Map();
    this.complianceReports = new Map();
    this.userSessions = new Map();
    this.tokenBlacklist = new Map();
    
    // Initialize Institutional Setup Maps
    this.institutions = new Map();
    this.setupWizardProgress = new Map();
    this.institutionAssets = new Map();
    
    // Initialize Program Template System Maps
    this.degreeProgramTemplates = new Map();
    this.templateRequirements = new Map();
    this.templateCourses = new Map();
    this.templateUsageTracking = new Map();
    this.templateCustomizations = new Map();
    
    // Initialize Transfer Credit Evaluation System Maps
    this.externalInstitutions = new Map();
    this.articulationAgreements = new Map();
    this.courseEquivalencies = new Map();
    this.transferCreditApplications = new Map();
    this.transferCreditEvaluations = new Map();
    this.transferCreditAppeals = new Map();
    this.transferCreditAuditTrail = new Map();
    
    // Initialize Advisor Dashboard System Maps
    this.advisorAlerts = new Map();
    this.studentProgressSnapshots = new Map();
    this.advisorStudentInteractions = new Map();
    
    // Initialize Enhanced Course Catalog System Maps
    this.instructors = new Map();
    this.courseSections = new Map();
    this.courseStatistics = new Map();
    this.courseReviews = new Map();
    this.prerequisiteEdges = new Map();
    
    // Initialize Collaborative Learning System Maps
    this.instructorRatings = new Map();
    this.studyGroups = new Map();
    this.studyGroupMembers = new Map();
    this.studySessions = new Map();
    this.studySessionAttendance = new Map();
    this.reviewInteractions = new Map();

    // Initialize ROTC Program System Maps
    this.rotcPrograms = new Map();
    this.rotcCadets = new Map();
    this.rotcCourseRequirements = new Map();
    this.rotcTrainingEvents = new Map();
    this.rotcFitnessRecords = new Map();

    // Initialize Career Pathway System Maps
    this.careerPathways = new Map();
    this.professionalCertifications = new Map();
    this.studentCareerPlanning = new Map();
    this.industryPartnerships = new Map();
    this.alumniCareerTracking = new Map();
    
    // Initialize with mock data for business degree requirements
    console.log('=== STORAGE INITIALIZATION START ===');
    this.initializeMockData();
    console.log('=== STORAGE INITIALIZATION END ===');
    // Initialize achievements catalog
    this.initializeAchievements();
    // Initialize default degree program templates
    this.initializeDefaultTemplates();
  }

  // Authentication and User Management Methods
  async isTokenBlacklisted(tokenHash: string): Promise<boolean> {
    return this.tokenBlacklist.has(tokenHash);
  }

  async getUserById(userId: string, authContext?: AuthContext): Promise<User | undefined> {
    // For now, return a mock user structure since users table is not fully implemented
    const student = await this.getStudent(userId, authContext || { 
      userId: 'dev-user-001', 
      tenantId: 'mock-university-tenant', 
      role: 'student', 
      permissions: [] 
    });
    if (student) {
      return {
        id: userId,
        tenantId: student.tenantId,
        email: student.email,
        passwordHash: null,
        externalId: null,
        authProvider: "local",
        firstName: student.firstName,
        lastName: student.lastName,
        displayName: `${student.firstName} ${student.lastName}`,
        avatar: null,
        role: "student",
        permissions: [],
        departmentAffiliation: null,
        isActive: true,
        emailVerified: true,
        lastLoginAt: null,
        studentId: student.studentId,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;
    }
    return undefined;
  }

  async getStudentById(studentId: string): Promise<Student | undefined> {
    return this.students.get(studentId);
  }

  async getAssignedStudents(advisorId: string): Promise<Student[]> {
    return Array.from(this.students.values()).filter(
      (student) => student.assignedAdvisorId === advisorId
    );
  }

  async findUserByEmailAndTenant(email: string, tenantId: string): Promise<User | undefined> {
    const student = Array.from(this.students.values()).find(
      (s) => s.email === email && s.tenantId === tenantId
    );
    if (student) {
      return await this.getUserById(student.id);
    }
    return undefined;
  }

  async createUserSession(session: InsertUserSession): Promise<UserSession> {
    const id = randomUUID();
    const userSession: UserSession = {
      ...session,
      id,
      isActive: session.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: session.tenantId,
      userId: session.userId,
      lastActivity: session.lastActivity || null,
      ipAddress: session.ipAddress || null,
      deviceInfo: session.userAgent || null,
      sessionToken: session.sessionToken,
      expiresAt: session.expiresAt,
      refreshToken: session.refreshToken || null,
      refreshExpiresAt: session.refreshExpiresAt || null
    };
    this.userSessions.set(id, userSession);
    return userSession;
  }

  async updateUserLastLogin(userId: string): Promise<void> {
    // Mock implementation - in real scenario this would update the users table
    const student = this.students.get(userId);
    if (student) {
      student.updatedAt = new Date();
    }
  }

  async blacklistToken(tokenEntry: InsertTokenBlacklist): Promise<TokenBlacklist> {
    const id = randomUUID();
    const blacklistedToken: TokenBlacklist = {
      ...tokenEntry,
      id,
      userId: tokenEntry.userId || null,
      reason: tokenEntry.reason || "Manual blacklist",
      jti: tokenEntry.jti || null,
      createdAt: new Date(),
      tenantId: tokenEntry.tenantId,
      tokenHash: tokenEntry.tokenHash,
      originalExpiry: tokenEntry.originalExpiry
    };
    this.tokenBlacklist.set(tokenEntry.tokenHash, blacklistedToken);
    return blacklistedToken;
  }

  async blacklistAllUserTokens(userId: string, reason: string): Promise<void> {
    // In a real implementation, this would find all tokens for the user and blacklist them
    // For now, this is a placeholder
    const timestamp = new Date().toISOString();
    console.log(`Blacklisting all tokens for user ${userId}: ${reason} at ${timestamp}`);
  }

  async deactivateAllUserSessions(userId: string): Promise<void> {
    const userSessions = Array.from(this.userSessions.values())
      .filter(session => session.userId === userId);
    
    for (const session of userSessions) {
      session.isActive = false;
      session.updatedAt = new Date();
    }
  }

  async deactivateUserSession(sessionId: string): Promise<boolean> {
    const session = this.userSessions.get(sessionId);
    if (session) {
      session.isActive = false;
      session.updatedAt = new Date();
      return true;
    }
    return false;
  }

  // FERPA Compliance Methods
  async getStudentEducationalRecords(studentId: string): Promise<{
    transcripts: StudentEnrollment[];
    degreeProgress: StudentProgress;
    achievements: StudentAchievement[];
    militaryCredits: StudentMilitaryCredit[];
    worksheetAnalyses: WorksheetAnalysis[];
    accessHistory: StudentRecordAccessHistory[];
  }> {
    const transcripts = await this.getStudentEnrollments(studentId);
    const degreeProgress = await this.calculateStudentProgress(studentId);
    const achievements = await this.getStudentAchievements(studentId);
    const militaryCredits = await this.getStudentMilitaryCredits(studentId);
    const worksheetAnalyses = await this.getWorksheetAnalysesByStudent(studentId);
    const accessHistory = Array.from(this.studentRecordAccessHistory.values())
      .filter(record => record.studentId === studentId);
    
    return {
      transcripts,
      degreeProgress,
      achievements,
      militaryCredits,
      worksheetAnalyses,
      accessHistory,
    };
  }

  async logStudentRecordAccess(accessLog: InsertStudentRecordAccessHistory): Promise<StudentRecordAccessHistory> {
    const id = randomUUID();
    const logEntry: StudentRecordAccessHistory = {
      id,
      tenantId: accessLog.tenantId,
      studentId: accessLog.studentId,
      sessionId: accessLog.sessionId || null,
      recordsAccessed: accessLog.recordsAccessed,
      accessMethod: accessLog.accessMethod,
      ipAddress: accessLog.ipAddress,
      userAgent: accessLog.userAgent || null,
      accessReason: accessLog.accessReason || null,
      pagesViewed: accessLog.pagesViewed || null,
      sessionDuration: accessLog.sessionDuration || null,
      downloadedFiles: accessLog.downloadedFiles || null,
      complianceFlags: accessLog.complianceFlags || null,
      thirdPartyAccess: accessLog.thirdPartyAccess || null,
      thirdPartyDetails: accessLog.thirdPartyDetails || null,
      accessDate: new Date()
    };
    this.studentRecordAccessHistory.set(id, logEntry);
    return logEntry;
  }

  async exportStudentRecords(studentId: string, format: 'pdf' | 'json' | 'csv'): Promise<{ content: Buffer | string; filename: string }> {
    const records = await this.getStudentEducationalRecords(studentId);
    const timestamp = new Date().toISOString().split('T')[0];
    
    if (format === 'json') {
      return {
        content: JSON.stringify(records, null, 2),
        filename: `student_records_${studentId}_${timestamp}.json`
      };
    }
    
    // Placeholder for other formats
    return {
      content: JSON.stringify(records, null, 2),
      filename: `student_records_${studentId}_${timestamp}.${format}`
    };
  }

  async createAmendmentRequest(request: InsertStudentRecordAmendment): Promise<StudentRecordAmendment> {
    const id = randomUUID();
    const amendmentRequest: StudentRecordAmendment = {
      ...request,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.studentRecordAmendments.set(id, amendmentRequest);
    return amendmentRequest;
  }

  async getAmendmentRequests(studentId: string): Promise<StudentRecordAmendment[]> {
    return Array.from(this.studentRecordAmendments.values())
      .filter(request => request.studentId === studentId);
  }

  async getStudentConsents(studentId: string): Promise<StudentDataConsent[]> {
    return Array.from(this.studentDataConsents.values())
      .filter(consent => consent.studentId === studentId);
  }

  async recordConsentDecision(consent: InsertStudentDataConsent): Promise<StudentDataConsent> {
    const id = randomUUID();
    const consentRecord: StudentDataConsent = {
      ...consent,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.studentDataConsents.set(id, consentRecord);
    return consentRecord;
  }

  async logStudentRightsExercise(log: InsertStudentRightsExerciseLog): Promise<StudentRightsExerciseLog> {
    const id = randomUUID();
    const logEntry: StudentRightsExerciseLog = {
      ...log,
      id,
      createdAt: new Date(),
    };
    this.studentRightsExerciseLogs.set(id, logEntry);
    return logEntry;
  }

  async logRecordAccess(log: InsertStudentRecordAccessHistory): Promise<StudentRecordAccessHistory> {
    return await this.logStudentRecordAccess(log);
  }

  async logFileUpload(log: InsertFileUploadAuditLog): Promise<FileUploadAuditLog> {
    const id = randomUUID();
    const logEntry: FileUploadAuditLog = {
      ...log,
      id,
      createdAt: new Date(),
    };
    this.fileUploadAuditLogs.set(id, logEntry);
    return logEntry;
  }

  async getStudentProgress(studentId: string, authContext?: AuthContext): Promise<StudentProgress | undefined> {
    return await this.calculateStudentProgress(studentId, authContext);
  }

  // Students - SECURITY: Now with proper tenant filtering
  async getStudent(id: string, authContext: AuthContext): Promise<Student | undefined> {
    const student = this.students.get(id);
    // SECURITY: Only return student if they belong to the authenticated user's tenant
    if (student && student.tenantId === authContext.tenantId) {
      return student;
    }
    return undefined;
  }

  async getAllStudents(authContext: AuthContext): Promise<Student[]> {
    return Array.from(this.students.values()).filter(student => student.tenantId === authContext.tenantId);
  }

  async getStudentByStudentId(studentId: string, authContext: AuthContext): Promise<Student | undefined> {
    const student = Array.from(this.students.values()).find(
      (student) => student.studentId === studentId && student.tenantId === authContext.tenantId
    );
    return student;
  }

  async createStudent(insertStudent: InsertStudent, authContext: AuthContext): Promise<Student> {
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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Use authenticated tenant ID - NEVER allow tenant bypass
      tenantId: authContext.tenantId,
      userId: insertStudent.userId || id, // Default to same as student ID
      catalogYear: insertStudent.catalogYear || "2024-2025",
      currentProgramId: insertStudent.currentProgramId || null,
      assignedAdvisorId: insertStudent.assignedAdvisorId || null
    };
    this.students.set(id, student);
    return student;
  }

  async updateStudent(id: string, updateData: Partial<InsertStudent>, authContext: AuthContext): Promise<Student | undefined> {
    const student = this.students.get(id);
    // SECURITY: Only update student if they belong to the authenticated user's tenant
    if (!student || student.tenantId !== authContext.tenantId) return undefined;
    
    const updated = { 
      ...student, 
      ...updateData, 
      updatedAt: new Date(),
      // SECURITY: Prevent tenant bypass - tenantId can never be changed
      tenantId: authContext.tenantId 
    };
    this.students.set(id, updated);
    return updated;
  }

  // Courses - SECURITY: Now with proper tenant filtering
  async getCourse(id: string, authContext: AuthContext): Promise<Course | undefined> {
    const course = this.courses.get(id);
    // SECURITY: Only return course if it belongs to the authenticated user's tenant
    if (course && course.tenantId === authContext.tenantId) {
      return course;
    }
    return undefined;
  }

  async getCourseByCode(courseCode: string, authContext: AuthContext): Promise<Course | undefined> {
    const course = Array.from(this.courses.values()).find(
      (course) => course.courseCode === courseCode && course.tenantId === authContext.tenantId
    );
    return course;
  }

  async getAllCourses(authContext: AuthContext): Promise<Course[]> {
    // SECURITY: Only return courses from the authenticated user's tenant
    return Array.from(this.courses.values()).filter(
      (course) => {
        if (!course || typeof course !== 'object') return false;
        return course.tenantId === authContext.tenantId;
      }
    );
  }

  async getCoursesByDepartment(department: string, authContext: AuthContext): Promise<Course[]> {
    // SECURITY: Only return courses from the authenticated user's tenant
    return Array.from(this.courses.values()).filter(
      (course) => course.department === department && course.tenantId === authContext.tenantId
    );
  }

  async createCourse(insertCourse: InsertCourse, authContext: AuthContext): Promise<Course> {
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
      tags: insertCourse.tags || null,
      lastReviewed: insertCourse.lastReviewed || null,
      creditSystem: insertCourse.creditSystem || "credit_hours",
      isActive: insertCourse.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Use authenticated tenant ID - NEVER allow tenant bypass
      tenantId: authContext.tenantId,
      catalogYear: insertCourse.catalogYear || "2024-2025",
      effectiveDate: insertCourse.effectiveDate || new Date(),
      expirationDate: insertCourse.expirationDate || null
    };
    this.courses.set(id, course);
    return course;
  }

  async updateCourse(id: string, course: Partial<InsertCourse>, authContext: AuthContext): Promise<Course | undefined> {
    const existingCourse = this.courses.get(id);
    // SECURITY: Only update course if it belongs to the authenticated user's tenant
    if (!existingCourse || existingCourse.tenantId !== authContext.tenantId) {
      return undefined;
    }
    
    const updatedCourse: Course = {
      ...existingCourse,
      ...course,
      id,
      updatedAt: new Date(),
      // SECURITY: Prevent tenant bypass - tenantId can never be changed
      tenantId: authContext.tenantId,
    };
    this.courses.set(id, updatedCourse);
    return updatedCourse;
  }

  // Course Aggregates - Unified data for collaborative features display
  async getCourseAggregates(courseId: string): Promise<{
    courseId: string;
    avgRating: number;
    ratingCount: number;
    reviewCount: number;
    studyGroupCount: number;
    avgDifficulty: number;
  }> {
    // Get course reviews
    const reviews = Array.from(this.courseReviews.values())
      .filter(review => review.courseId === courseId);
    
    // Calculate averages from reviews
    const reviewCount = reviews.length;
    const avgRating = reviewCount > 0 
      ? reviews.reduce((sum, review) => sum + review.overallRating, 0) / reviewCount 
      : 0;
    const avgDifficulty = reviewCount > 0
      ? reviews.reduce((sum, review) => sum + review.difficultyRating, 0) / reviewCount
      : 0;
    
    // Count study groups for this course
    const studyGroupCount = Array.from(this.studyGroups.values())
      .filter(group => group.courseId === courseId).length;
    
    return {
      courseId,
      avgRating: Math.round(avgRating * 10) / 10, // Round to 1 decimal
      ratingCount: reviewCount, // Same as reviewCount for now
      reviewCount,
      studyGroupCount,
      avgDifficulty: Math.round(avgDifficulty * 10) / 10, // Round to 1 decimal
    };
  }

  // Enhanced Course Queries
  async searchCourses(filters: CourseSearchFilters, authContext: AuthContext): Promise<CourseSearchResult> {
    let courses = Array.from(this.courses.values());
    
    // SECURITY: CRITICAL tenant filtering restored - prevent cross-tenant data exposure
    courses = courses.filter(course => course.tenantId === authContext.tenantId);
    
    // Apply filters
    if (filters.query) {
      const query = filters.query.toLowerCase();
      courses = courses.filter(course => 
        course.courseCode.toLowerCase().includes(query) ||
        course.title.toLowerCase().includes(query) ||
        course.description?.toLowerCase().includes(query) ||
        course.department.toLowerCase().includes(query)
      );
    }
    
    if (filters.departments?.length) {
      courses = courses.filter(course => filters.departments!.includes(course.department));
    }
    
    if (filters.levels?.length) {
      courses = courses.filter(course => filters.levels!.includes(course.level));
    }
    
    if (filters.tags?.length) {
      courses = courses.filter(course => 
        course.tags?.some(tag => filters.tags!.includes(tag))
      );
    }
    
    if (filters.difficultyLevels?.length) {
      courses = courses.filter(course => 
        course.difficultyLevel && filters.difficultyLevels!.includes(course.difficultyLevel as any)
      );
    }
    
    if (filters.deliveryModes?.length) {
      courses = courses.filter(course => 
        course.deliveryMode && filters.deliveryModes!.includes(course.deliveryMode as any)
      );
    }
    
    if (filters.creditRange) {
      courses = courses.filter(course => {
        const creditValue = parseFloat(course.creditValue);
        return creditValue >= filters.creditRange!.min && creditValue <= filters.creditRange!.max;
      });
    }
    
    if (filters.availableSeatsOnly) {
      courses = courses.filter(course => (course.availableSeats || 0) > 0);
    }
    
    if (filters.hasLabComponent) {
      courses = courses.filter(course => (course.labHours || 0) > 0);
    }
    
    if (filters.instructorId) {
      const instructorSections = Array.from(this.courseSections.values())
        .filter(section => section.instructorId === filters.instructorId);
      const courseIds = new Set(instructorSections.map(section => section.courseId));
      courses = courses.filter(course => courseIds.has(course.id));
    }

    // Build facets using Array.from for Set compatibility
    const allDepartments = Array.from(new Set(Array.from(this.courses.values()).map(c => c.department)));
    const allLevels = Array.from(new Set(Array.from(this.courses.values()).map(c => c.level)));
    const allTags = Array.from(new Set(Array.from(this.courses.values()).flatMap(c => c.tags || [])));
    const allDifficultyLevels = Array.from(new Set(Array.from(this.courses.values()).map(c => c.difficultyLevel).filter(Boolean)));
    const allDeliveryModes = Array.from(new Set(Array.from(this.courses.values()).map(c => c.deliveryMode).filter(Boolean)));

    // Get enhanced course details for results
    const enhancedCourses: EnhancedCourseDetails[] = [];
    for (const course of courses) {
      const sections = Array.from(this.courseSections.values()).filter(s => s.courseId === course.id);
      const reviews = Array.from(this.courseReviews.values()).filter(r => r.courseId === course.id);
      const statistics = Array.from(this.courseStatistics.values()).find(s => s.courseId === course.id);
      
      let instructor: Instructor | undefined;
      if (sections.length > 0 && sections[0].instructorId) {
        instructor = this.instructors.get(sections[0].instructorId);
      }

      const averageRating = reviews.length > 0 
        ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length 
        : 0;

      enhancedCourses.push({
        ...course,
        instructor,
        sections,
        statistics,
        reviews,
        averageRating,
        totalReviews: reviews.length,
      });
    }

    return {
      courses: enhancedCourses,
      totalCount: courses.length,
      facets: {
        departments: allDepartments.map(dept => ({ 
          name: dept, 
          count: courses.filter(c => c.department === dept).length 
        })),
        levels: allLevels.map(level => ({ 
          name: level, 
          count: courses.filter(c => c.level === level).length 
        })),
        tags: allTags.map(tag => ({ 
          name: tag, 
          count: courses.filter(c => c.tags?.includes(tag)).length 
        })),
        difficultyLevels: allDifficultyLevels.map(level => ({ 
          name: level, 
          count: courses.filter(c => c.difficultyLevel === level).length 
        })),
        deliveryModes: allDeliveryModes.map(mode => ({ 
          name: mode, 
          count: courses.filter(c => c.deliveryMode === mode).length 
        })),
      }
    };
  }

  async autocompleteCourses(query: string, authContext: AuthContext, limit: number = 10): Promise<CourseAutocompleteResult> {
    const searchQuery = query.toLowerCase();
    const matchingCourses = Array.from(this.courses.values())
      .filter(course => {
        // SECURITY: Filter by authenticated user's tenant
        if (course.tenantId !== authContext.tenantId) {
          return false;
        }
        return course.courseCode.toLowerCase().includes(searchQuery) ||
               course.title.toLowerCase().includes(searchQuery) ||
               course.department.toLowerCase().includes(searchQuery);
      })
      .slice(0, limit)
      .map(course => ({
        id: course.id,
        courseCode: course.courseCode,
        title: course.title,
        department: course.department,
        creditValue: course.creditValue,
        difficultyLevel: course.difficultyLevel || "intermediate",
      }));

    return { courses: matchingCourses };
  }

  async getCourseDetails(courseId: string, authContext: AuthContext): Promise<EnhancedCourseDetails | undefined> {
    const course = await this.getCourse(courseId, authContext);
    if (!course) {
      return undefined;
    }

    const sections = Array.from(this.courseSections.values()).filter(s => s.courseId === courseId);
    const reviews = Array.from(this.courseReviews.values()).filter(r => r.courseId === courseId);
    const statistics = Array.from(this.courseStatistics.values()).find(s => s.courseId === courseId);
    
    let instructor: Instructor | undefined;
    if (sections.length > 0 && sections[0].instructorId) {
      instructor = this.instructors.get(sections[0].instructorId);
    }

    // Get prerequisite course objects
    const prerequisitesCourses: Course[] = [];
    if (course.prerequisites) {
      for (const prereqCode of course.prerequisites) {
        const prereqCourse = Array.from(this.courses.values()).find(c => c.courseCode === prereqCode);
        if (prereqCourse) {
          prerequisitesCourses.push(prereqCourse);
        }
      }
    }

    const averageRating = reviews.length > 0 
      ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length 
      : 0;

    return {
      ...course,
      instructor,
      sections,
      statistics,
      reviews,
      prerequisitesCourses,
      averageRating,
      totalReviews: reviews.length,
    };
  }

  async getCoursesByTags(tags: string[], authContext: AuthContext): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(course => 
      course.tenantId === authContext.tenantId && course.tags?.some(tag => tags.includes(tag))
    );
  }

  async getCoursesByDifficulty(difficultyLevel: string, authContext: AuthContext): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(course => 
      course.tenantId === authContext.tenantId && course.difficultyLevel === difficultyLevel
    );
  }

  async getCoursesByInstructor(instructorId: string, authContext: AuthContext): Promise<Course[]> {
    const instructorSections = Array.from(this.courseSections.values())
      .filter(section => section.instructorId === instructorId);
    const courseIds = new Set(instructorSections.map(section => section.courseId));
    return Array.from(this.courses.values()).filter(course => 
      course.tenantId === authContext.tenantId && courseIds.has(course.id)
    );
  }

  async getCourseAnalytics(courseId: string, authContext: AuthContext): Promise<CourseAnalytics | undefined> {
    const course = await this.getCourse(courseId, authContext);
    if (!course) {
      return undefined;
    }

    const statistics = Array.from(this.courseStatistics.values()).filter(s => s.courseId === courseId);
    const reviews = Array.from(this.courseReviews.values()).filter(r => r.courseId === courseId);
    const sections = Array.from(this.courseSections.values()).filter(s => s.courseId === courseId);
    
    // Calculate enrollment stats
    const totalEnrollments = statistics.reduce((sum, stat) => sum + (stat.totalEnrollment || 0), 0);
    const avgEnrollmentPerTerm = statistics.length > 0 ? totalEnrollments / statistics.length : 0;
    
    // Calculate performance stats
    const totalGpa = statistics.reduce((sum, stat) => sum + parseFloat(stat.averageGpa || "0"), 0);
    const avgGpa = statistics.length > 0 ? totalGpa / statistics.length : 0;
    const totalPassRate = statistics.reduce((sum, stat) => sum + parseFloat(stat.passRate || "0"), 0);
    const avgPassRate = statistics.length > 0 ? totalPassRate / statistics.length : 0;
    const totalWithdrawalRate = statistics.reduce((sum, stat) => sum + parseFloat(stat.withdrawalRate || "0"), 0);
    const avgWithdrawalRate = statistics.length > 0 ? totalWithdrawalRate / statistics.length : 0;

    // Calculate review stats
    const totalReviews = reviews.length;
    const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length : 0;
    const avgDifficulty = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.difficultyRating, 0) / reviews.length : 0;
    const avgWorkload = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.workloadRating, 0) / reviews.length : 0;
    const recommendationRate = reviews.length > 0 
      ? reviews.filter(r => r.recommendationRating >= 4).length / reviews.length : 0;

    return {
      courseId,
      enrollmentStats: {
        totalEnrollments,
        averageEnrollmentPerTerm: avgEnrollmentPerTerm,
        enrollmentTrend: "stable" as const,
      },
      performanceStats: {
        averageGpa: avgGpa,
        passRate: avgPassRate,
        withdrawalRate: avgWithdrawalRate,
        gradeDistribution: statistics[0]?.gradeDistribution as Record<string, number> || {},
      },
      reviewStats: {
        totalReviews,
        averageRating: avgRating,
        averageDifficulty: avgDifficulty,
        averageWorkload: avgWorkload,
        recommendationRate,
      },
    };
  }

  async getPrerequisiteGraph(courseId: string, authContext: AuthContext): Promise<PrerequisiteGraph> {
    const nodes: Array<{ courseId: string; courseCode: string; title: string; level: number; }> = [];
    const edges: Array<{ fromCourseId: string; toCourseId: string; relationshipType: string; strength: string; minimumGrade?: string; }> = [];
    const visited = new Set<string>();
    
    const buildGraph = async (currentCourseId: string, level: number = 0) => {
      if (visited.has(currentCourseId)) return;
      visited.add(currentCourseId);
      
      const course = await this.getCourse(currentCourseId, authContext);
      if (!course) return;
      
      nodes.push({
        courseId: currentCourseId,
        courseCode: course.courseCode,
        title: course.title,
        level
      });
      
      // Get prerequisite edges for this course
      const prereqEdges = Array.from(this.prerequisiteEdges.values())
        .filter(edge => edge.toCourseId === currentCourseId);
      
      for (const edge of prereqEdges) {
        edges.push({
          fromCourseId: edge.fromCourseId,
          toCourseId: edge.toCourseId,
          relationshipType: edge.relationshipType,
          strength: edge.strength || "required",
          minimumGrade: edge.minimumGrade || undefined,
        });
        
        // Recursively build graph for prerequisite courses
        await buildGraph(edge.fromCourseId, level + 1);
      }
    };
    
    await buildGraph(courseId);
    
    return { nodes, edges };
  }

  // Degree Requirements
  async getDegreeRequirements(degreeLevel: string, major: string, authContext: AuthContext, concentration?: string): Promise<DegreeRequirement[]> {
    return Array.from(this.degreeRequirements.values()).filter(
      (req) => req.tenantId === authContext.tenantId &&
               req.degreeLevel === degreeLevel && 
               req.major === major && 
               (!concentration || req.concentration === concentration)
    );
  }

  async createDegreeRequirement(insertRequirement: InsertDegreeRequirement, authContext: AuthContext): Promise<DegreeRequirement> {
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
      specialNotes: insertRequirement.specialNotes || null,
      // SECURITY: Use authenticated tenant ID - NEVER allow tenant bypass
      tenantId: authContext.tenantId,
      catalogYear: insertRequirement.catalogYear || "2024-2025",
      isActive: insertRequirement.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
      programId: insertRequirement.programId || null
    };
    this.degreeRequirements.set(id, requirement);
    return requirement;
  }

  // Student Enrollments
  async getStudentEnrollments(studentId: string, authContext: AuthContext): Promise<StudentEnrollment[]> {
    return Array.from(this.studentEnrollments.values()).filter(
      (enrollment) => enrollment && enrollment.studentId === studentId && enrollment.tenantId === authContext.tenantId
    );
  }

  async createStudentEnrollment(insertEnrollment: InsertStudentEnrollment, authContext: AuthContext): Promise<StudentEnrollment> {
    const id = randomUUID();
    const enrollment: StudentEnrollment = { 
      ...insertEnrollment, 
      id,
      academicSystem: insertEnrollment.academicSystem || "semester",
      grade: insertEnrollment.grade || null,
      gradePoints: insertEnrollment.gradePoints || null,
      status: insertEnrollment.status || "enrolled",
      transferCredit: insertEnrollment.transferCredit ?? false,
      originalCreditValue: insertEnrollment.originalCreditValue ? insertEnrollment.originalCreditValue.toString() : null,
      originalCreditSystem: insertEnrollment.originalCreditSystem || null,
      clinicalHoursCompleted: insertEnrollment.clinicalHoursCompleted || 0,
      clinicalSite: insertEnrollment.clinicalSite || null,
      preceptor: insertEnrollment.preceptor || null,
      clinicalEvaluation: insertEnrollment.clinicalEvaluation || null,
      practiceHours: insertEnrollment.practiceHours || 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Use authenticated tenant ID - NEVER allow tenant bypass
      tenantId: authContext.tenantId,
      transferInstitution: insertEnrollment.transferInstitution || null,
      enrolledBy: insertEnrollment.enrolledBy || null,
      instructorId: insertEnrollment.instructorId || null
    };
    this.studentEnrollments.set(id, enrollment);
    return enrollment;
  }

  async updateStudentEnrollment(id: string, updateData: Partial<InsertStudentEnrollment>, authContext: AuthContext): Promise<StudentEnrollment | undefined> {
    const enrollment = this.studentEnrollments.get(id);
    // SECURITY: Only allow updates to enrollments in the authenticated user's tenant
    if (!enrollment || enrollment.tenantId !== authContext.tenantId) return undefined;
    
    // SECURITY: Strip immutable fields to prevent tenant hijacking
    const { tenantId: _, studentId: __, ...safeUpdateData } = updateData;
    
    const updated = { 
      ...enrollment, 
      ...safeUpdateData,
      originalCreditValue: safeUpdateData.originalCreditValue ? safeUpdateData.originalCreditValue.toString() : enrollment.originalCreditValue,
      updatedAt: new Date()
    };
    this.studentEnrollments.set(id, updated);
    return updated;
  }

  // Progress calculation
  async calculateStudentProgress(studentId: string, authContext: AuthContext): Promise<StudentProgress | undefined> {
    // Debug logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('calculateStudentProgress debug:', {
        studentId,
        studentsMapSize: this.students.size,
        studentsKeys: Array.from(this.students.keys()).slice(0, 5),
        hasDirectMatch: this.students.has(studentId)
      });
    }
    
    // Try to get student by UUID first, then by studentId
    let student = this.students.get(studentId);
    if (!student) {
      student = await this.getStudentByStudentId(studentId, authContext?.tenantId || 'mock-university-tenant');
      if (process.env.NODE_ENV === 'development') {
        console.log('calculateStudentProgress fallback lookup:', {
          foundViaStudentId: !!student,
          studentData: student ? {
            id: student.id,
            studentId: student.studentId,
            firstName: student.firstName,
            lastName: student.lastName
          } : null
        });
      }
    }
    if (!student) {
      if (process.env.NODE_ENV === 'development') {
        console.log('calculateStudentProgress: No student found');
      }
      return undefined;
    }

    const enrollments = await this.getStudentEnrollments(studentId);
    const requirements = await this.getDegreeRequirements(student.degreeLevel, student.major, student.concentration || undefined);
    
    // Debug logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('calculateStudentProgress data lookup:', {
        studentFound: !!student,
        studentData: {
          id: student.id,
          studentId: student.studentId,
          degreeLevel: student.degreeLevel,
          major: student.major,
          concentration: student.concentration
        },
        enrollmentsCount: enrollments.length,
        requirementsCount: requirements.length
      });
    }
    
    let totalCreditsEarned = 0;
    let totalCreditsInProgress = 0;
    
    // Calculate completed and in-progress credits from enrollments
    for (const enrollment of enrollments) {
      const course = await this.getCourse(enrollment.courseId, authContext);
      if (!course) continue;
      
      if (enrollment.status === "completed") {
        totalCreditsEarned += course.creditHours;
      } else if (enrollment.status === "enrolled" || enrollment.status === "in_progress") {
        totalCreditsInProgress += course.creditHours;
      }
    }

    // CRITICAL FIX: Include JST military credits in total credits earned
    try {
      const militaryCreditsProgress = await this.calculateMilitaryCreditsProgress(studentId);
      totalCreditsEarned += militaryCreditsProgress.appliedToRequirements;
      
      // Add transferable but not yet applied credits to completed total
      totalCreditsEarned += (militaryCreditsProgress.transferableCredits - militaryCreditsProgress.appliedToRequirements);
    } catch (error) {
      // Silently continue if no military credits exist yet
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

    // Include military credits in requirement progress where applicable
    try {
      const militaryCredits = await this.getStudentMilitaryCredits(studentId);
      const militaryCreditsBySubject = await this.getMilitaryCreditsBySubject(studentId);
      
      // Map military credits to requirements where possible
      for (const [subject, creditInfo] of Object.entries(militaryCreditsBySubject)) {
        // Look for matching requirements based on subject area
        for (const req of requirements) {
          const key = `${req.requirementType}-${req.category || 'general'}`;
          
          // Simple subject matching - could be enhanced with more sophisticated mapping
          if (req.category && (
            subject.toLowerCase().includes(req.category.toLowerCase()) ||
            req.category.toLowerCase().includes(subject.toLowerCase()) ||
            (subject.includes("General") && req.requirementType === "elective")
          )) {
            if (requirementProgress[key]) {
              requirementProgress[key].completed += creditInfo.credits;
              requirementProgress[key].courses.push({
                type: 'military',
                subject: subject,
                credits: creditInfo.credits,
                courses: creditInfo.courses
              });
            }
          }
        }
      }
    } catch (error) {
      // Silently continue if no military credits exist yet
    }

    const totalCreditsRequired = requirements.reduce((sum, req) => sum + (req.creditHoursRequired || 0), 0);

    const result = {
      studentId: studentId,
      // SECURITY: Never use fallback to default-tenant - student.tenantId must be set
      tenantId: student.tenantId,
      lastUpdated: new Date().toISOString(),
      totalCreditsRequired,
      totalCreditsEarned,
      totalCreditsInProgress,
      academicSystem: student.academicSystem as AcademicSystem,
      preferredCreditSystem: student.preferredCreditSystem as CreditSystem,
      gpa: parseFloat(student.gpa || "0"),
      requirementProgress,
      estimatedGraduation: student.expectedGraduation || "TBD"
    };

    // Debug logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('calculateStudentProgress result:', {
        totalCreditsRequired,
        totalCreditsEarned,
        totalCreditsInProgress,
        requirementProgressKeys: Object.keys(requirementProgress),
        resultValid: !!result
      });
    }

    return result;
  }

  // Initialize mock data
  private initializeMockData() {
    // PHASE 1A: Comprehensive Business & Economics Department Course Catalog
    // Moravian University Business Programs: Accounting (BA), Business Administration (BA), 
    // Economics (BA), Marketing Analytics (BA), Marketing Management (BA)
    
    // Foundation Business Courses
    const businessFoundationCourses = [
      { courseCode: "BUS100", title: "Introduction to Business and Economics", creditHours: 3, department: "Business", level: "undergraduate", description: "Overview of business principles, economic systems, and career opportunities in business" },
      { courseCode: "BUS200", title: "Business Communication", creditHours: 3, department: "Business", level: "undergraduate", description: "Written and oral communication skills for business professionals", prerequisites: ["ENG101"] },
      { courseCode: "BUS320", title: "Business Ethics", creditHours: 3, department: "Business", level: "undergraduate", description: "Ethical decision-making in business contexts, corporate social responsibility" },
      { courseCode: "BUS330", title: "International Business", creditHours: 3, department: "Business", level: "undergraduate", description: "Global business environment, international trade, cultural considerations", prerequisites: ["BUS100", "ECON201"] },
      { courseCode: "BUS400", title: "Business Policy and Strategy", creditHours: 3, department: "Business", level: "undergraduate", description: "Capstone course integrating business disciplines, strategic planning and implementation", prerequisites: ["MGT301", "MKT201", "FIN301"] },
      { courseCode: "BUS410", title: "Entrepreneurship and Small Business Management", creditHours: 3, department: "Business", level: "undergraduate", description: "Starting and managing small businesses, business plan development, innovation" },
    ];

    // Accounting Program Courses (CPA Preparation Track)
    const accountingCourses = [
      { courseCode: "ACCT201", title: "Principles of Financial Accounting", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Fundamental accounting principles, financial statement preparation and analysis" },
      { courseCode: "ACCT202", title: "Principles of Managerial Accounting", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Cost accounting, budgeting, performance evaluation for management decisions", prerequisites: ["ACCT201"] },
      { courseCode: "ACCT301", title: "Intermediate Financial Accounting I", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Advanced financial accounting concepts, complex transactions, financial reporting", prerequisites: ["ACCT201"] },
      { courseCode: "ACCT302", title: "Intermediate Financial Accounting II", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Advanced accounting for assets, liabilities, and equity, cash flows", prerequisites: ["ACCT301"] },
      { courseCode: "ACCT305", title: "Cost Accounting", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Product costing, activity-based costing, performance measurement systems", prerequisites: ["ACCT202"] },
      { courseCode: "ACCT401", title: "Advanced Financial Accounting", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Business combinations, consolidations, partnership accounting", prerequisites: ["ACCT302"] },
      { courseCode: "ACCT403", title: "Auditing", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Audit principles, procedures, professional standards, internal controls", prerequisites: ["ACCT302", "ACCT305"] },
      { courseCode: "ACCT405", title: "Federal Income Tax Accounting", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Individual and business tax preparation, tax planning strategies", prerequisites: ["ACCT201"] },
      { courseCode: "ACCT407", title: "Advanced Taxation", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Corporate, partnership, and estate taxation", prerequisites: ["ACCT405"] },
      { courseCode: "ACCT411", title: "Accounting Information Systems", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Computerized accounting systems, internal controls, systems design", prerequisites: ["ACCT202", "CIS200"] },
      { courseCode: "ACCT420", title: "Governmental and Nonprofit Accounting", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Fund accounting, budgeting, financial reporting for public sector", prerequisites: ["ACCT302"] },
      { courseCode: "ACCT490", title: "Accounting Internship", creditHours: 3, department: "Accounting", level: "undergraduate", description: "Supervised work experience in accounting practice", prerequisites: ["ACCT302", "Senior standing"] },
    ];

    // Management Courses 
    const managementCourses = [
      { courseCode: "MGT201", title: "Principles of Management", creditHours: 3, department: "Management", level: "undergraduate", description: "Management functions, organizational behavior, leadership principles", prerequisites: ["BUS100"] },
      { courseCode: "MGT301", title: "Human Resource Management", creditHours: 3, department: "Management", level: "undergraduate", description: "Employee recruitment, selection, training, performance evaluation, compensation", prerequisites: ["MGT201"] },
      { courseCode: "MGT302", title: "Organizational Behavior", creditHours: 3, department: "Management", level: "undergraduate", description: "Individual and group behavior in organizations, motivation, leadership", prerequisites: ["MGT201", "PSYC120"] },
      { courseCode: "MGT350", title: "Operations Management", creditHours: 3, department: "Management", level: "undergraduate", description: "Production planning, quality control, supply chain management", prerequisites: ["MGT201", "STAT240"] },
      { courseCode: "MGT401", title: "Strategic Management", creditHours: 3, department: "Management", level: "undergraduate", description: "Strategic planning, competitive analysis, implementation and control", prerequisites: ["MGT301", "MKT201", "FIN301"] },
      { courseCode: "MGT410", title: "Leadership and Team Dynamics", creditHours: 3, department: "Management", level: "undergraduate", description: "Leadership theories, team building, conflict resolution, change management", prerequisites: ["MGT302"] },
    ];

    // Marketing Courses (Analytics and Management Tracks)  
    const marketingCourses = [
      { courseCode: "MKT201", title: "Principles of Marketing", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Marketing concepts, consumer behavior, market research, marketing mix", prerequisites: ["BUS100"] },
      { courseCode: "MKT301", title: "Consumer Behavior", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Psychological and sociological factors influencing consumer decisions", prerequisites: ["MKT201", "PSYC120"] },
      { courseCode: "MKT305", title: "Marketing Research", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Research methodology, data collection and analysis for marketing decisions", prerequisites: ["MKT201", "STAT240"] },
      { courseCode: "MKT310", title: "Digital Marketing", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Online marketing strategies, social media, SEO, digital analytics", prerequisites: ["MKT201", "CIS200"] },
      { courseCode: "MKT315", title: "Brand Management", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Brand strategy, positioning, brand equity, brand portfolio management", prerequisites: ["MKT301"] },
      { courseCode: "MKT320", title: "Marketing Analytics", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Data-driven marketing, predictive analytics, customer segmentation, ROI analysis", prerequisites: ["MKT305", "CIS300"], specialRequirements: ["Marketing Analytics track"] },
      { courseCode: "MKT325", title: "Sales Management", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Sales strategy, sales force management, relationship selling", prerequisites: ["MKT201"] },
      { courseCode: "MKT401", title: "Strategic Marketing Management", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Marketing strategy development, competitive analysis, marketing planning", prerequisites: ["MKT301", "MKT305"] },
      { courseCode: "MKT405", title: "International Marketing", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Global marketing strategies, cultural adaptation, international market entry", prerequisites: ["MKT201", "BUS330"] },
      { courseCode: "MKT410", title: "Marketing Internship", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Supervised work experience in marketing practice", prerequisites: ["MKT301", "Junior standing"] },
      { courseCode: "MKT420", title: "Advanced Marketing Analytics", creditHours: 3, department: "Marketing", level: "undergraduate", description: "Machine learning applications, predictive modeling, marketing automation", prerequisites: ["MKT320"], specialRequirements: ["Marketing Analytics track"] },
    ];

    // Finance Courses
    const financeCourses = [
      { courseCode: "FIN201", title: "Personal Financial Planning", creditHours: 3, department: "Finance", level: "undergraduate", description: "Personal budgeting, investing, insurance, retirement planning" },
      { courseCode: "FIN301", title: "Principles of Finance", creditHours: 3, department: "Finance", level: "undergraduate", description: "Time value of money, risk and return, capital budgeting, financial markets", prerequisites: ["ACCT201", "MATH200"] },
      { courseCode: "FIN401", title: "Corporate Finance", creditHours: 3, department: "Finance", level: "undergraduate", description: "Capital structure decisions, dividend policy, mergers and acquisitions", prerequisites: ["FIN301"] },
      { courseCode: "FIN403", title: "Investment Analysis", creditHours: 3, department: "Finance", level: "undergraduate", description: "Security analysis, portfolio theory, market efficiency, derivatives", prerequisites: ["FIN301", "STAT240"] },
      { courseCode: "FIN405", title: "Financial Markets and Institutions", creditHours: 3, department: "Finance", level: "undergraduate", description: "Money and capital markets, banking system, monetary policy", prerequisites: ["FIN301", "ECON202"] },
      { courseCode: "FIN407", title: "International Finance", creditHours: 3, department: "Finance", level: "undergraduate", description: "Exchange rates, international capital flows, multinational financial management", prerequisites: ["FIN301", "ECON202"] },
    ];

    // Economics Program Courses
    const economicsCourses = [
      { courseCode: "ECON201", title: "Principles of Microeconomics", creditHours: 3, department: "Economics", level: "undergraduate", description: "Individual consumer and firm behavior, market structures, resource allocation" },
      { courseCode: "ECON202", title: "Principles of Macroeconomics", creditHours: 3, department: "Economics", level: "undergraduate", description: "National income, inflation, unemployment, fiscal and monetary policy", prerequisites: ["ECON201"] },
      { courseCode: "ECON301", title: "Intermediate Microeconomics", creditHours: 3, department: "Economics", level: "undergraduate", description: "Advanced microeconomic theory, consumer choice, production, market failure", prerequisites: ["ECON201", "MATH200"] },
      { courseCode: "ECON302", title: "Intermediate Macroeconomics", creditHours: 3, department: "Economics", level: "undergraduate", description: "Advanced macroeconomic models, economic growth, business cycles", prerequisites: ["ECON202", "MATH200"] },
      { courseCode: "ECON305", title: "Econometrics", creditHours: 3, department: "Economics", level: "undergraduate", description: "Statistical methods for economic analysis, regression analysis, forecasting", prerequisites: ["ECON202", "STAT240"] },
      { courseCode: "ECON310", title: "Money and Banking", creditHours: 3, department: "Economics", level: "undergraduate", description: "Monetary system, Federal Reserve, banking regulation, monetary policy", prerequisites: ["ECON202"] },
      { courseCode: "ECON315", title: "Public Economics", creditHours: 3, department: "Economics", level: "undergraduate", description: "Government spending, taxation, public goods, welfare economics", prerequisites: ["ECON301"] },
      { courseCode: "ECON320", title: "Labor Economics", creditHours: 3, department: "Economics", level: "undergraduate", description: "Labor supply and demand, wage determination, unemployment, labor unions", prerequisites: ["ECON301"] },
      { courseCode: "ECON325", title: "Industrial Organization", creditHours: 3, department: "Economics", level: "undergraduate", description: "Market structure, competition policy, regulation, antitrust", prerequisites: ["ECON301"] },
      { courseCode: "ECON330", title: "International Economics", creditHours: 3, department: "Economics", level: "undergraduate", description: "International trade theory, trade policy, balance of payments", prerequisites: ["ECON201", "ECON202"] },
      { courseCode: "ECON401", title: "Economic Development", creditHours: 3, department: "Economics", level: "undergraduate", description: "Developing economies, growth strategies, poverty, sustainability", prerequisites: ["ECON302"] },
      { courseCode: "ECON405", title: "Environmental Economics", creditHours: 3, department: "Economics", level: "undergraduate", description: "Economic analysis of environmental problems, policy instruments, sustainability", prerequisites: ["ECON301"] },
      { courseCode: "ECON410", title: "Economic Research Methods", creditHours: 3, department: "Economics", level: "undergraduate", description: "Research design, data analysis, econometric applications", prerequisites: ["ECON305"] },
      { courseCode: "ECON490", title: "Senior Thesis in Economics", creditHours: 3, department: "Economics", level: "undergraduate", description: "Independent research project under faculty supervision", prerequisites: ["ECON305", "Senior standing"] },
    ];

    // Computer Information Systems Courses (Supporting Business Programs)
    const cisCourses = [
      { courseCode: "CIS200", title: "Introduction to Information Systems", creditHours: 3, department: "Computer Information Systems", level: "undergraduate", description: "Business applications of technology, databases, systems analysis" },
      { courseCode: "CIS300", title: "Business Data Analytics", creditHours: 3, department: "Computer Information Systems", level: "undergraduate", description: "Data analysis tools, Excel advanced functions, business intelligence", prerequisites: ["CIS200", "STAT240"] },
      { courseCode: "CIS350", title: "Database Management Systems", creditHours: 3, department: "Computer Information Systems", level: "undergraduate", description: "Database design, SQL, data warehousing for business applications", prerequisites: ["CIS200"] },
    ];

    // Supporting Mathematics and Statistics Courses
    const businessMathStatsCourses = [
      { courseCode: "MATH200", title: "Business Calculus", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Differential and integral calculus with business applications" },
      { courseCode: "STAT240", title: "Business Statistics", creditHours: 3, department: "Statistics", level: "undergraduate", description: "Descriptive statistics, probability, hypothesis testing, regression for business", prerequisites: ["MATH200"] },
      { courseCode: "STAT340", title: "Advanced Business Statistics", creditHours: 3, department: "Statistics", level: "undergraduate", description: "Multivariate analysis, time series, quality control", prerequisites: ["STAT240"] },
    ];

    // Graduate MBA Courses
    const mbaCourses = [
      { courseCode: "MBA501", title: "Managerial Economics", creditHours: 3, department: "Business", level: "graduate", description: "Economic analysis for management decisions, pricing, market analysis" },
      { courseCode: "MBA502", title: "Financial Management", creditHours: 3, department: "Finance", level: "graduate", description: "Advanced corporate finance, capital structure, investment decisions" },
      { courseCode: "MBA503", title: "Marketing Management", creditHours: 3, department: "Marketing", level: "graduate", description: "Strategic marketing, market analysis, brand management" },
      { courseCode: "MBA504", title: "Operations and Supply Chain Management", creditHours: 3, department: "Management", level: "graduate", description: "Production planning, logistics, quality management" },
      { courseCode: "MBA505", title: "Human Resource Management", creditHours: 3, department: "Management", level: "graduate", description: "Strategic HR, talent management, organizational development" },
      { courseCode: "MBA506", title: "Management Information Systems", creditHours: 3, department: "Computer Information Systems", level: "graduate", description: "IT strategy, business intelligence, systems implementation" },
      { courseCode: "MBA601", title: "Strategic Management", creditHours: 3, department: "Business", level: "graduate", description: "Business strategy, competitive analysis, strategic implementation" },
      { courseCode: "MBA602", title: "Business Ethics and Social Responsibility", creditHours: 3, department: "Business", level: "graduate", description: "Ethical decision-making, sustainability, stakeholder management" },
      { courseCode: "MBA701", title: "MBA Capstone Project", creditHours: 6, department: "Business", level: "graduate", description: "Comprehensive business strategy project integrating MBA curriculum" },
      // MBA Specialization Tracks
      { courseCode: "MBA610", title: "Healthcare Management", creditHours: 3, department: "Business", level: "graduate", description: "Healthcare industry analysis, policy, quality improvement", specialRequirements: ["MBA Healthcare Management track"] },
      { courseCode: "MBA615", title: "Cybersecurity Management", creditHours: 3, department: "Business", level: "graduate", description: "Information security strategy, risk management, compliance", specialRequirements: ["MBA Cybersecurity track"] },
    ];

    // Combine all business courses
    const businessCourses = [
      ...businessFoundationCourses,
      ...accountingCourses,
      ...managementCourses, 
      ...marketingCourses,
      ...financeCourses,
      ...economicsCourses,
      ...cisCourses,
      ...businessMathStatsCourses,
      ...mbaCourses,
      // General Liberal Arts & Sciences Courses (LinC Program - Moravian's Core Curriculum)
      { courseCode: "ENG101", title: "Academic Writing", creditHours: 3, department: "English", level: "undergraduate", description: "Academic writing and critical thinking skills, research methods" },
      { courseCode: "ENG102", title: "Literature and Writing", creditHours: 3, department: "English", level: "undergraduate", description: "Literary analysis and advanced composition", prerequisites: ["ENG101"] },
      { courseCode: "MATH110", title: "College Algebra", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Algebraic concepts and functions for college-level mathematics" },
      { courseCode: "MATH115", title: "Precalculus", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Preparation for calculus, trigonometry and functions", prerequisites: ["MATH110"] },
      { courseCode: "MATH201", title: "Calculus I", creditHours: 4, department: "Mathematics", level: "undergraduate", description: "Differential calculus and applications", prerequisites: ["MATH115"] },
      { courseCode: "PHIL101", title: "Introduction to Philosophy", creditHours: 3, department: "Philosophy", level: "undergraduate", description: "Major philosophical questions and methods of inquiry" },
      { courseCode: "RELI101", title: "Introduction to Religious Studies", creditHours: 3, department: "Religion", level: "undergraduate", description: "World religions and religious thought" },
      { courseCode: "HIST101", title: "Western Civilization I", creditHours: 3, department: "History", level: "undergraduate", description: "European history from ancient times to 1648" },
      { courseCode: "HIST102", title: "Western Civilization II", creditHours: 3, department: "History", level: "undergraduate", description: "European history from 1648 to present" },
      { courseCode: "POLS201", title: "American Government", creditHours: 3, department: "Political Science", level: "undergraduate", description: "Structure and function of American political system" },
      { courseCode: "SOCI101", title: "Introduction to Sociology", creditHours: 3, department: "Sociology", level: "undergraduate", description: "Social structure, institutions, and social change" },
      
      // PHASE 1B: Sciences & Mathematics Department Courses
      // Biology Program Courses (BA/BS with Pre-Med preparation)
      { courseCode: "BIO101", title: "General Biology I", creditHours: 4, department: "Biology", level: "undergraduate", description: "Introduction to biological principles, cell biology, genetics", labHours: 3, courseType: "lab" },
      { courseCode: "BIO102", title: "General Biology II", creditHours: 4, department: "Biology", level: "undergraduate", description: "Evolution, ecology, animal and plant diversity", prerequisites: ["BIO101"], labHours: 3, courseType: "lab" },
      { courseCode: "BIO201", title: "Cell Biology", creditHours: 4, department: "Biology", level: "undergraduate", description: "Cellular structure and function, biochemical processes", prerequisites: ["BIO101", "CHEM201"], labHours: 3, courseType: "lab" },
      { courseCode: "BIO202", title: "Genetics", creditHours: 4, department: "Biology", level: "undergraduate", description: "Principles of heredity, molecular genetics, genomics", prerequisites: ["BIO101"], labHours: 3, courseType: "lab" },
      { courseCode: "BIO301", title: "Molecular Biology", creditHours: 4, department: "Biology", level: "undergraduate", description: "DNA, RNA, protein synthesis, gene regulation", prerequisites: ["BIO201", "BIO202"], labHours: 3, courseType: "lab" },
      { courseCode: "BIO302", title: "Evolution", creditHours: 3, department: "Biology", level: "undergraduate", description: "Evolutionary theory, population genetics, speciation", prerequisites: ["BIO102", "BIO202"] },
      { courseCode: "BIO310", title: "Ecology", creditHours: 4, department: "Biology", level: "undergraduate", description: "Population, community, and ecosystem ecology", prerequisites: ["BIO102"], labHours: 3, courseType: "lab" },
      { courseCode: "BIO320", title: "Microbiology", creditHours: 4, department: "Biology", level: "undergraduate", description: "Bacteria, viruses, fungi, and microbe-host interactions", prerequisites: ["BIO201"], labHours: 3, courseType: "lab" },
      { courseCode: "BIO330", title: "Developmental Biology", creditHours: 4, department: "Biology", level: "undergraduate", description: "Animal development, embryology, stem cells", prerequisites: ["BIO201"], labHours: 3, courseType: "lab" },
      { courseCode: "BIO340", title: "Plant Biology", creditHours: 4, department: "Biology", level: "undergraduate", description: "Plant structure, function, and diversity", prerequisites: ["BIO102"], labHours: 3, courseType: "lab" },
      { courseCode: "BIO401", title: "Biochemistry", creditHours: 4, department: "Biology", level: "undergraduate", description: "Biomolecules, metabolism, enzyme kinetics", prerequisites: ["BIO201", "CHEM301"], labHours: 3, courseType: "lab" },
      { courseCode: "BIO410", title: "Research Methods in Biology", creditHours: 4, department: "Biology", level: "undergraduate", description: "Experimental design, data analysis, scientific writing", prerequisites: ["BIO201", "STAT240"], labHours: 6, courseType: "lab" },
      { courseCode: "BIO490", title: "Senior Thesis in Biology", creditHours: 4, department: "Biology", level: "undergraduate", description: "Independent research project under faculty supervision", prerequisites: ["BIO410", "Senior standing"] },

      // Chemistry Courses (Supporting Biology and Pre-Health)
      { courseCode: "CHEM201", title: "General Chemistry I", creditHours: 4, department: "Chemistry", level: "undergraduate", description: "Atomic structure, bonding, stoichiometry", prerequisites: ["MATH115"], labHours: 3, courseType: "lab" },
      { courseCode: "CHEM202", title: "General Chemistry II", creditHours: 4, department: "Chemistry", level: "undergraduate", description: "Chemical kinetics, equilibrium, thermodynamics", prerequisites: ["CHEM201"], labHours: 3, courseType: "lab" },
      { courseCode: "CHEM301", title: "Organic Chemistry I", creditHours: 4, department: "Chemistry", level: "undergraduate", description: "Structure and reactions of organic compounds", prerequisites: ["CHEM202"], labHours: 3, courseType: "lab" },
      { courseCode: "CHEM302", title: "Organic Chemistry II", creditHours: 4, department: "Chemistry", level: "undergraduate", description: "Advanced organic chemistry and synthesis", prerequisites: ["CHEM301"], labHours: 3, courseType: "lab" },

      // Expanded Psychology Program Courses (BA with Clinical/Research tracks)
      { courseCode: "PSYC101", title: "Introduction to Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Overview of psychological principles, research methods, and major areas" },
      { courseCode: "PSYC201", title: "Research Methods in Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Experimental design, statistical analysis, APA writing", prerequisites: ["PSYC101", "STAT240"] },
      { courseCode: "PSYC202", title: "Statistical Methods in Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Descriptive and inferential statistics for psychological research", prerequisites: ["PSYC101", "MATH110"] },
      { courseCode: "PSYC210", title: "Developmental Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Human development across the lifespan", prerequisites: ["PSYC101"] },
      { courseCode: "PSYC220", title: "Social Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Individual behavior in social contexts, attitudes, group dynamics", prerequisites: ["PSYC101"] },
      { courseCode: "PSYC230", title: "Cognitive Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Memory, learning, perception, and thinking processes", prerequisites: ["PSYC101"] },
      { courseCode: "PSYC240", title: "Abnormal Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Mental disorders, symptoms, and treatment approaches", prerequisites: ["PSYC101"] },
      { courseCode: "PSYC250", title: "Personality Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Theories of personality development and individual differences", prerequisites: ["PSYC101"] },
      { courseCode: "PSYC301", title: "Clinical Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Assessment, diagnosis, and therapeutic interventions", prerequisites: ["PSYC240"], specialRequirements: ["Clinical track"] },
      { courseCode: "PSYC310", title: "Behavioral Neuroscience", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Biological bases of behavior, brain-behavior relationships", prerequisites: ["PSYC101", "BIO101"] },
      { courseCode: "PSYC320", title: "Learning and Memory", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Theories and research on learning processes and memory", prerequisites: ["PSYC230"] },
      { courseCode: "PSYC401", title: "Advanced Research in Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Independent research design and implementation", prerequisites: ["PSYC201", "PSYC202"] },
      { courseCode: "PSYC490", title: "Senior Thesis in Psychology", creditHours: 3, department: "Psychology", level: "undergraduate", description: "Capstone research project and thesis", prerequisites: ["PSYC401", "Senior standing"] },

      // Mathematics Program Courses (BA with Pure/Applied tracks)
      { courseCode: "MATH202", title: "Calculus II", creditHours: 4, department: "Mathematics", level: "undergraduate", description: "Integral calculus and applications", prerequisites: ["MATH201"] },
      { courseCode: "MATH203", title: "Calculus III", creditHours: 4, department: "Mathematics", level: "undergraduate", description: "Multivariable calculus and vector analysis", prerequisites: ["MATH202"] },
      { courseCode: "MATH301", title: "Linear Algebra", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Vector spaces, matrices, linear transformations", prerequisites: ["MATH202"] },
      { courseCode: "MATH302", title: "Differential Equations", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Ordinary differential equations and applications", prerequisites: ["MATH203", "MATH301"] },
      { courseCode: "MATH310", title: "Discrete Mathematics", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Logic, set theory, combinatorics, graph theory", prerequisites: ["MATH201"] },
      { courseCode: "MATH320", title: "Probability and Statistics", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Probability theory and statistical inference", prerequisites: ["MATH203"] },
      { courseCode: "MATH401", title: "Abstract Algebra", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Groups, rings, and fields", prerequisites: ["MATH301"] },
      { courseCode: "MATH402", title: "Real Analysis", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Rigorous foundations of calculus", prerequisites: ["MATH203", "MATH310"] },
      { courseCode: "MATH410", title: "Number Theory", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Properties of integers, congruences, cryptography", prerequisites: ["MATH301"] },
      { courseCode: "MATH490", title: "Senior Seminar in Mathematics", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Advanced topics and capstone project", prerequisites: ["MATH401", "Senior standing"] },

      // Environmental Studies Program Courses (BA with Sustainability focus)
      { courseCode: "ENVS101", title: "Introduction to Environmental Studies", creditHours: 3, department: "Environmental Studies", level: "undergraduate", description: "Interdisciplinary approach to environmental issues" },
      { courseCode: "ENVS201", title: "Environmental Science", creditHours: 4, department: "Environmental Studies", level: "undergraduate", description: "Scientific principles of environmental systems", prerequisites: ["ENVS101", "CHEM201"], labHours: 3, courseType: "lab" },
      { courseCode: "ENVS220", title: "Environmental Policy", creditHours: 3, department: "Environmental Studies", level: "undergraduate", description: "Environmental law, regulation, and policy analysis", prerequisites: ["ENVS101"] },
      { courseCode: "ENVS301", title: "Ecology and Conservation", creditHours: 4, department: "Environmental Studies", level: "undergraduate", description: "Ecosystem dynamics and conservation biology", prerequisites: ["ENVS201", "BIO102"], labHours: 3, courseType: "lab" },
      { courseCode: "ENVS320", title: "Climate Change Science and Policy", creditHours: 3, department: "Environmental Studies", level: "undergraduate", description: "Climate science, impacts, and mitigation strategies", prerequisites: ["ENVS201"] },
      { courseCode: "ENVS330", title: "Sustainable Development", creditHours: 3, department: "Environmental Studies", level: "undergraduate", description: "Economic development and environmental sustainability", prerequisites: ["ENVS101", "ECON201"] },
      { courseCode: "ENVS401", title: "Environmental Research Methods", creditHours: 4, department: "Environmental Studies", level: "undergraduate", description: "Field and laboratory research techniques", prerequisites: ["ENVS201", "STAT240"], labHours: 6, courseType: "lab" },
      { courseCode: "ENVS490", title: "Environmental Studies Capstone", creditHours: 4, department: "Environmental Studies", level: "undergraduate", description: "Integrated project addressing environmental challenge", prerequisites: ["ENVS401", "Senior standing"] },

      // Environmental Policy & Economics Program Courses (BA Interdisciplinary)
      { courseCode: "ENPE101", title: "Introduction to Environmental Policy and Economics", creditHours: 3, department: "Environmental Studies", level: "undergraduate", description: "Economic approaches to environmental policy", prerequisites: ["ECON201"] },
      { courseCode: "ENPE301", title: "Environmental Economics", creditHours: 3, department: "Environmental Studies", level: "undergraduate", description: "Market failures, externalities, cost-benefit analysis", prerequisites: ["ECON301", "ENVS101"] },
      { courseCode: "ENPE320", title: "Natural Resource Economics", creditHours: 3, department: "Environmental Studies", level: "undergraduate", description: "Economics of renewable and non-renewable resources", prerequisites: ["ENPE301"] },
      { courseCode: "ENPE410", title: "Environmental Impact Assessment", creditHours: 3, department: "Environmental Studies", level: "undergraduate", description: "Policy analysis and environmental assessment methods", prerequisites: ["ENPE301", "ENVS220"] },

      // Computer Science Courses (Expanded from existing)
      { courseCode: "CS101", title: "Introduction to Computer Science", creditHours: 3, department: "Computer Science", level: "undergraduate", description: "Programming fundamentals, problem-solving, computational thinking" },
      { courseCode: "CS201", title: "Data Structures and Algorithms", creditHours: 3, department: "Computer Science", level: "undergraduate", description: "Arrays, lists, trees, sorting, searching algorithms", prerequisites: ["CS101"] },
      { courseCode: "CS301", title: "Software Engineering", creditHours: 3, department: "Computer Science", level: "undergraduate", description: "Software development lifecycle, design patterns", prerequisites: ["CS201"] },
      { courseCode: "CS302", title: "Computer Organization", creditHours: 3, department: "Computer Science", level: "undergraduate", description: "Computer architecture, assembly language, operating systems", prerequisites: ["CS201"] },
      { courseCode: "CS401", title: "Database Systems", creditHours: 3, department: "Computer Science", level: "undergraduate", description: "Database design, SQL, data modeling", prerequisites: ["CS201"] },
      { courseCode: "CS410", title: "Artificial Intelligence", creditHours: 3, department: "Computer Science", level: "undergraduate", description: "AI algorithms, machine learning, neural networks", prerequisites: ["CS201", "MATH301"] },

      // PHASE 1C: Arts & Humanities Department Courses
      
      // Art Program Courses (BA/BFA with 5 tracks)
      { courseCode: "ART101", title: "Introduction to Visual Arts", creditHours: 3, department: "Art", level: "undergraduate", description: "Survey of visual arts history, theory, and practice" },
      { courseCode: "ART110", title: "Drawing I", creditHours: 3, department: "Art", level: "undergraduate", description: "Fundamental drawing techniques and observational skills", labHours: 4, courseType: "studio" },
      { courseCode: "ART111", title: "Drawing II", creditHours: 3, department: "Art", level: "undergraduate", description: "Advanced drawing methods and experimental approaches", prerequisites: ["ART110"], labHours: 4, courseType: "studio" },
      { courseCode: "ART120", title: "2D Design", creditHours: 3, department: "Art", level: "undergraduate", description: "Elements and principles of two-dimensional design", labHours: 4, courseType: "studio" },
      { courseCode: "ART121", title: "3D Design", creditHours: 3, department: "Art", level: "undergraduate", description: "Three-dimensional form, space, and materials", labHours: 4, courseType: "studio" },
      { courseCode: "ART130", title: "Color Theory", creditHours: 3, department: "Art", level: "undergraduate", description: "Color relationships, harmony, and psychological effects", prerequisites: ["ART120"], labHours: 4, courseType: "studio" },
      { courseCode: "ART201", title: "Art History I", creditHours: 3, department: "Art", level: "undergraduate", description: "Ancient through Medievaluation art", prerequisites: ["ART101"] },
      { courseCode: "ART202", title: "Art History II", creditHours: 3, department: "Art", level: "undergraduate", description: "Renaissance through Modern art", prerequisites: ["ART201"] },
      { courseCode: "ART203", title: "Contemporary Art", creditHours: 3, department: "Art", level: "undergraduate", description: "20th and 21st century art movements", prerequisites: ["ART202"] },
      
      // Studio Art Track Courses
      { courseCode: "ART210", title: "Painting I", creditHours: 3, department: "Art", level: "undergraduate", description: "Introduction to painting techniques and materials", prerequisites: ["ART111", "ART130"], labHours: 4, courseType: "studio", specialRequirements: ["Studio Art track"] },
      { courseCode: "ART211", title: "Painting II", creditHours: 3, department: "Art", level: "undergraduate", description: "Advanced painting methods and personal expression", prerequisites: ["ART210"], labHours: 4, courseType: "studio", specialRequirements: ["Studio Art track"] },
      { courseCode: "ART220", title: "Sculpture I", creditHours: 3, department: "Art", level: "undergraduate", description: "Three-dimensional art using various materials", prerequisites: ["ART121"], labHours: 4, courseType: "studio", specialRequirements: ["Studio Art track"] },
      { courseCode: "ART221", title: "Sculpture II", creditHours: 3, department: "Art", level: "undergraduate", description: "Advanced sculptural concepts and techniques", prerequisites: ["ART220"], labHours: 4, courseType: "studio", specialRequirements: ["Studio Art track"] },
      { courseCode: "ART230", title: "Printmaking", creditHours: 3, department: "Art", level: "undergraduate", description: "Relief, intaglio, and planographic printing methods", prerequisites: ["ART111"], labHours: 4, courseType: "studio", specialRequirements: ["Studio Art track"] },
      
      // Photography-Media Track Courses
      { courseCode: "ART250", title: "Photography I", creditHours: 3, department: "Art", level: "undergraduate", description: "Digital photography fundamentals, composition, and editing", labHours: 4, courseType: "studio", specialRequirements: ["Photography-Media track"] },
      { courseCode: "ART251", title: "Photography II", creditHours: 3, department: "Art", level: "undergraduate", description: "Advanced photography techniques and artistic development", prerequisites: ["ART250"], labHours: 4, courseType: "studio", specialRequirements: ["Photography-Media track"] },
      { courseCode: "ART260", title: "Digital Media Arts", creditHours: 3, department: "Art", level: "undergraduate", description: "Digital art creation, video, and multimedia", prerequisites: ["ART120"], labHours: 4, courseType: "studio", specialRequirements: ["Photography-Media track"] },
      { courseCode: "ART261", title: "Video Production", creditHours: 3, department: "Art", level: "undergraduate", description: "Video creation, editing, and storytelling", prerequisites: ["ART260"], labHours: 4, courseType: "studio", specialRequirements: ["Photography-Media track"] },
      
      // Graphic and Information Design Track Courses
      { courseCode: "ART270", title: "Graphic Design I", creditHours: 3, department: "Art", level: "undergraduate", description: "Typography, layout, and visual communication", prerequisites: ["ART120", "ART130"], labHours: 4, courseType: "studio", specialRequirements: ["Graphic Design track"] },
      { courseCode: "ART271", title: "Graphic Design II", creditHours: 3, department: "Art", level: "undergraduate", description: "Brand identity, publication design, and design systems", prerequisites: ["ART270"], labHours: 4, courseType: "studio", specialRequirements: ["Graphic Design track"] },
      { courseCode: "ART272", title: "Web Design", creditHours: 3, department: "Art", level: "undergraduate", description: "User interface design and web development", prerequisites: ["ART270"], labHours: 4, courseType: "studio", specialRequirements: ["Graphic Design track"] },
      { courseCode: "ART370", title: "Portfolio and Professional Practice", creditHours: 3, department: "Art", level: "undergraduate", description: "Portfolio development and art career preparation", prerequisites: ["Junior standing"], labHours: 2, courseType: "studio", specialRequirements: ["Graphic Design track"] },
      
      // Art History and Criticism Track Courses
      { courseCode: "ART301", title: "Methods in Art History", creditHours: 3, department: "Art", level: "undergraduate", description: "Art historical research methods and critical writing", prerequisites: ["ART202"], specialRequirements: ["Art History track"] },
      { courseCode: "ART310", title: "American Art", creditHours: 3, department: "Art", level: "undergraduate", description: "American art from colonial period to present", prerequisites: ["ART202"], specialRequirements: ["Art History track"] },
      { courseCode: "ART320", title: "Women in Art", creditHours: 3, department: "Art", level: "undergraduate", description: "Women artists and feminist perspectives in art history", prerequisites: ["ART202"], specialRequirements: ["Art History track"] },
      { courseCode: "ART401", title: "Senior Seminar in Art History", creditHours: 3, department: "Art", level: "undergraduate", description: "Capstone research project in art history", prerequisites: ["ART301", "Senior standing"], specialRequirements: ["Art History track"] },
      
      // Art Education Track Courses  
      { courseCode: "ART380", title: "Art Education Methods", creditHours: 3, department: "Art", level: "undergraduate", description: "Teaching methods for K-12 art education", prerequisites: ["ART202", "EDUC160"], clinicalHours: 20, courseType: "clinical", practicum: 1, specialRequirements: ["Art Education track", "Education minor required"] },
      { courseCode: "ART490", title: "Student Teaching in Art", creditHours: 6, department: "Art", level: "undergraduate", description: "Supervised art teaching experience", prerequisites: ["ART380", "EDUC360"], clinicalHours: 300, courseType: "student_teaching", practicum: 1, specialRequirements: ["Art Education track", "Teaching certification"] },

      // English Language and Literature Program Courses (BA)
      { courseCode: "ENGL201", title: "Introduction to Literary Studies", creditHours: 3, department: "English", level: "undergraduate", description: "Literary analysis, critical thinking, and research methods", prerequisites: ["ENG102"] },
      { courseCode: "ENGL210", title: "Creative Writing I", creditHours: 3, department: "English", level: "undergraduate", description: "Introduction to poetry, fiction, and creative nonfiction", prerequisites: ["ENG102"] },
      { courseCode: "ENGL211", title: "Creative Writing II", creditHours: 3, department: "English", level: "undergraduate", description: "Advanced creative writing workshop", prerequisites: ["ENGL210"] },
      { courseCode: "ENGL220", title: "World Literature I", creditHours: 3, department: "English", level: "undergraduate", description: "Global literary traditions through 1600", prerequisites: ["ENG102"] },
      { courseCode: "ENGL221", title: "World Literature II", creditHours: 3, department: "English", level: "undergraduate", description: "Global literature from 1600 to present", prerequisites: ["ENGL220"] },
      { courseCode: "ENGL301", title: "British Literature I", creditHours: 3, department: "English", level: "undergraduate", description: "Medievaluation through 18th century British literature", prerequisites: ["ENGL201"] },
      { courseCode: "ENGL302", title: "British Literature II", creditHours: 3, department: "English", level: "undergraduate", description: "Romantic through contemporary British literature", prerequisites: ["ENGL301"] },
      { courseCode: "ENGL310", title: "American Literature I", creditHours: 3, department: "English", level: "undergraduate", description: "Colonial through Civil War American literature", prerequisites: ["ENGL201"] },
      { courseCode: "ENGL311", title: "American Literature II", creditHours: 3, department: "English", level: "undergraduate", description: "Civil War through contemporary American literature", prerequisites: ["ENGL310"] },
      { courseCode: "ENGL320", title: "Shakespeare", creditHours: 3, department: "English", level: "undergraduate", description: "Major plays and sonnets of William Shakespeare", prerequisites: ["ENGL201"] },
      { courseCode: "ENGL340", title: "Literary Theory and Criticism", creditHours: 3, department: "English", level: "undergraduate", description: "Major approaches to literary interpretation", prerequisites: ["ENGL201"] },
      { courseCode: "ENGL401", title: "Advanced Studies in Literature", creditHours: 3, department: "English", level: "undergraduate", description: "Special topics in literary study", prerequisites: ["ENGL340", "Junior standing"] },
      { courseCode: "ENGL490", title: "Senior Seminar in English", creditHours: 3, department: "English", level: "undergraduate", description: "Capstone research project and thesis", prerequisites: ["ENGL401", "Senior standing"] },

      // French and Francophone Studies Program Courses (BA)  
      { courseCode: "FREN101", title: "Elementary French I", creditHours: 3, department: "French", level: "undergraduate", description: "Introduction to French language and culture" },
      { courseCode: "FREN102", title: "Elementary French II", creditHours: 3, department: "French", level: "undergraduate", description: "Continued study of French language fundamentals", prerequisites: ["FREN101"] },
      { courseCode: "FREN201", title: "Intermediate French I", creditHours: 3, department: "French", level: "undergraduate", description: "Intermediate grammar and conversation", prerequisites: ["FREN102"] },
      { courseCode: "FREN202", title: "Intermediate French II", creditHours: 3, department: "French", level: "undergraduate", description: "Advanced intermediate language skills", prerequisites: ["FREN201"] },
      { courseCode: "FREN301", title: "Advanced French Grammar and Composition", creditHours: 3, department: "French", level: "undergraduate", description: "Advanced language skills and written expression", prerequisites: ["FREN202"] },
      { courseCode: "FREN302", title: "French Conversation and Pronunciation", creditHours: 3, department: "French", level: "undergraduate", description: "Advanced oral communication skills", prerequisites: ["FREN202"] },
      { courseCode: "FREN310", title: "Introduction to French Literature", creditHours: 3, department: "French", level: "undergraduate", description: "Survey of French literary tradition", prerequisites: ["FREN301"] },
      { courseCode: "FREN320", title: "French Civilization and Culture", creditHours: 3, department: "French", level: "undergraduate", description: "French history, society, and cultural institutions", prerequisites: ["FREN301"] },
      { courseCode: "FREN330", title: "Francophone Studies", creditHours: 3, department: "French", level: "undergraduate", description: "French-speaking cultures outside France", prerequisites: ["FREN310"] },
      { courseCode: "FREN401", title: "Advanced French Literature", creditHours: 3, department: "French", level: "undergraduate", description: "Special topics in French literary study", prerequisites: ["FREN310"] },
      { courseCode: "FREN410", title: "Study Abroad in France", creditHours: 12, department: "French", level: "undergraduate", description: "Semester study at French university", prerequisites: ["FREN301", "Junior standing"], specialRequirements: ["Required for French major", "Study abroad component"] },
      { courseCode: "FREN490", title: "Senior Capstone in French Studies", creditHours: 3, department: "French", level: "undergraduate", description: "Independent research project in French", prerequisites: ["FREN401", "Senior standing"] },

      // History Program Courses (BA)
      { courseCode: "HIST201", title: "Introduction to Historical Methods", creditHours: 3, department: "History", level: "undergraduate", description: "Historical research and writing methods", prerequisites: ["HIST101"] },
      { courseCode: "HIST210", title: "American History I", creditHours: 3, department: "History", level: "undergraduate", description: "Colonial America through Civil War" },
      { courseCode: "HIST211", title: "American History II", creditHours: 3, department: "History", level: "undergraduate", description: "Reconstruction through present", prerequisites: ["HIST210"] },
      { courseCode: "HIST220", title: "Modern European History", creditHours: 3, department: "History", level: "undergraduate", description: "European history from 1789 to present" },
      { courseCode: "HIST230", title: "World History I", creditHours: 3, department: "History", level: "undergraduate", description: "Global civilizations to 1500" },
      { courseCode: "HIST231", title: "World History II", creditHours: 3, department: "History", level: "undergraduate", description: "Global civilizations from 1500 to present", prerequisites: ["HIST230"] },
      { courseCode: "HIST301", title: "Ancient History", creditHours: 3, department: "History", level: "undergraduate", description: "Greece, Rome, and Mediterranean civilizations", prerequisites: ["HIST201"] },
      { courseCode: "HIST310", title: "Medievaluation History", creditHours: 3, department: "History", level: "undergraduate", description: "European Middle Ages, 400-1400 CE", prerequisites: ["HIST201"] },
      { courseCode: "HIST320", title: "Renaissance and Reformation", creditHours: 3, department: "History", level: "undergraduate", description: "European history 1400-1650", prerequisites: ["HIST201"] },
      { courseCode: "HIST330", title: "African American History", creditHours: 3, department: "History", level: "undergraduate", description: "African American experience from slavery to present", prerequisites: ["HIST201"] },
      { courseCode: "HIST340", title: "Women in History", creditHours: 3, department: "History", level: "undergraduate", description: "Women's roles and experiences across cultures and time", prerequisites: ["HIST201"] },
      { courseCode: "HIST401", title: "Advanced Seminar in History", creditHours: 3, department: "History", level: "undergraduate", description: "Special topics with original research", prerequisites: ["HIST201", "Junior standing"] },
      { courseCode: "HIST490", title: "Senior Thesis in History", creditHours: 3, department: "History", level: "undergraduate", description: "Independent research and thesis project", prerequisites: ["HIST401", "Senior standing"] },

      // Music Program Courses (BA/BMus)
      { courseCode: "MUS101", title: "Music Theory I", creditHours: 3, department: "Music", level: "undergraduate", description: "Fundamentals of music theory, notation, and harmony" },
      { courseCode: "MUS102", title: "Music Theory II", creditHours: 3, department: "Music", level: "undergraduate", description: "Advanced harmony, voice leading, and analysis", prerequisites: ["MUS101"] },
      { courseCode: "MUS110", title: "Aural Skills I", creditHours: 1, department: "Music", level: "undergraduate", description: "Ear training and sight-singing fundamentals", corequisites: ["MUS101"] },
      { courseCode: "MUS111", title: "Aural Skills II", creditHours: 1, department: "Music", level: "undergraduate", description: "Advanced aural skills development", prerequisites: ["MUS110"], corequisites: ["MUS102"] },
      { courseCode: "MUS120", title: "Music History I", creditHours: 3, department: "Music", level: "undergraduate", description: "Western music from medievaluation through baroque periods" },
      { courseCode: "MUS121", title: "Music History II", creditHours: 3, department: "Music", level: "undergraduate", description: "Classical through contemporary periods", prerequisites: ["MUS120"] },
      { courseCode: "MUS130", title: "World Music", creditHours: 3, department: "Music", level: "undergraduate", description: "Non-Western musical traditions and cultures" },
      
      // Performance Courses (Applied Lessons)
      { courseCode: "MUS200", title: "Private Piano Lessons", creditHours: 2, department: "Music", level: "undergraduate", description: "Individual piano instruction", practicum: 1, specialRequirements: ["Performance track", "Weekly lesson and practice requirements"] },
      { courseCode: "MUS201", title: "Private Voice Lessons", creditHours: 2, department: "Music", level: "undergraduate", description: "Individual vocal instruction", practicum: 1, specialRequirements: ["Performance track", "Weekly lesson and practice requirements"] },
      { courseCode: "MUS210", title: "Moravian College Choir", creditHours: 1, department: "Music", level: "undergraduate", description: "Mixed chorus with regular performances", practicum: 1, specialRequirements: ["Audition required", "Semester commitment"] },
      { courseCode: "MUS220", title: "Chamber Orchestra", creditHours: 1, department: "Music", level: "undergraduate", description: "Small orchestra with varied repertoire", practicum: 1, specialRequirements: ["Audition required", "Instrumental proficiency"] },
      
      // Advanced Music Courses
      { courseCode: "MUS301", title: "Music Theory III", creditHours: 3, department: "Music", level: "undergraduate", description: "Chromatic harmony and 20th century techniques", prerequisites: ["MUS102"] },
      { courseCode: "MUS302", title: "Counterpoint", creditHours: 3, department: "Music", level: "undergraduate", description: "Species counterpoint and Bach chorales", prerequisites: ["MUS102"] },
      { courseCode: "MUS310", title: "Conducting", creditHours: 3, department: "Music", level: "undergraduate", description: "Choral and instrumental conducting techniques", prerequisites: ["MUS102"] },
      { courseCode: "MUS320", title: "Composition", creditHours: 3, department: "Music", level: "undergraduate", description: "Original music composition and analysis", prerequisites: ["MUS301"] },
      { courseCode: "MUS401", title: "Music Education Methods", creditHours: 3, department: "Music", level: "undergraduate", description: "Teaching methods for K-12 music education", prerequisites: ["MUS102", "EDUC160"], clinicalHours: 20, courseType: "clinical", practicum: 1, specialRequirements: ["Music Education track"] },
      { courseCode: "MUS490", title: "Senior Recital", creditHours: 2, department: "Music", level: "undergraduate", description: "Solo performance recital and program notes", prerequisites: ["Senior standing", "4 semesters private lessons"], practicum: 1, specialRequirements: ["Performance track", "Faculty approval"] },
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

    // Moravian University Teacher Education Program - Foundation EDUC Courses
    const educFoundationCourses = [
      { courseCode: "EDUC160", title: "Introduction to Education", creditHours: 3, department: "Education", level: "undergraduate", description: "Overview of American education system, teaching as a profession, educational philosophy, and current issues. Introduction to classroom observation.", prerequisites: [], clinicalHours: 15, courseType: "clinical", practicum: 1, specialRequirements: ["Must complete background checks", "15 hours classroom observation"] },
      { courseCode: "EDUC130", title: "Educational Psychology and Human Development", creditHours: 3, department: "Education", level: "undergraduate", description: "Child and adolescent development, learning theories, motivation, and individual differences. Applications to educational practice.", prerequisites: ["EDUC160", "PSYC120"], clinicalHours: 20, courseType: "clinical", practicum: 1, specialRequirements: ["20 hours classroom observation"] },
      { courseCode: "EDUC140.2", title: "Educational Technology and Media", creditHours: 3, department: "Education", level: "undergraduate", description: "Integration of technology in K-12 education, digital literacy, educational software, and media production for teaching.", prerequisites: ["EDUC160"], courseType: "standard", specialRequirements: ["Basic computer skills required"] },
      { courseCode: "EDUC244", title: "Classroom Management and Discipline", creditHours: 3, department: "Education", level: "undergraduate", description: "Strategies for creating positive learning environments, behavior management techniques, and discipline approaches for diverse learners.", prerequisites: ["EDUC130"], clinicalHours: 25, courseType: "clinical", practicum: 1, specialRequirements: ["25 hours classroom observation"] },
      { courseCode: "EDUC260", title: "Methods and Materials for Teaching", creditHours: 3, department: "Education", level: "undergraduate", description: "General teaching methods, lesson planning, instructional strategies, and materials selection for K-12 classrooms.", prerequisites: ["EDUC130", "EDUC244"], clinicalHours: 30, courseType: "clinical", practicum: 1, specialRequirements: ["30 hours classroom observation"] },
      { courseCode: "EDUC360", title: "Advanced Teaching Methods", creditHours: 3, department: "Education", level: "undergraduate", description: "Advanced pedagogical approaches, differentiated instruction, cooperative learning, and inquiry-based teaching strategies.", prerequisites: ["EDUC260"], clinicalHours: 35, courseType: "clinical", practicum: 1, specialRequirements: ["35 hours classroom observation"] },
      { courseCode: "EDUC365", title: "Assessment and Evaluation in Education", creditHours: 3, department: "Education", level: "undergraduate", description: "Educational assessment principles, test construction, grading practices, portfolio assessment, and data-driven instruction.", prerequisites: ["EDUC260"], clinicalHours: 25, courseType: "clinical", practicum: 1, specialRequirements: ["25 hours classroom observation"] }
    ];

    // Student Teaching Sequence (Full-semester intensive experiences)
    const studentTeachingCourses = [
      { courseCode: "EDUC375", title: "Student Teaching I - Elementary", creditHours: 6, department: "Education", level: "undergraduate", description: "First phase of supervised teaching experience in elementary classroom (K-6) with cooperating teacher mentorship.", prerequisites: ["EDUC360", "EDUC365", "3.0 GPA", "Admission to Student Teaching"], clinicalHours: 300, courseType: "student_teaching", practicum: 1, specialRequirements: ["Education major only", "Post-admission", "Background check", "TB test", "Professional liability insurance", "Full-time commitment"] },
      { courseCode: "EDUC376", title: "Student Teaching I - Secondary", creditHours: 6, department: "Education", level: "undergraduate", description: "First phase of supervised teaching experience in secondary classroom (7-12) with cooperating teacher mentorship.", prerequisites: ["EDUC360", "EDUC365", "3.0 GPA", "Admission to Student Teaching"], clinicalHours: 300, courseType: "student_teaching", practicum: 1, specialRequirements: ["Education major only", "Post-admission", "Background check", "TB test", "Professional liability insurance", "Full-time commitment"] },
      { courseCode: "EDUC377", title: "Student Teaching II - Elementary", creditHours: 6, department: "Education", level: "undergraduate", description: "Second phase of supervised teaching with increased responsibility in elementary classroom. Portfolio and certification preparation.", prerequisites: ["EDUC375"], clinicalHours: 300, courseType: "student_teaching", practicum: 1, specialRequirements: ["Successful completion of Student Teaching I", "Professional portfolio submission", "Praxis II exam preparation"] },
      { courseCode: "EDUC378", title: "Student Teaching II - Secondary", creditHours: 6, department: "Education", level: "undergraduate", description: "Second phase of supervised teaching with increased responsibility in secondary classroom. Portfolio and certification preparation.", prerequisites: ["EDUC376"], clinicalHours: 300, courseType: "student_teaching", practicum: 1, specialRequirements: ["Successful completion of Student Teaching I", "Professional portfolio submission", "Praxis II exam preparation"] }
    ];

    // Special Education and Inclusive Teaching Courses
    const specialEducationCourses = [
      { courseCode: "EDUC534", title: "Including Students with Disabilities", creditHours: 3, department: "Education", level: "undergraduate", description: "Laws, policies, and practices for inclusive education. Characteristics of disabilities, IEP development, and adaptive strategies.", prerequisites: ["EDUC130"], clinicalHours: 20, courseType: "clinical", practicum: 1, specialRequirements: ["20 hours observation in inclusive settings"] },
      { courseCode: "EDUC617", title: "Special Education Identification and Intervention", creditHours: 3, department: "Education", level: "undergraduate", description: "Assessment, identification, and evidence-based interventions for students with learning differences and disabilities.", prerequisites: ["EDUC534"], clinicalHours: 30, courseType: "clinical", practicum: 1, specialRequirements: ["30 hours in special education settings"] },
      { courseCode: "EDUC618", title: "Effective Inclusionary Practices", creditHours: 3, department: "Education", level: "undergraduate", description: "Collaborative teaching models, co-teaching strategies, and best practices for inclusive classrooms serving diverse learners.", prerequisites: ["EDUC617"], clinicalHours: 35, courseType: "clinical", practicum: 1, specialRequirements: ["35 hours co-teaching observation"] },
      { courseCode: "EDUC626", title: "Comprehensive Literacy Practices", creditHours: 3, department: "Education", level: "undergraduate", description: "Reading and writing instruction for students with diverse needs, including struggling readers and English language learners.", prerequisites: ["EDUC260"], clinicalHours: 25, courseType: "clinical", practicum: 1, specialRequirements: ["25 hours literacy intervention observation"] }
    ];

    // Subject-Specific Methods Courses for Different Certification Areas
    const methodsCourses = [
      { courseCode: "EDUC320", title: "Methods of Teaching Early Childhood Education", creditHours: 3, department: "Education", level: "undergraduate", description: "Developmentally appropriate practices for Pre-K to Grade 4, play-based learning, and family engagement strategies.", prerequisites: ["EDUC260"], clinicalHours: 40, courseType: "clinical", practicum: 1, specialRequirements: ["Early Childhood Education concentration only", "40 hours in Pre-K to Grade 4 settings"] },
      { courseCode: "EDUC321", title: "Methods of Teaching Middle Level Education", creditHours: 3, department: "Education", level: "undergraduate", description: "Middle school philosophy, interdisciplinary instruction, advisory programs, and adolescent development applications.", prerequisites: ["EDUC260"], clinicalHours: 40, courseType: "clinical", practicum: 1, specialRequirements: ["Middle Level Education concentration only", "40 hours in Grades 4-8 settings"] },
      { courseCode: "EDUC322", title: "Methods of Teaching Secondary Mathematics", creditHours: 3, department: "Education", level: "undergraduate", description: "Pedagogical content knowledge for secondary mathematics teaching, problem-based learning, and technology integration.", prerequisites: ["EDUC260", "MATH201", "MATH301"], clinicalHours: 40, courseType: "clinical", practicum: 1, specialRequirements: ["Mathematics Education concentration only", "40 hours in secondary math classrooms"] },
      { courseCode: "EDUC323", title: "Methods of Teaching Secondary Science", creditHours: 3, department: "Education", level: "undergraduate", description: "Inquiry-based science instruction, laboratory management, safety protocols, and science literacy development.", prerequisites: ["EDUC260", "BIO101", "CHEM108"], clinicalHours: 40, courseType: "clinical", practicum: 1, specialRequirements: ["Science Education concentration only", "40 hours in secondary science classrooms"] },
      { courseCode: "EDUC324", title: "Methods of Teaching English Language Arts", creditHours: 3, department: "Education", level: "undergraduate", description: "Literature instruction, writing workshop model, language arts integration, and reading comprehension strategies for secondary students.", prerequisites: ["EDUC260", "ENG201", "ENG301"], clinicalHours: 40, courseType: "clinical", practicum: 1, specialRequirements: ["English Education concentration only", "40 hours in secondary ELA classrooms"] },
      { courseCode: "EDUC325", title: "Methods of Teaching Social Studies", creditHours: 3, department: "Education", level: "undergraduate", description: "Social studies pedagogy, primary source instruction, civic engagement, and geography/history integration for secondary students.", prerequisites: ["EDUC260", "HIST201", "POLS101"], clinicalHours: 40, courseType: "clinical", practicum: 1, specialRequirements: ["Social Studies Education concentration only", "40 hours in secondary social studies classrooms"] },
      { courseCode: "EDUC326", title: "Methods of Teaching World Languages", creditHours: 3, department: "Education", level: "undergraduate", description: "Communicative language teaching, proficiency-based instruction, cultural integration, and assessment in P-12 world language education.", prerequisites: ["EDUC260", "Foreign language proficiency"], clinicalHours: 40, courseType: "clinical", practicum: 1, specialRequirements: ["World Language Education concentration only", "Native or near-native language proficiency", "40 hours in P-12 language classrooms"] },
      { courseCode: "EDUC327", title: "Methods of Teaching Art Education", creditHours: 3, department: "Education", level: "undergraduate", description: "Art pedagogy for P-12, studio management, portfolio assessment, and integration with other subjects through visual arts.", prerequisites: ["EDUC260", "ART201", "ART301"], clinicalHours: 40, courseType: "clinical", practicum: 1, specialRequirements: ["Art Education concentration only", "Art portfolio submission", "40 hours in P-12 art classrooms"] },
      { courseCode: "EDUC328", title: "Methods of Teaching Music Education", creditHours: 3, department: "Education", level: "undergraduate", description: "Music pedagogy for P-12, ensemble management, performance assessment, and cross-curricular music integration.", prerequisites: ["EDUC260", "MUSC201", "MUSC301"], clinicalHours: 40, courseType: "clinical", practicum: 1, specialRequirements: ["Music Education concentration only", "Performance audition", "40 hours in P-12 music programs"] }
    ];

    // Graduate Education Courses for M.Ed. and MAT Programs
    const graduateEducationCourses = [
      { courseCode: "EDUC500", title: "Educational Research Methods", creditHours: 3, department: "Education", level: "graduate", description: "Introduction to educational research design, data collection methods, statistical analysis, and evidence-based practice in education.", prerequisites: ["Graduate standing"], courseType: "standard", specialRequirements: ["Graduate Education program admission"] },
      { courseCode: "EDUC510", title: "Curriculum Development and Design", creditHours: 3, department: "Education", level: "graduate", description: "Principles of curriculum development, standards alignment, scope and sequence design, and program evaluationuation in K-12 education.", prerequisites: ["EDUC500"], courseType: "standard", specialRequirements: ["Graduate Education program admission"] },
      { courseCode: "EDUC520", title: "Advanced Educational Psychology", creditHours: 3, department: "Education", level: "graduate", description: "Advanced study of learning theories, cognitive development, motivation, and psychological principles applied to educational settings.", prerequisites: ["Graduate standing"], courseType: "standard", specialRequirements: ["Graduate Education program admission"] },
      { courseCode: "EDUC530", title: "Leadership in Educational Settings", creditHours: 3, department: "Education", level: "graduate", description: "Educational leadership theories, school improvement, change management, and administrative practices in P-12 education.", prerequisites: ["EDUC500"], courseType: "standard", specialRequirements: ["Graduate Education program admission", "Teaching experience recommended"] },
      { courseCode: "EDUC540", title: "Action Research in Education", creditHours: 3, department: "Education", level: "graduate", description: "Practitioner research methodology, classroom-based inquiry, data collection and analysis for teacher action research projects.", prerequisites: ["EDUC500"], courseType: "standard", specialRequirements: ["Graduate Education program admission", "Current teaching position required"] },
      { courseCode: "EDUC550", title: "Technology Integration in Education", creditHours: 3, department: "Education", level: "graduate", description: "Advanced educational technology applications, digital pedagogy, online learning design, and 21st-century teaching tools.", prerequisites: ["Graduate standing"], courseType: "standard", specialRequirements: ["Graduate Education program admission", "Basic technology proficiency"] },
      { courseCode: "EDUC580", title: "Multicultural Education and Social Justice", creditHours: 3, department: "Education", level: "graduate", description: "Cultural diversity in education, equity and inclusion practices, bias examination, and social justice pedagogy.", prerequisites: ["Graduate standing"], courseType: "standard", specialRequirements: ["Graduate Education program admission"] },
      { courseCode: "EDUC590", title: "Master's Project in Education", creditHours: 3, department: "Education", level: "graduate", description: "Culminating project for M.Ed. program combining action research, curriculum development, or school improvement initiative.", prerequisites: ["EDUC540", "Completion of 21 program credits"], courseType: "thesis", specialRequirements: ["M.Ed. program admission", "Advisory committee approval", "Current teaching position"] },
      { courseCode: "EDUC595", title: "MAT Capstone Experience", creditHours: 3, department: "Education", level: "graduate", description: "Intensive field experience and portfolio development for MAT students completing initial teacher certification.", prerequisites: ["MAT program coursework", "Student teaching completion"], courseType: "thesis", specialRequirements: ["MAT program admission", "Certification portfolio submission"] }
    ];

    // Supporting Education Courses from Other Departments
    const educationSupportingCourses = [
      { courseCode: "ENG201", title: "Literature for Young Adults", creditHours: 3, department: "English", level: "undergraduate", description: "Survey of adolescent literature, reading motivation strategies, and text selection for middle and high school students.", prerequisites: ["ENG101"], specialRequirements: ["Recommended for English Education students"] },
      { courseCode: "ENG301", title: "Advanced Composition and Writing Instruction", creditHours: 3, department: "English", level: "undergraduate", description: "Advanced writing techniques, revision processes, and methods for teaching composition in secondary classrooms.", prerequisites: ["ENG201"], specialRequirements: ["Required for English Education concentration"] },
      { courseCode: "HIST201", title: "American History Survey", creditHours: 3, department: "History", level: "undergraduate", description: "Comprehensive survey of American history from colonial period to present, emphasizing pedagogical content knowledge.", prerequisites: [], specialRequirements: ["Required for Social Studies Education concentration"] },
      { courseCode: "POLS101", title: "American Government and Civics", creditHours: 3, department: "Political Science", level: "undergraduate", description: "Structure and function of American government, constitutional principles, and civic engagement for future educators.", prerequisites: [], specialRequirements: ["Required for Social Studies Education concentration"] },
      { courseCode: "MATH301", title: "Mathematical Concepts for Elementary Teachers", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Mathematical content knowledge specifically designed for elementary education majors, problem-solving approaches.", prerequisites: ["MATH201"], specialRequirements: ["Required for Early Childhood and Middle Level Education concentrations"] },
      { courseCode: "MATH401", title: "Advanced Mathematical Concepts for Secondary Teachers", creditHours: 3, department: "Mathematics", level: "undergraduate", description: "Advanced mathematical content and pedagogical approaches for secondary mathematics teachers.", prerequisites: ["MATH301", "Calculus sequence"], specialRequirements: ["Required for Mathematics Education concentration"] },
      { courseCode: "ART201", title: "Art Education Foundations", creditHours: 3, department: "Art", level: "undergraduate", description: "Introduction to art education philosophy, child artistic development, and studio foundations for future art teachers.", prerequisites: [], specialRequirements: ["Required for Art Education concentration"] },
      { courseCode: "ART301", title: "Advanced Studio Practices for Educators", creditHours: 3, department: "Art", level: "undergraduate", description: "Advanced studio techniques across multiple media with emphasis on teachable approaches and classroom adaptation.", prerequisites: ["ART201"], specialRequirements: ["Required for Art Education concentration"] },
      { courseCode: "MUSC201", title: "Music Education Foundations", creditHours: 3, department: "Music", level: "undergraduate", description: "Introduction to music education philosophy, child musical development, and performance foundations for future music teachers.", prerequisites: ["Music theory sequence"], specialRequirements: ["Required for Music Education concentration", "Performance audition"] },
      { courseCode: "MUSC301", title: "Advanced Conducting and Ensemble Management", creditHours: 3, department: "Music", level: "undergraduate", description: "Conducting techniques for school ensembles, rehearsal management, and performance preparation for music educators.", prerequisites: ["MUSC201"], specialRequirements: ["Required for Music Education concentration"] }
    ];

    // Combine all courses
    const allCourses = [
      ...businessCourses,
      ...nursingPrerequisites, 
      ...nursingCourses, 
      ...healthSciencesBiologyCourses, 
      ...healthSciencesCourses, 
      ...healthSciencesSupportingCourses, 
      ...educFoundationCourses, 
      ...studentTeachingCourses, 
      ...specialEducationCourses, 
      ...methodsCourses, 
      ...graduateEducationCourses, 
      ...educationSupportingCourses
    ];

    console.log(`=== INITIALIZING ${allCourses.length} COURSES ===`);
    
    allCourses.forEach((course: any, index: number) => {
      const id = randomUUID();
      const courseObj = {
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
        isActive: true,
        // SECURITY: Add tenant ID for proper access control
        tenantId: 'mock-university-tenant', // Match the mock authentication tenant
        // Add missing timestamp and catalog fields
        createdAt: new Date(),
        updatedAt: new Date(),
        catalogYear: "2024-2025",
        effectiveDate: new Date(),
        expirationDate: null
      };
      
      this.courses.set(id, courseObj);
      
      // Log first few courses for debugging
      if (index < 3) {
        console.log(`Created course ${index + 1}: ${course.courseCode} - ${course.title} (tenantId: ${courseObj.tenantId})`);
      }
    });
    
    console.log(`=== COURSES MAP SIZE AFTER INITIALIZATION: ${this.courses.size} ===`);

    // Mock degree requirements for BA Business Administration
    const baBusinessRequirements = [
      { degreeLevel: "BA", major: "Business Administration", requirementType: "core", category: "Core Business", creditHoursRequired: 18, description: "Essential business courses", requiredCourses: ["BUS101", "ACCT201", "FIN301", "MKT301", "MGT401", "STAT201"] },
      { degreeLevel: "BA", major: "Business Administration", requirementType: "major", category: "Major Electives", creditHoursRequired: 15, description: "Business concentration courses" },
      { degreeLevel: "BA", major: "Business Administration", requirementType: "general_ed", category: "General Education", creditHoursRequired: 39, description: "Liberal arts and sciences", requiredCourses: ["ENG101", "MATH201", "ECON201", "ECON202"] },
      { degreeLevel: "BA", major: "Business Administration", requirementType: "elective", category: "Free Electives", creditHoursRequired: 48, description: "Additional courses of student's choice" }
    ];

    // MISSING DEGREE REQUIREMENTS - Add requirements for majors that have courses but no degree programs

    // Art Program Degree Requirements (BA)
    const artDegreeRequirements = [
      { degreeLevel: "BA", major: "Art", requirementType: "core", category: "Art Foundation", creditHoursRequired: 18, description: "Foundation art courses", requiredCourses: ["ART101", "ART110", "ART111", "ART120", "ART121", "ART130"] },
      { degreeLevel: "BA", major: "Art", requirementType: "major", category: "Art History", creditHoursRequired: 9, description: "Art history requirement", requiredCourses: ["ART201", "ART202", "ART203"] },
      { degreeLevel: "BA", major: "Art", requirementType: "major", category: "Track Specialization", creditHoursRequired: 18, description: "Specialized art track courses" },
      { degreeLevel: "BA", major: "Art", requirementType: "general_ed", category: "Liberal Arts Core", creditHoursRequired: 60, description: "Liberal arts and sciences foundation" },
      { degreeLevel: "BA", major: "Art", requirementType: "elective", category: "Free Electives", creditHoursRequired: 15, description: "Additional courses of student's choice" }
    ];

    // English Literature Degree Requirements (BA)
    const englishDegreeRequirements = [
      { degreeLevel: "BA", major: "English", requirementType: "core", category: "English Foundation", creditHoursRequired: 12, description: "Core English courses", requiredCourses: ["ENGL201", "ENGL220", "ENGL221", "ENGL340"] },
      { degreeLevel: "BA", major: "English", requirementType: "major", category: "Literature Studies", creditHoursRequired: 18, description: "Literature concentration", requiredCourses: ["ENGL301", "ENGL302", "ENGL310", "ENGL311", "ENGL320", "ENGL401"] },
      { degreeLevel: "BA", major: "English", requirementType: "major", category: "Capstone", creditHoursRequired: 3, description: "Senior research project", requiredCourses: ["ENGL490"] },
      { degreeLevel: "BA", major: "English", requirementType: "general_ed", category: "Liberal Arts Core", creditHoursRequired: 60, description: "Liberal arts and sciences foundation" },
      { degreeLevel: "BA", major: "English", requirementType: "elective", category: "Free Electives", creditHoursRequired: 27, description: "Additional courses of student's choice" }
    ];

    // French and Francophone Studies Degree Requirements (BA)
    const frenchDegreeRequirements = [
      { degreeLevel: "BA", major: "French", requirementType: "core", category: "Language Foundation", creditHoursRequired: 12, description: "Elementary and intermediate French", requiredCourses: ["FREN101", "FREN102", "FREN201", "FREN202"] },
      { degreeLevel: "BA", major: "French", requirementType: "major", category: "Advanced Language", creditHoursRequired: 6, description: "Advanced French skills", requiredCourses: ["FREN301", "FREN302"] },
      { degreeLevel: "BA", major: "French", requirementType: "major", category: "Literature and Culture", creditHoursRequired: 12, description: "French cultural studies", requiredCourses: ["FREN310", "FREN320", "FREN330", "FREN401"] },
      { degreeLevel: "BA", major: "French", requirementType: "major", category: "Study Abroad", creditHoursRequired: 12, description: "Required study abroad experience", requiredCourses: ["FREN410"], specialNotes: "Study abroad in France or francophone country required" },
      { degreeLevel: "BA", major: "French", requirementType: "major", category: "Capstone", creditHoursRequired: 3, description: "Senior research project", requiredCourses: ["FREN490"] },
      { degreeLevel: "BA", major: "French", requirementType: "general_ed", category: "Liberal Arts Core", creditHoursRequired: 60, description: "Liberal arts and sciences foundation" },
      { degreeLevel: "BA", major: "French", requirementType: "elective", category: "Free Electives", creditHoursRequired: 15, description: "Additional courses of student's choice" }
    ];

    // History Degree Requirements (BA)
    const historyDegreeRequirements = [
      { degreeLevel: "BA", major: "History", requirementType: "core", category: "History Foundation", creditHoursRequired: 6, description: "Historical methods and introduction", requiredCourses: ["HIST101", "HIST201"] },
      { degreeLevel: "BA", major: "History", requirementType: "major", category: "American History", creditHoursRequired: 6, description: "American historical studies", requiredCourses: ["HIST210", "HIST211"] },
      { degreeLevel: "BA", major: "History", requirementType: "major", category: "Global History", creditHoursRequired: 18, description: "World and European history", requiredCourses: ["HIST220", "HIST301", "HIST302", "HIST401", "HIST410", "HIST420"] },
      { degreeLevel: "BA", major: "History", requirementType: "major", category: "Capstone", creditHoursRequired: 3, description: "Senior thesis", requiredCourses: ["HIST490"] },
      { degreeLevel: "BA", major: "History", requirementType: "general_ed", category: "Liberal Arts Core", creditHoursRequired: 60, description: "Liberal arts and sciences foundation" },
      { degreeLevel: "BA", major: "History", requirementType: "elective", category: "Free Electives", creditHoursRequired: 27, description: "Additional courses of student's choice" }
    ];

    // Music Degree Requirements (BA)
    const musicDegreeRequirements = [
      { degreeLevel: "BA", major: "Music", requirementType: "core", category: "Music Theory", creditHoursRequired: 6, description: "Music theory foundation", requiredCourses: ["MUS101", "MUS102"] },
      { degreeLevel: "BA", major: "Music", requirementType: "major", category: "Music History", creditHoursRequired: 6, description: "Music history studies", requiredCourses: ["MUS201", "MUS202"] },
      { degreeLevel: "BA", major: "Music", requirementType: "major", category: "Performance", creditHoursRequired: 8, description: "Applied music lessons and ensembles", requiredCourses: ["MUS110", "MUS111", "MUS210", "MUS211"] },
      { degreeLevel: "BA", major: "Music", requirementType: "major", category: "Advanced Studies", creditHoursRequired: 9, description: "Upper-level music courses", requiredCourses: ["MUS301", "MUS302", "MUS310"] },
      { degreeLevel: "BA", major: "Music", requirementType: "general_ed", category: "Liberal Arts Core", creditHoursRequired: 60, description: "Liberal arts and sciences foundation" },
      { degreeLevel: "BA", major: "Music", requirementType: "elective", category: "Free Electives", creditHoursRequired: 31, description: "Additional courses of student's choice" }
    ];

    // Biology Degree Requirements (BA)
    const biologyDegreeRequirements = [
      { degreeLevel: "BA", major: "Biology", requirementType: "core", category: "Biology Foundation", creditHoursRequired: 16, description: "Core biology courses", requiredCourses: ["BIO101", "BIO102", "BIO201", "BIO202"] },
      { degreeLevel: "BA", major: "Biology", requirementType: "major", category: "Advanced Biology", creditHoursRequired: 12, description: "Upper-level biology courses", requiredCourses: ["BIO301", "BIO302", "BIO401", "BIO490"] },
      { degreeLevel: "BA", major: "Biology", requirementType: "major", category: "Supporting Sciences", creditHoursRequired: 12, description: "Chemistry and math support", requiredCourses: ["CHEM201", "CHEM202", "MATH201", "STAT240"] },
      { degreeLevel: "BA", major: "Biology", requirementType: "general_ed", category: "Liberal Arts Core", creditHoursRequired: 60, description: "Liberal arts and sciences foundation" },
      { degreeLevel: "BA", major: "Biology", requirementType: "elective", category: "Free Electives", creditHoursRequired: 20, description: "Additional courses of student's choice" }
    ];

    // Mathematics Degree Requirements (BA)
    const mathematicsDegreeRequirements = [
      { degreeLevel: "BA", major: "Mathematics", requirementType: "core", category: "Mathematics Foundation", creditHoursRequired: 12, description: "Core mathematics courses", requiredCourses: ["MATH201", "MATH202", "MATH301", "MATH302"] },
      { degreeLevel: "BA", major: "Mathematics", requirementType: "major", category: "Advanced Mathematics", creditHoursRequired: 18, description: "Upper-level mathematics", requiredCourses: ["MATH401", "MATH410", "MATH420", "MATH430", "MATH440", "MATH490"] },
      { degreeLevel: "BA", major: "Mathematics", requirementType: "major", category: "Supporting Sciences", creditHoursRequired: 6, description: "Science or computer science support", alternativeCourses: ["PHYS201", "CS201", "STAT301"] },
      { degreeLevel: "BA", major: "Mathematics", requirementType: "general_ed", category: "Liberal Arts Core", creditHoursRequired: 60, description: "Liberal arts and sciences foundation" },
      { degreeLevel: "BA", major: "Mathematics", requirementType: "elective", category: "Free Electives", creditHoursRequired: 24, description: "Additional courses of student's choice" }
    ];

    // Environmental Studies Degree Requirements (BA)
    const environmentalStudiesDegreeRequirements = [
      { degreeLevel: "BA", major: "Environmental Studies", requirementType: "core", category: "Environmental Foundation", creditHoursRequired: 12, description: "Core environmental courses", requiredCourses: ["ENVS101", "ENVS201", "ENVS220", "ENVS301"] },
      { degreeLevel: "BA", major: "Environmental Studies", requirementType: "major", category: "Advanced Environmental Studies", creditHoursRequired: 12, description: "Upper-level environmental courses", requiredCourses: ["ENVS320", "ENVS330", "ENVS401", "ENVS490"] },
      { degreeLevel: "BA", major: "Environmental Studies", requirementType: "major", category: "Supporting Sciences", creditHoursRequired: 12, description: "Science and economics support", requiredCourses: ["BIO102", "CHEM201", "ECON201", "STAT240"] },
      { degreeLevel: "BA", major: "Environmental Studies", requirementType: "general_ed", category: "Liberal Arts Core", creditHoursRequired: 60, description: "Liberal arts and sciences foundation" },
      { degreeLevel: "BA", major: "Environmental Studies", requirementType: "elective", category: "Free Electives", creditHoursRequired: 24, description: "Additional courses of student's choice" }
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
        specialNotes: "Credit transfer evaluationuation determines specific requirements"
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

    // Moravian University Teacher Education Programs - Comprehensive Degree Requirements

    // BA in Education - Early Childhood Education (Pre-K to Grade 4)
    const baEducationEarlyChildhoodRequirements = [
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Early Childhood Education",
        requirementType: "core",
        category: "Education Foundation",
        creditHoursRequired: 21,
        clinicalHoursRequired: 125,
        sequenceOrder: 1,
        description: "Core education courses with field observations",
        requiredCourses: ["EDUC160", "EDUC130", "EDUC140.2", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "C",
        specialNotes: "Two-step admission process: Step 1 by sophomore year (48 credits, 3.0 GPA). Must complete background check and TB test."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Early Childhood Education",
        requirementType: "major",
        category: "Early Childhood Methods",
        creditHoursRequired: 12,
        clinicalHoursRequired: 80,
        sequenceOrder: 2,
        description: "Specialized early childhood teaching methods and inclusive practices",
        requiredCourses: ["EDUC320", "EDUC534", "EDUC626", "EDUC617"],
        minGradeRequired: "C",
        specialNotes: "Post-admission courses. 80 hours field experience in Pre-K to Grade 4 settings."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Early Childhood Education",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Full-semester student teaching experience",
        requiredCourses: ["EDUC375", "EDUC377"],
        minGradeRequired: "B",
        specialNotes: "Full-time commitment. Cooperating teacher mentorship. Portfolio submission. Praxis II exam required."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Early Childhood Education",
        requirementType: "general_ed",
        category: "Liberal Arts Core (LinC)",
        creditHoursRequired: 60,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core requirements",
        minGradeRequired: "C",
        specialNotes: "Includes mathematics, science, literature, and arts requirements for elementary teachers."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Early Childhood Education",
        requirementType: "major",
        category: "Content Area Knowledge",
        creditHoursRequired: 15,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Elementary content specialization",
        requiredCourses: ["MATH301", "ENG201", "ART201"],
        alternativeCourses: ["MUSC201", "HIST201"],
        minGradeRequired: "C",
        specialNotes: "Must demonstrate competency in all elementary subjects."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Early Childhood Education",
        requirementType: "elective",
        category: "Free Electives",
        creditHoursRequired: 8,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Additional courses to complete 128 total credits",
        specialNotes: "Recommended: child development, literacy, or technology courses"
      }
    ];

    // BA in Education - Middle Level Education (Grades 4-8)
    const baEducationMiddleLevelRequirements = [
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Middle Level Education",
        requirementType: "core",
        category: "Education Foundation",
        creditHoursRequired: 21,
        clinicalHoursRequired: 125,
        sequenceOrder: 1,
        description: "Core education courses with field observations",
        requiredCourses: ["EDUC160", "EDUC130", "EDUC140.2", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "C",
        specialNotes: "Two-step admission process: Step 1 by sophomore year (48 credits, 3.0 GPA)"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Middle Level Education",
        requirementType: "major",
        category: "Middle Level Methods",
        creditHoursRequired: 12,
        clinicalHoursRequired: 80,
        sequenceOrder: 2,
        description: "Middle school philosophy, interdisciplinary instruction, and adolescent development",
        requiredCourses: ["EDUC321", "EDUC534", "EDUC626", "EDUC617"],
        minGradeRequired: "C",
        specialNotes: "Post-admission courses. 80 hours in Grades 4-8 settings."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Middle Level Education",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Full-semester student teaching in middle grades",
        requiredCourses: ["EDUC376", "EDUC378"],
        minGradeRequired: "B",
        specialNotes: "Must demonstrate competency in two subject areas for middle level certification"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Middle Level Education",
        requirementType: "general_ed",
        category: "Liberal Arts Core (LinC)",
        creditHoursRequired: 60,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core requirements",
        minGradeRequired: "C",
        specialNotes: "Strong foundation in liberal arts and sciences"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Middle Level Education",
        requirementType: "major",
        category: "Subject Area Concentrations",
        creditHoursRequired: 18,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Two subject area concentrations required for middle level certification",
        minGradeRequired: "C",
        specialNotes: "Choose two: English/Language Arts, Mathematics, Science, Social Studies"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Middle Level Education",
        requirementType: "elective",
        category: "Free Electives",
        creditHoursRequired: 5,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Additional courses to complete 128 total credits",
        specialNotes: "Recommended: adolescent psychology or subject-specific electives"
      }
    ];

    // BA in Education - Secondary Education (Grades 7-12)
    const baEducationSecondaryRequirements = [
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Secondary Education",
        requirementType: "core",
        category: "Education Foundation",
        creditHoursRequired: 21,
        clinicalHoursRequired: 125,
        sequenceOrder: 1,
        description: "Core education courses with field observations",
        requiredCourses: ["EDUC160", "EDUC130", "EDUC140.2", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "C",
        specialNotes: "Two-step admission process required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Secondary Education",
        requirementType: "major",
        category: "Secondary Methods",
        creditHoursRequired: 9,
        clinicalHoursRequired: 40,
        sequenceOrder: 2,
        description: "Subject-specific secondary teaching methods",
        requiredCourses: ["EDUC534", "EDUC626"],
        minGradeRequired: "C",
        specialNotes: "Must complete methods course specific to certification area"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Secondary Education",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Full-semester student teaching in secondary classroom",
        requiredCourses: ["EDUC376", "EDUC378"],
        minGradeRequired: "B",
        specialNotes: "Must demonstrate subject-area competency through Praxis II"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Secondary Education",
        requirementType: "general_ed",
        category: "Liberal Arts Core (LinC)",
        creditHoursRequired: 45,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core requirements",
        minGradeRequired: "C",
        specialNotes: "Streamlined for secondary education majors"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Secondary Education",
        requirementType: "major",
        category: "Subject Area Major",
        creditHoursRequired: 36,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Deep content knowledge in certification subject area",
        minGradeRequired: "C",
        specialNotes: "Must complete full major in teaching subject (Biology, English, Math, Social Studies, General Science)"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Secondary Education",
        requirementType: "elective",
        category: "Free Electives",
        creditHoursRequired: 5,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Additional courses to complete 128 total credits",
        specialNotes: "Recommend subject-area electives or education technology"
      }
    ];

    // BA in Education - Art Education (P-12)
    const baArtEducationRequirements = [
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Art Education",
        requirementType: "core",
        category: "Education Foundation",
        creditHoursRequired: 21,
        clinicalHoursRequired: 125,
        sequenceOrder: 1,
        description: "Core education courses with field observations",
        requiredCourses: ["EDUC160", "EDUC130", "EDUC140.2", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "C",
        specialNotes: "Two-step admission process required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Art Education",
        requirementType: "major",
        category: "Art Education Methods",
        creditHoursRequired: 12,
        clinicalHoursRequired: 80,
        sequenceOrder: 2,
        description: "Art pedagogy for P-12, studio management, and portfolio assessment",
        requiredCourses: ["EDUC327", "EDUC534", "EDUC626", "ART201"],
        minGradeRequired: "C",
        specialNotes: "Art portfolio submission required. 80 hours in P-12 art classrooms."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Art Education",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Student teaching in elementary and secondary art classrooms",
        requiredCourses: ["EDUC375", "EDUC378"],
        minGradeRequired: "B",
        specialNotes: "Must complete placements in both elementary and secondary settings for P-12 certification"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Art Education",
        requirementType: "general_ed",
        category: "Liberal Arts Core (LinC)",
        creditHoursRequired: 45,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core requirements",
        minGradeRequired: "C",
        specialNotes: "Emphasizes visual arts and cultural studies"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Art Education",
        requirementType: "major",
        category: "Studio Art Foundation",
        creditHoursRequired: 36,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Comprehensive studio art training across multiple media",
        requiredCourses: ["ART201", "ART301"],
        minGradeRequired: "C",
        specialNotes: "Portfolio review required for program admission"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Art Education",
        requirementType: "elective",
        category: "Art Electives",
        creditHoursRequired: 12,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Advanced studio courses or art history",
        specialNotes: "Choose from ceramics, printmaking, digital art, sculpture, or art history"
      }
    ];

    // BA in Education - Music Education (P-12)
    const baMusicEducationRequirements = [
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Music Education",
        requirementType: "core",
        category: "Education Foundation",
        creditHoursRequired: 21,
        clinicalHoursRequired: 125,
        sequenceOrder: 1,
        description: "Core education courses with field observations",
        requiredCourses: ["EDUC160", "EDUC130", "EDUC140.2", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "C",
        specialNotes: "Two-step admission process required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Music Education",
        requirementType: "major",
        category: "Music Education Methods",
        creditHoursRequired: 12,
        clinicalHoursRequired: 80,
        sequenceOrder: 2,
        description: "Music pedagogy, ensemble management, and performance assessment",
        requiredCourses: ["EDUC328", "EDUC534", "MUSC201", "MUSC301"],
        minGradeRequired: "C",
        specialNotes: "Performance audition required. 80 hours in P-12 music programs."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Music Education",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Student teaching in elementary and secondary music programs",
        requiredCourses: ["EDUC375", "EDUC378"],
        minGradeRequired: "B",
        specialNotes: "Must complete placements in both vocal and instrumental settings"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Music Education",
        requirementType: "general_ed",
        category: "Liberal Arts Core (LinC)",
        creditHoursRequired: 45,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core requirements",
        minGradeRequired: "C",
        specialNotes: "Emphasizes music history and cultural studies"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Music Education",
        requirementType: "major",
        category: "Music Performance and Theory",
        creditHoursRequired: 36,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Applied music, music theory, and ensemble participation",
        requiredCourses: ["MUSC201", "MUSC301"],
        minGradeRequired: "C",
        specialNotes: "Weekly private lessons and ensemble participation required. Senior recital."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Music Education",
        requirementType: "elective",
        category: "Music Electives",
        creditHoursRequired: 12,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Additional music courses or second instrument study",
        specialNotes: "Recommended: jazz studies, music technology, or music therapy"
      }
    ];

    // BA in Education - World Language Education (French/German/Spanish) (P-12)
    const baWorldLanguageEducationRequirements = [
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "World Language Education",
        requirementType: "core",
        category: "Education Foundation",
        creditHoursRequired: 21,
        clinicalHoursRequired: 125,
        sequenceOrder: 1,
        description: "Core education courses with field observations",
        requiredCourses: ["EDUC160", "EDUC130", "EDUC140.2", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "C",
        specialNotes: "Two-step admission process required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "World Language Education",
        requirementType: "major",
        category: "World Language Methods",
        creditHoursRequired: 12,
        clinicalHoursRequired: 80,
        sequenceOrder: 2,
        description: "Communicative language teaching and proficiency-based instruction",
        requiredCourses: ["EDUC326", "EDUC534", "EDUC626"],
        minGradeRequired: "C",
        specialNotes: "Native or near-native proficiency required. 80 hours in P-12 language classrooms."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "World Language Education",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Student teaching in elementary and secondary language classrooms",
        requiredCourses: ["EDUC375", "EDUC378"],
        minGradeRequired: "B",
        specialNotes: "Must demonstrate advanced proficiency (ACTFL Advanced Low or higher)"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "World Language Education",
        requirementType: "general_ed",
        category: "Liberal Arts Core (LinC)",
        creditHoursRequired: 42,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core requirements",
        minGradeRequired: "C",
        specialNotes: "International and cultural studies emphasis"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "World Language Education",
        requirementType: "major",
        category: "Target Language Proficiency",
        creditHoursRequired: 42,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Advanced language study and cultural competency",
        minGradeRequired: "C",
        specialNotes: "Choose French, German, or Spanish. Study abroad strongly encouraged."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "World Language Education",
        requirementType: "elective",
        category: "Language and Culture Electives",
        creditHoursRequired: 9,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Linguistics, second language acquisition, or cultural studies",
        specialNotes: "ESL/ELL methodology courses recommended"
      }
    ];

    // BA in Education - Special Education (PreK-12)
    const baSpecialEducationRequirements = [
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Special Education",
        requirementType: "core",
        category: "Education Foundation",
        creditHoursRequired: 21,
        clinicalHoursRequired: 125,
        sequenceOrder: 1,
        description: "Core education courses with field observations",
        requiredCourses: ["EDUC160", "EDUC130", "EDUC140.2", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "C",
        specialNotes: "Two-step admission process required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Special Education",
        requirementType: "major",
        category: "Special Education Core",
        creditHoursRequired: 24,
        clinicalHoursRequired: 120,
        sequenceOrder: 2,
        description: "Comprehensive special education identification, intervention, and inclusive practices",
        requiredCourses: ["EDUC534", "EDUC617", "EDUC618", "EDUC626"],
        minGradeRequired: "C",
        specialNotes: "120 hours in special education and inclusive settings. IEP development experience."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Special Education",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Student teaching in special education and inclusive classrooms",
        requiredCourses: ["EDUC375", "EDUC378"],
        minGradeRequired: "B",
        specialNotes: "Must complete placements across age ranges (PreK-12) and disability categories"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Special Education",
        requirementType: "general_ed",
        category: "Liberal Arts Core (LinC)",
        creditHoursRequired: 48,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core requirements",
        minGradeRequired: "C",
        specialNotes: "Psychology and human development emphasis"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Special Education",
        requirementType: "major",
        category: "Content Area Knowledge",
        creditHoursRequired: 18,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Academic content areas for special education instruction",
        requiredCourses: ["MATH301", "ENG201"],
        minGradeRequired: "C",
        specialNotes: "Must demonstrate competency in literacy and mathematics instruction"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Special Education",
        requirementType: "elective",
        category: "Special Populations Electives",
        creditHoursRequired: 5,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Specialized courses for specific disability areas",
        specialNotes: "Choose focus area: autism spectrum, learning disabilities, intellectual disabilities, or emotional support"
      }
    ];

    // BA in Education - Biology Education (7-12)
    const baBiologyEducationRequirements = [
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Biology Education",
        requirementType: "core",
        category: "Education Foundation",
        creditHoursRequired: 21,
        clinicalHoursRequired: 125,
        sequenceOrder: 1,
        description: "Core education courses with field observations",
        requiredCourses: ["EDUC160", "EDUC130", "EDUC140.2", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "C",
        specialNotes: "Two-step admission process required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Biology Education",
        requirementType: "major",
        category: "Science Education Methods",
        creditHoursRequired: 9,
        clinicalHoursRequired: 40,
        sequenceOrder: 2,
        description: "Inquiry-based science instruction and laboratory management",
        requiredCourses: ["EDUC323", "EDUC534", "EDUC626"],
        minGradeRequired: "C",
        specialNotes: "40 hours in secondary science classrooms. Safety protocols certification."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Biology Education",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Student teaching in secondary biology classrooms",
        requiredCourses: ["EDUC376", "EDUC378"],
        minGradeRequired: "B",
        specialNotes: "Praxis II Biology exam required for certification"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Biology Education",
        requirementType: "general_ed",
        category: "Liberal Arts Core (LinC)",
        creditHoursRequired: 42,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core requirements",
        minGradeRequired: "C",
        specialNotes: "Strong foundation in mathematics and physical sciences"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Biology Education",
        requirementType: "major",
        category: "Biology Content Knowledge",
        creditHoursRequired: 42,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Comprehensive biology curriculum including lab sciences",
        requiredCourses: ["BIO101", "BIOL103", "BIOL104", "CHEM108"],
        minGradeRequired: "C",
        specialNotes: "Must complete biology major requirements. Strong laboratory component."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Biology Education",
        requirementType: "elective",
        category: "Science Electives",
        creditHoursRequired: 6,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Additional science courses to broaden content knowledge",
        specialNotes: "Environmental science, anatomy, or chemistry courses recommended"
      }
    ];

    // BA in Education - English Education (7-12)
    const baEnglishEducationRequirements = [
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "English Education",
        requirementType: "core",
        category: "Education Foundation",
        creditHoursRequired: 21,
        clinicalHoursRequired: 125,
        sequenceOrder: 1,
        description: "Core education courses with field observations",
        requiredCourses: ["EDUC160", "EDUC130", "EDUC140.2", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "C",
        specialNotes: "Two-step admission process required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "English Education",
        requirementType: "major",
        category: "English Education Methods",
        creditHoursRequired: 9,
        clinicalHoursRequired: 40,
        sequenceOrder: 2,
        description: "Literature instruction and writing workshop model for secondary students",
        requiredCourses: ["EDUC324", "EDUC534", "EDUC626"],
        minGradeRequired: "C",
        specialNotes: "40 hours in secondary English classrooms. Writing portfolio development."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "English Education",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Student teaching in secondary English classrooms",
        requiredCourses: ["EDUC376", "EDUC378"],
        minGradeRequired: "B",
        specialNotes: "Praxis II English Language Arts exam required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "English Education",
        requirementType: "general_ed",
        category: "Liberal Arts Core (LinC)",
        creditHoursRequired: 42,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core requirements",
        minGradeRequired: "C",
        specialNotes: "Strong emphasis on literature, composition, and communication"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "English Education",
        requirementType: "major",
        category: "English Content Knowledge",
        creditHoursRequired: 42,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Comprehensive English curriculum including literature, composition, and linguistics",
        requiredCourses: ["ENG101", "ENG201", "ENG301"],
        minGradeRequired: "C",
        specialNotes: "Must complete English major requirements with young adult literature focus"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "English Education",
        requirementType: "elective",
        category: "English Electives",
        creditHoursRequired: 6,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Additional English courses to deepen content knowledge",
        specialNotes: "Creative writing, linguistics, or media literacy courses recommended"
      }
    ];

    // BA in Education - Mathematics Education (7-12)
    const baMathematicsEducationRequirements = [
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Mathematics Education",
        requirementType: "core",
        category: "Education Foundation",
        creditHoursRequired: 21,
        clinicalHoursRequired: 125,
        sequenceOrder: 1,
        description: "Core education courses with field observations",
        requiredCourses: ["EDUC160", "EDUC130", "EDUC140.2", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "C",
        specialNotes: "Two-step admission process required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Mathematics Education",
        requirementType: "major",
        category: "Mathematics Education Methods",
        creditHoursRequired: 9,
        clinicalHoursRequired: 40,
        sequenceOrder: 2,
        description: "Problem-based mathematics teaching and technology integration",
        requiredCourses: ["EDUC322", "EDUC534", "EDUC626"],
        minGradeRequired: "C",
        specialNotes: "40 hours in secondary mathematics classrooms. Graphing calculator and technology proficiency."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Mathematics Education",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Student teaching in secondary mathematics classrooms",
        requiredCourses: ["EDUC376", "EDUC378"],
        minGradeRequired: "B",
        specialNotes: "Praxis II Mathematics exam required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Mathematics Education",
        requirementType: "general_ed",
        category: "Liberal Arts Core (LinC)",
        creditHoursRequired: 39,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core requirements",
        minGradeRequired: "C",
        specialNotes: "Strong foundation in sciences and analytical thinking"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Mathematics Education",
        requirementType: "major",
        category: "Mathematics Content Knowledge",
        creditHoursRequired: 45,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Comprehensive mathematics curriculum through advanced topics",
        requiredCourses: ["MATH201", "MATH301", "MATH401"],
        minGradeRequired: "C",
        specialNotes: "Must complete calculus sequence and advanced mathematical concepts"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Mathematics Education",
        requirementType: "elective",
        category: "Mathematics Electives",
        creditHoursRequired: 6,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Advanced mathematics courses to deepen content knowledge",
        specialNotes: "Statistics, discrete mathematics, or mathematical modeling recommended"
      }
    ];

    // BA in Education - Social Studies Education (7-12)
    const baSocialStudiesEducationRequirements = [
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Social Studies Education",
        requirementType: "core",
        category: "Education Foundation",
        creditHoursRequired: 21,
        clinicalHoursRequired: 125,
        sequenceOrder: 1,
        description: "Core education courses with field observations",
        requiredCourses: ["EDUC160", "EDUC130", "EDUC140.2", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "C",
        specialNotes: "Two-step admission process required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Social Studies Education",
        requirementType: "major",
        category: "Social Studies Methods",
        creditHoursRequired: 9,
        clinicalHoursRequired: 40,
        sequenceOrder: 2,
        description: "Social studies pedagogy and civic engagement instruction",
        requiredCourses: ["EDUC325", "EDUC534", "EDUC626"],
        minGradeRequired: "C",
        specialNotes: "40 hours in secondary social studies classrooms. Primary source instruction methods."
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Social Studies Education",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Student teaching in secondary social studies classrooms",
        requiredCourses: ["EDUC376", "EDUC378"],
        minGradeRequired: "B",
        specialNotes: "Praxis II Social Studies exam required"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Social Studies Education",
        requirementType: "general_ed",
        category: "Liberal Arts Core (LinC)",
        creditHoursRequired: 42,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core requirements",
        minGradeRequired: "C",
        specialNotes: "Strong foundation in history, geography, and political science"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Social Studies Education",
        requirementType: "major",
        category: "Social Studies Content Knowledge",
        creditHoursRequired: 42,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Comprehensive social studies curriculum",
        requiredCourses: ["HIST201", "POLS101"],
        minGradeRequired: "C",
        specialNotes: "Must demonstrate competency in history, geography, civics, and economics"
      },
      {
        degreeLevel: "BA",
        major: "Education",
        concentration: "Social Studies Education",
        requirementType: "elective",
        category: "Social Studies Electives",
        creditHoursRequired: 6,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Additional social studies courses to broaden content knowledge",
        specialNotes: "Anthropology, sociology, economics, or international studies recommended"
      }
    ];

    // Master of Education (M.Ed.) in Curriculum & Instruction
    const medCurriculumInstructionRequirements = [
      {
        degreeLevel: "MA",
        major: "Education",
        concentration: "Curriculum & Instruction",
        requirementType: "core",
        category: "Research Foundation",
        creditHoursRequired: 9,
        clinicalHoursRequired: 0,
        sequenceOrder: 1,
        description: "Educational research methods and curriculum development",
        requiredCourses: ["EDUC500", "EDUC510", "EDUC540"],
        minGradeRequired: "B",
        specialNotes: "2-year online synchronous program for practicing teachers"
      },
      {
        degreeLevel: "MA",
        major: "Education",
        concentration: "Curriculum & Instruction",
        requirementType: "core",
        category: "Advanced Educational Theory",
        creditHoursRequired: 9,
        clinicalHoursRequired: 0,
        sequenceOrder: 2,
        description: "Advanced psychology, leadership, and multicultural education",
        requiredCourses: ["EDUC520", "EDUC530", "EDUC580"],
        minGradeRequired: "B",
        specialNotes: "Teaching experience required for enrollment"
      },
      {
        degreeLevel: "MA",
        major: "Education",
        concentration: "Curriculum & Instruction",
        requirementType: "major",
        category: "Specialization Electives",
        creditHoursRequired: 9,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Choose specialization area for focused study",
        requiredCourses: ["EDUC550"],
        minGradeRequired: "B",
        specialNotes: "Choose from: literacy education, STEM education, special education, or educational technology"
      },
      {
        degreeLevel: "MA",
        major: "Education",
        concentration: "Curriculum & Instruction",
        requirementType: "core",
        category: "Capstone Project",
        creditHoursRequired: 3,
        clinicalHoursRequired: 0,
        sequenceOrder: 4,
        description: "Master's project combining action research or curriculum development",
        requiredCourses: ["EDUC590"],
        minGradeRequired: "B",
        specialNotes: "Advisory committee approval required. Project implemented in current teaching position."
      }
    ];

    // Master of Arts in Teaching (MAT) - Alternative Certification
    const matRequirements = [
      {
        degreeLevel: "MA",
        major: "Education",
        concentration: "Teaching",
        requirementType: "core",
        category: "Education Foundations",
        creditHoursRequired: 18,
        clinicalHoursRequired: 100,
        sequenceOrder: 1,
        description: "Essential education courses for initial teacher preparation",
        requiredCourses: ["EDUC130", "EDUC160", "EDUC244", "EDUC260", "EDUC360", "EDUC365"],
        minGradeRequired: "B",
        specialNotes: "For career changers seeking initial teaching certification. Background check required."
      },
      {
        degreeLevel: "MA",
        major: "Education",
        concentration: "Teaching",
        requirementType: "major",
        category: "Subject-Specific Methods",
        creditHoursRequired: 6,
        clinicalHoursRequired: 40,
        sequenceOrder: 2,
        description: "Teaching methods specific to certification area",
        minGradeRequired: "B",
        specialNotes: "Varies by certification area. Elementary, secondary, or special education focus."
      },
      {
        degreeLevel: "MA",
        major: "Education",
        concentration: "Teaching",
        requirementType: "practicum",
        category: "Student Teaching",
        creditHoursRequired: 12,
        clinicalHoursRequired: 600,
        sequenceOrder: 4,
        description: "Full-semester supervised teaching experience",
        requiredCourses: ["EDUC375", "EDUC377"],
        alternativeCourses: ["EDUC376", "EDUC378"],
        minGradeRequired: "B",
        specialNotes: "Full-time commitment. Portfolio submission and Praxis exams required."
      },
      {
        degreeLevel: "MA",
        major: "Education",
        concentration: "Teaching",
        requirementType: "core",
        category: "Graduate Capstone",
        creditHoursRequired: 3,
        clinicalHoursRequired: 0,
        sequenceOrder: 4,
        description: "Portfolio development and certification preparation",
        requiredCourses: ["EDUC595"],
        minGradeRequired: "B",
        specialNotes: "Comprehensive portfolio demonstrating teaching competencies"
      },
      {
        degreeLevel: "MA",
        major: "Education",
        concentration: "Teaching",
        requirementType: "elective",
        category: "Content/Pedagogy Electives",
        creditHoursRequired: 6,
        clinicalHoursRequired: 0,
        sequenceOrder: 3,
        description: "Additional courses in content area or educational specialization",
        minGradeRequired: "B",
        specialNotes: "Course selection depends on certification area and prior academic background"
      }
    ];

    // PHASE 2: Comprehensive Degree Requirements for All Academic Programs
    
    // PHASE 2A: Business & Economics Department Degree Requirements
    
    // Accounting (BA) Degree Requirements - CPA Preparation Track
    const accountingBARequirements = [
      // Liberal Arts Core (LinC Program)
      { 
        degreeLevel: "BA", 
        major: "Accounting", 
        requirementType: "general_ed", 
        category: "Liberal Arts Core (LinC)", 
        creditHoursRequired: 60, 
        sequenceOrder: 1,
        description: "Moravian University's Liberal Arts Core curriculum including writing, mathematics, sciences, and humanities", 
        requiredCourses: ["ENG101", "ENG102", "MATH110", "PHIL101", "RELI101", "HIST101", "POLS201", "STAT240"],
        minGradeRequired: "D",
        specialNotes: "Core liberal arts foundation required for all BA degrees"
      },
      
      // Business Foundation Requirements  
      { 
        degreeLevel: "BA", 
        major: "Accounting", 
        requirementType: "core", 
        category: "Business Foundation", 
        creditHoursRequired: 21, 
        sequenceOrder: 2,
        description: "Core business courses required for all business majors", 
        requiredCourses: ["BUS100", "BUS200", "BUS320", "BUS400", "ECON201", "ECON202", "MKT201"],
        minGradeRequired: "C",
        specialNotes: "Foundation courses for business curriculum"
      },
      
      // Accounting Major Requirements
      { 
        degreeLevel: "BA", 
        major: "Accounting", 
        requirementType: "major", 
        category: "Accounting Core", 
        creditHoursRequired: 27, 
        sequenceOrder: 3,
        description: "Core accounting courses leading to CPA preparation", 
        requiredCourses: ["ACCT201", "ACCT202", "ACCT301", "ACCT302", "ACCT305", "ACCT401", "ACCT402", "ACCT410", "ACCT415"],
        minGradeRequired: "C",
        specialNotes: "150 credit hours required for CPA eligibility - consider MBA or additional courses"
      },
      
      // Supporting Business Courses
      { 
        degreeLevel: "BA", 
        major: "Accounting", 
        requirementType: "major", 
        category: "Business Support", 
        creditHoursRequired: 15, 
        sequenceOrder: 4,
        description: "Supporting business disciplines for accounting majors", 
        requiredCourses: ["FIN301", "MGT301", "CIS201", "BUS330", "BLAW301"],
        minGradeRequired: "C",
        specialNotes: "Enhances understanding of business environment for accountants"
      },
      
      // Free Electives
      { 
        degreeLevel: "BA", 
        major: "Accounting", 
        requirementType: "elective", 
        category: "Free Electives", 
        creditHoursRequired: 9, 
        sequenceOrder: 1,
        description: "Additional courses to reach 120 minimum credits", 
        specialNotes: "May be used for minor, double major, or CPA preparation courses"
      }
    ];

    // Economics (BA) Degree Requirements
    const economicsBARequirements = [
      // Liberal Arts Core (LinC Program)
      { 
        degreeLevel: "BA", 
        major: "Economics", 
        requirementType: "general_ed", 
        category: "Liberal Arts Core (LinC)", 
        creditHoursRequired: 60, 
        sequenceOrder: 1,
        description: "Liberal arts foundation with emphasis on social sciences and quantitative reasoning", 
        requiredCourses: ["ENG101", "ENG102", "MATH115", "MATH201", "PHIL101", "HIST101", "POLS201", "SOCI101"],
        minGradeRequired: "D",
        specialNotes: "Strong mathematics foundation required for economics"
      },
      
      // Economics Core Requirements
      { 
        degreeLevel: "BA", 
        major: "Economics", 
        requirementType: "major", 
        category: "Economics Foundation", 
        creditHoursRequired: 18, 
        sequenceOrder: 2,
        description: "Core economic theory and analytical methods", 
        requiredCourses: ["ECON201", "ECON202", "ECON301", "ECON302", "ECON310", "STAT240"],
        minGradeRequired: "C",
        specialNotes: "Foundation courses in micro and macroeconomic theory"
      },
      
      // Advanced Economics & Policy
      { 
        degreeLevel: "BA", 
        major: "Economics", 
        requirementType: "major", 
        category: "Applied Economics", 
        creditHoursRequired: 15, 
        sequenceOrder: 3,
        description: "Applied economics, policy analysis, and research methods", 
        requiredCourses: ["ECON315", "ECON320", "ECON410", "ECON415", "ECON490"],
        minGradeRequired: "C",
        specialNotes: "Senior capstone project required for graduation"
      },
      
      // Quantitative Methods Support
      { 
        degreeLevel: "BA", 
        major: "Economics", 
        requirementType: "major", 
        category: "Quantitative Methods", 
        creditHoursRequired: 9, 
        sequenceOrder: 2,
        description: "Mathematical and statistical tools for economic analysis", 
        requiredCourses: ["MATH202", "STAT340", "CIS201"],
        minGradeRequired: "C",
        specialNotes: "Essential analytical tools for economists"
      },
      
      // Business Context
      { 
        degreeLevel: "BA", 
        major: "Economics", 
        requirementType: "elective", 
        category: "Business Foundation", 
        creditHoursRequired: 9, 
        sequenceOrder: 3,
        description: "Business context for applied economics", 
        requiredCourses: ["BUS100", "ACCT201", "FIN301"],
        specialNotes: "Provides business applications for economic theory"
      },
      
      // Free Electives
      { 
        degreeLevel: "BA", 
        major: "Economics", 
        requirementType: "elective", 
        category: "Free Electives", 
        creditHoursRequired: 9, 
        sequenceOrder: 1,
        description: "Additional courses for specialization", 
        specialNotes: "Recommended: additional mathematics, political science, or international studies"
      }
    ];

    // Marketing Analytics (BA) Degree Requirements  
    const marketingAnalyticsBARequirements = [
      // Liberal Arts Core (LinC Program)
      { 
        degreeLevel: "BA", 
        major: "Marketing Analytics", 
        requirementType: "general_ed", 
        category: "Liberal Arts Core (LinC)", 
        creditHoursRequired: 60, 
        sequenceOrder: 1,
        description: "Liberal arts core with emphasis on quantitative reasoning and communication", 
        requiredCourses: ["ENG101", "ENG102", "MATH110", "MATH115", "PHIL101", "PSYC101", "SOCI101"],
        minGradeRequired: "D",
        specialNotes: "Psychology and sociology provide consumer behavior foundation"
      },
      
      // Business Foundation
      { 
        degreeLevel: "BA", 
        major: "Marketing Analytics", 
        requirementType: "core", 
        category: "Business Foundation", 
        creditHoursRequired: 21, 
        sequenceOrder: 2,
        description: "Essential business knowledge for marketing professionals", 
        requiredCourses: ["BUS100", "BUS200", "ACCT201", "ECON201", "ECON202", "MGT301", "FIN301"],
        minGradeRequired: "C",
        specialNotes: "Business context for marketing decisions"
      },
      
      // Marketing Core
      { 
        degreeLevel: "BA", 
        major: "Marketing Analytics", 
        requirementType: "major", 
        category: "Marketing Foundation", 
        creditHoursRequired: 15, 
        sequenceOrder: 3,
        description: "Core marketing principles and consumer behavior", 
        requiredCourses: ["MKT201", "MKT301", "MKT310", "MKT320", "MKT401"],
        minGradeRequired: "C",
        specialNotes: "Foundation in marketing theory and practice"
      },
      
      // Analytics & Data Science Specialization
      { 
        degreeLevel: "BA", 
        major: "Marketing Analytics", 
        requirementType: "major", 
        category: "Analytics Specialization", 
        creditHoursRequired: 18, 
        sequenceOrder: 4,
        description: "Data analysis, digital marketing, and marketing research", 
        requiredCourses: ["STAT240", "STAT340", "CIS201", "MKT350", "MKT360", "MKT490"],
        minGradeRequired: "C",
        specialNotes: "Data-driven approach to marketing decisions and measurement"
      },
      
      // Free Electives
      { 
        degreeLevel: "BA", 
        major: "Marketing Analytics", 
        requirementType: "elective", 
        category: "Free Electives", 
        creditHoursRequired: 6, 
        sequenceOrder: 1,
        description: "Additional courses for specialization", 
        specialNotes: "Recommended: additional computer science, psychology, or business courses"
      }
    ];

    // Marketing Management (BA) Degree Requirements
    const marketingManagementBARequirements = [
      // Liberal Arts Core (LinC Program)
      { 
        degreeLevel: "BA", 
        major: "Marketing Management", 
        requirementType: "general_ed", 
        category: "Liberal Arts Core (LinC)", 
        creditHoursRequired: 60, 
        sequenceOrder: 1,
        description: "Liberal arts foundation with communication and social science emphasis", 
        requiredCourses: ["ENG101", "ENG102", "MATH110", "PHIL101", "PSYC101", "SOCI101", "HIST101"],
        minGradeRequired: "D",
        specialNotes: "Strong communication skills essential for marketing management"
      },
      
      // Business Foundation
      { 
        degreeLevel: "BA", 
        major: "Marketing Management", 
        requirementType: "core", 
        category: "Business Foundation", 
        creditHoursRequired: 21, 
        sequenceOrder: 2,
        description: "Business fundamentals for marketing managers", 
        requiredCourses: ["BUS100", "BUS200", "ACCT201", "ECON201", "ECON202", "MGT301", "FIN301"],
        minGradeRequired: "C",
        specialNotes: "Business context for strategic marketing decisions"
      },
      
      // Marketing Core
      { 
        degreeLevel: "BA", 
        major: "Marketing Management", 
        requirementType: "major", 
        category: "Marketing Foundation", 
        creditHoursRequired: 15, 
        sequenceOrder: 3,
        description: "Core marketing principles and strategy", 
        requiredCourses: ["MKT201", "MKT301", "MKT310", "MKT330", "MKT401"],
        minGradeRequired: "C",
        specialNotes: "Strategic marketing and brand management focus"
      },
      
      // Management & Strategy Specialization
      { 
        degreeLevel: "BA", 
        major: "Marketing Management", 
        requirementType: "major", 
        category: "Management Specialization", 
        creditHoursRequired: 18, 
        sequenceOrder: 4,
        description: "Marketing management, strategy, and leadership", 
        requiredCourses: ["MKT340", "MGT310", "BUS330", "BUS320", "BUS400", "MKT490"],
        minGradeRequired: "C",
        specialNotes: "Prepares for marketing leadership and management roles"
      },
      
      // Free Electives
      { 
        degreeLevel: "BA", 
        major: "Marketing Management", 
        requirementType: "elective", 
        category: "Free Electives", 
        creditHoursRequired: 6, 
        sequenceOrder: 1,
        description: "Additional courses for specialization or breadth", 
        specialNotes: "May include international business, entrepreneurship, or communications courses"
      }
    ];

    // Combine all requirements
    const allRequirements = [
      ...baBusinessRequirements,
      ...artDegreeRequirements,
      ...englishDegreeRequirements,
      ...frenchDegreeRequirements,
      ...historyDegreeRequirements,
      ...musicDegreeRequirements,
      ...biologyDegreeRequirements,
      ...mathematicsDegreeRequirements,
      ...environmentalStudiesDegreeRequirements,
      ...mbaRequirements, 
      ...csRequirements, 
      ...psychRequirements, 
      ...bsnRequirements, 
      ...bsnAcceleratedRequirements, 
      ...rnToBsnRequirements, 
      ...hsPreAthleticTrainingRequirements, 
      ...hsPrePhysicalTherapyRequirements, 
      ...hsPreOccupationalTherapyRequirements, 
      ...hsCommunicationSciencesRequirements, 
      ...baEducationEarlyChildhoodRequirements, 
      ...baEducationMiddleLevelRequirements, 
      ...baEducationSecondaryRequirements, 
      ...baArtEducationRequirements, 
      ...baMusicEducationRequirements, 
      ...baWorldLanguageEducationRequirements, 
      ...baSpecialEducationRequirements, 
      ...baBiologyEducationRequirements, 
      ...baEnglishEducationRequirements, 
      ...baMathematicsEducationRequirements, 
      ...baSocialStudiesEducationRequirements, 
      ...medCurriculumInstructionRequirements, 
      ...matRequirements,
      // PHASE 2A: Business & Economics Degree Requirements
      ...accountingBARequirements,
      ...economicsBARequirements,
      ...marketingAnalyticsBARequirements,
      ...marketingManagementBARequirements
    ];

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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: expectedStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: sampleStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: excellentStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: achieverStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: nursingStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: acceleratedStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: rnToBsnStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: healthSciencesAthTrainingId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: healthSciencesPhysTherapyId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: healthSciencesOccTherapyId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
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
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: healthSciencesCommunicationId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
    });

    // Moravian University Teacher Education Students - Comprehensive Testing Across All Certification Tracks

    // Pre-Admission Early Childhood Education Student (Sophomore, working toward Step 1 admission)
    const preAdmissionEarlyChildhoodId = randomUUID();
    this.students.set(preAdmissionEarlyChildhoodId, {
      id: preAdmissionEarlyChildhoodId,
      firstName: "Madison",
      lastName: "Parker",
      email: "madison.parker@moravian.edu",
      studentId: "EDUC001",
      degreeLevel: "BA",
      major: "Education", 
      concentration: "Early Childhood Education",
      enrollmentYear: 2023,
      expectedGraduation: "Spring 2027",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "2.85", // Working toward 3.0 GPA for Step 1 admission
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: preAdmissionEarlyChildhoodId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
    });

    // Post-Admission Middle Level Education Student (Junior, strong performer in education sequence)
    const postAdmissionMiddleLevelId = randomUUID();
    this.students.set(postAdmissionMiddleLevelId, {
      id: postAdmissionMiddleLevelId,
      firstName: "Cameron",
      lastName: "Washington",
      email: "cameron.washington@moravian.edu",
      studentId: "EDUC002",
      degreeLevel: "BA",
      major: "Education", 
      concentration: "Middle Level Education",
      enrollmentYear: 2022,
      expectedGraduation: "Spring 2026",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.42", // Strong student admitted to program
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: postAdmissionMiddleLevelId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
    });

    // Student Teaching Secondary Mathematics Education Student (Senior in practicum)
    const studentTeachingMathId = randomUUID();
    this.students.set(studentTeachingMathId, {
      id: studentTeachingMathId,
      firstName: "Jordan",
      lastName: "Chen",
      email: "jordan.chen@moravian.edu",
      studentId: "EDUC003",
      degreeLevel: "BA",
      major: "Education", 
      concentration: "Mathematics Education",
      enrollmentYear: 2021,
      expectedGraduation: "Spring 2025",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.67", // Excellent student teacher
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: studentTeachingMathId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
    });

    // Art Education Student (Junior, P-12 certification track)
    const artEducationStudentId = randomUUID();
    this.students.set(artEducationStudentId, {
      id: artEducationStudentId,
      firstName: "Riley",
      lastName: "Martinez",
      email: "riley.martinez@moravian.edu",
      studentId: "EDUC004",
      degreeLevel: "BA",
      major: "Education", 
      concentration: "Art Education",
      enrollmentYear: 2022,
      expectedGraduation: "Spring 2026",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.55", // Strong visual arts and education student
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: artEducationStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
    });

    // Music Education Student (Senior, preparing for student teaching)
    const musicEducationStudentId = randomUUID();
    this.students.set(musicEducationStudentId, {
      id: musicEducationStudentId,
      firstName: "Alex",
      lastName: "Thompson",
      email: "alex.thompson@moravian.edu",
      studentId: "EDUC005",
      degreeLevel: "BA",
      major: "Education", 
      concentration: "Music Education",
      enrollmentYear: 2021,
      expectedGraduation: "Spring 2025",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.73", // Talented musician and educator
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: musicEducationStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
    });

    // Special Education Student (Junior, dual certification focus)
    const specialEducationStudentId = randomUUID();
    this.students.set(specialEducationStudentId, {
      id: specialEducationStudentId,
      firstName: "Taylor",
      lastName: "Garcia",
      email: "taylor.garcia@moravian.edu",
      studentId: "EDUC006",
      degreeLevel: "BA",
      major: "Education", 
      concentration: "Special Education",
      enrollmentYear: 2022,
      expectedGraduation: "Spring 2026",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.61", // Strong special education candidate
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: specialEducationStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
    });

    // Spanish Education Student (Senior, preparing for certification)
    const spanishEducationStudentId = randomUUID();
    this.students.set(spanishEducationStudentId, {
      id: spanishEducationStudentId,
      firstName: "Isabella",
      lastName: "Rodriguez",
      email: "isabella.rodriguez@moravian.edu",
      studentId: "EDUC007",
      degreeLevel: "BA",
      major: "Education", 
      concentration: "World Language Education",
      enrollmentYear: 2021,
      expectedGraduation: "Spring 2025",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.79", // Native speaker with strong pedagogical skills
      createdAt: new Date()
    });

    // Biology Education Student (Junior, future science teacher)
    const biologyEducationStudentId = randomUUID();
    this.students.set(biologyEducationStudentId, {
      id: biologyEducationStudentId,
      firstName: "Morgan",
      lastName: "Johnson",
      email: "morgan.johnson@moravian.edu",
      studentId: "EDUC008",
      degreeLevel: "BA",
      major: "Education", 
      concentration: "Biology Education",
      enrollmentYear: 2022,
      expectedGraduation: "Spring 2026",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.48", // Strong science background with education passion
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: "math-science-edu-001",
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
    });

    // English Education Student (Senior, literature focus)
    const englishEducationStudentId = randomUUID();
    this.students.set(englishEducationStudentId, {
      id: englishEducationStudentId,
      firstName: "Avery",
      lastName: "Miller",
      email: "avery.miller@moravian.edu",
      studentId: "EDUC009",
      degreeLevel: "BA",
      major: "Education", 
      concentration: "English Education",
      enrollmentYear: 2021,
      expectedGraduation: "Spring 2025",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.82", // Exceptional writer and future English teacher
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: englishEducationStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
    });

    // Social Studies Education Student (Junior, civics focus)
    const socialStudiesEducationStudentId = randomUUID();
    this.students.set(socialStudiesEducationStudentId, {
      id: socialStudiesEducationStudentId,
      firstName: "Dakota",
      lastName: "Williams",
      email: "dakota.williams@moravian.edu",
      studentId: "EDUC010",
      degreeLevel: "BA",
      major: "Education", 
      concentration: "Social Studies Education",
      enrollmentYear: 2022,
      expectedGraduation: "Spring 2026",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.56", // Passionate about history and civic engagement
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: socialStudiesEducationStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
    });

    // Master of Education (M.Ed.) Student - Practicing Teacher
    const medStudentId = randomUUID();
    this.students.set(medStudentId, {
      id: medStudentId,
      firstName: "Sarah",
      lastName: "Davis",
      email: "sarah.davis@moravian.edu",
      studentId: "MEDUC001",
      degreeLevel: "MA",
      major: "Education", 
      concentration: "Curriculum & Instruction",
      enrollmentYear: 2024,
      expectedGraduation: "Summer 2026",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.91", // Experienced teacher pursuing advanced degree
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: medStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
    });

    // Master of Arts in Teaching (MAT) Student - Career Changer
    const matStudentId = randomUUID();
    this.students.set(matStudentId, {
      id: matStudentId,
      firstName: "Michael",
      lastName: "Anderson",
      email: "michael.anderson@moravian.edu",
      studentId: "MAT001",
      degreeLevel: "MA",
      major: "Education", 
      concentration: "Teaching",
      enrollmentYear: 2024,
      expectedGraduation: "Spring 2026",
      academicStatus: "active",
      academicSystem: "semester",
      preferredCreditSystem: "credit_hours",
      gpa: "3.71", // Career changer from business to teaching
      createdAt: new Date(),
      updatedAt: new Date(),
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
      userId: matStudentId,
      catalogYear: "2024-2025",
      currentProgramId: null,
      assignedAdvisorId: null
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
          transferCredit: false,
          originalCreditValue: course.creditValue,
          originalCreditSystem: "credit_hours",
          clinicalHoursCompleted: 0,
          clinicalSite: null,
          preceptor: null,
          clinicalEvaluation: null,
          practiceHours: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
          // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
          transferInstitution: null,
          enrolledBy: null,
          instructorId: null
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
          transferCredit: false,
          originalCreditValue: course.creditValue,
          originalCreditSystem: "credit_hours",
          clinicalHoursCompleted: 0,
          clinicalSite: null,
          preceptor: null,
          clinicalEvaluation: null,
          practiceHours: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
          // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
          transferInstitution: null,
          enrolledBy: null,
          instructorId: null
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
          transferCredit: false,
          originalCreditValue: course.creditValue,
          originalCreditSystem: "credit_hours",
          clinicalHoursCompleted: courseEnrollment.clinicalHours || 0,
          clinicalSite: courseEnrollment.site || null,
          preceptor: courseEnrollment.preceptor || null,
          clinicalEvaluation: courseEnrollment.clinicalHours > 0 ? "Satisfactory" : null,
          practiceHours: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
          // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant",
          transferInstitution: null,
          enrolledBy: null,
          instructorId: null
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
          transferCredit: false,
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
          transferCredit: false,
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
          transferCredit: false,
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
        isActive: true,
        tenantId: req.tenantId || "default-tenant",
        catalogYear: req.catalogYear || "2024-2025"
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
      targetRequirements,
      authContext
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
    targetRequirements: DegreeRequirement[],
    authContext: AuthContext
  ): Promise<CreditOverlap[]> {
    const overlaps: CreditOverlap[] = [];

    for (const enrollment of enrollments) {
      if (enrollment.status !== "completed") continue;

      const course = await this.getCourse(enrollment.courseId, authContext);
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
            isActive: true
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
      isActive: insertAchievement.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: insertAchievement.tenantId || "default-tenant"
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

  async getStudentAchievementsWithStatus(studentId: string, authContext: AuthContext): Promise<AchievementWithStatus[]> {
    const allAchievements = await this.getAllAchievements();
    const studentAchievements = await this.getStudentAchievements(studentId);
    const progress = await this.calculateStudentProgress(studentId, authContext);
    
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
      const student = await this.getStudent(gamification.studentId, {
        userId: 'system',
        tenantId: gamification.tenantId || 'mock-university-tenant',
        role: 'system',
        permissions: []
      });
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
    const student = await this.getStudent(studentId, {
      userId: 'system',
      tenantId: 'mock-university-tenant',
      role: 'system',
      permissions: []
    });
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
      const course = await this.getCourse(enrollment.courseId, authContext);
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
      studentId: studentId,
      tenantId: student.tenantId || "default-tenant",
      lastUpdated: new Date().toISOString(),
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
      offering => offering.courseId === courseId && offering.isActive
    );
  }

  async getAllCourseOfferings(filters?: CourseOfferingFilters): Promise<CourseOffering[]> {
    let offerings = Array.from(this.courseOfferings.values());
    
    if (filters?.availableOnly) {
      offerings = offerings.filter(o => o.isActive);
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
      isActive: insertOffering.isActive ?? true,
      notes: insertOffering.notes || null,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: insertOffering.tenantId || "default-tenant",
      instructorId: insertOffering.instructorId || null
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
        if (offering.isActive) {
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
  async computeRemainingRequirements(studentId: string, authContext?: AuthContext): Promise<RemainingRequirement[]> {
    const student = await this.getStudent(studentId, authContext || {
      userId: 'system',
      tenantId: 'mock-university-tenant',
      role: 'system',
      permissions: []
    });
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
            const course = await this.getCourse(enrollment.courseId, authContext);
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
  async optimizePlan(request: PlanRequest, authContext?: AuthContext): Promise<PlanResult> {
    const requestId = randomUUID();
    
    // Ensure we have a valid authContext for all operations
    const safeAuthContext = authContext || { 
      userId: 'dev-user-001', 
      tenantId: 'mock-university-tenant', 
      role: 'student', 
      permissions: [] 
    };
    
    // Get student and current progress
    const student = await this.getStudent(request.studentId, safeAuthContext);
    if (!student) {
      throw new Error("Student not found");
    }
    
    const currentProgress = await this.calculateStudentProgress(request.studentId, safeAuthContext);
    const remainingRequirements = await this.computeRemainingRequirements(request.studentId, safeAuthContext);
    
    // Get all remaining courses needed
    const remainingCourseIds = await this.getRemainingCourseIds(request.studentId, remainingRequirements);
    
    // Build prerequisite graph
    const prereqGraph = await this.buildPrerequisiteGraph(remainingCourseIds, safeAuthContext);
    
    // Generate academic terms based on preferences
    const startYear = new Date().getFullYear();
    const terms = getAcademicTerms(student.academicSystem as AcademicSystem, startYear, startYear + 6);
    
    // Generate scenarios
    const scenarios = {
      early: await this.generateScenario(request, "early", remainingCourseIds, prereqGraph, terms, safeAuthContext),
      on_time: await this.generateScenario(request, "on_time", remainingCourseIds, prereqGraph, terms, safeAuthContext),
      part_time: await this.generateScenario(request, "part_time", remainingCourseIds, prereqGraph, terms, safeAuthContext)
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
    terms: AcademicTerm[],
    authContext: AuthContext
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
        const course = await this.getCourse(courseId, authContext);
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
    return offerings.some(offering => offering.seasons.includes(season) && offering.isActive);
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

  async validatePlan(studentId: string, terms: PlannedTerm[], authContext: AuthContext): Promise<PlanValidationResult> {
    const warnings: any[] = [];
    let prerequisiteViolations = 0;
    let creditLoadViolations = 0;
    
    // Build prerequisite tracking
    const completedCourses = new Set<string>();
    const student = await this.getStudent(studentId, {
      userId: 'system',
      tenantId: 'mock-university-tenant',
      role: 'system',
      permissions: []
    });
    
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
        const courseData = await this.getCourse(course.courseId, authContext);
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
  async buildPrerequisiteGraph(courseIds: string[], authContext: AuthContext): Promise<Map<string, PrerequisiteNode>> {
    const graph = new Map<string, PrerequisiteNode>();
    
    for (const courseId of courseIds) {
      const course = await this.getCourse(courseId, authContext);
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
      if (!offering.isActive) continue;
      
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

  // ==============================
  // WORKSHEET ANALYSIS METHODS
  // ==============================

  // Worksheet Uploads
  async createWorksheetUpload(upload: InsertWorksheetUpload): Promise<WorksheetUpload> {
    const id = randomUUID();
    const worksheetUpload: WorksheetUpload = {
      ...upload,
      id,
      uploadedAt: new Date(),
      extractedText: upload.extractedText || null,
      worksheetType: upload.worksheetType || null,
      catalogYear: upload.catalogYear || null,
      institutionName: upload.institutionName || null,
      processingStatus: upload.processingStatus || "pending",
      processingError: upload.processingError || null,
      metadata: upload.metadata || null
    };
    this.worksheetUploads.set(id, worksheetUpload);
    return worksheetUpload;
  }

  async getWorksheetUpload(id: string): Promise<WorksheetUpload | undefined> {
    return this.worksheetUploads.get(id);
  }

  async getWorksheetUploads(studentId: string): Promise<WorksheetUpload[]> {
    return Array.from(this.worksheetUploads.values()).filter(
      upload => upload.studentId === studentId
    );
  }

  async updateWorksheetUpload(id: string, updates: Partial<InsertWorksheetUpload>): Promise<WorksheetUpload | undefined> {
    const existing = this.worksheetUploads.get(id);
    if (!existing) return undefined;

    const updated: WorksheetUpload = { ...existing, ...updates };
    this.worksheetUploads.set(id, updated);
    return updated;
  }

  // Worksheet Analyses
  async createWorksheetAnalysis(analysis: InsertWorksheetAnalysis): Promise<WorksheetAnalysis> {
    const id = randomUUID();
    const worksheetAnalysis: WorksheetAnalysis = {
      ...analysis,
      id,
      analyzedAt: new Date(),
      updatedAt: new Date(),
      parsedStudentInfo: analysis.parsedStudentInfo || null,
      parsedRequirements: analysis.parsedRequirements || null,
      parsedCourses: analysis.parsedCourses || null,
      parsedProgress: analysis.parsedProgress || null,
      creditAnalysis: analysis.creditAnalysis || null,
      transferCredits: analysis.transferCredits || null,
      waiversSubstitutions: analysis.waiversSubstitutions || null,
      validationResults: analysis.validationResults || null,
      mappingResults: analysis.mappingResults || null,
      confidenceScore: analysis.confidenceScore || "0",
      reviewRequired: analysis.reviewRequired || 0,
      reviewNotes: analysis.reviewNotes || null
    };
    this.worksheetAnalyses.set(id, worksheetAnalysis);
    return worksheetAnalysis;
  }

  async getWorksheetAnalysis(id: string): Promise<WorksheetAnalysis | undefined> {
    return this.worksheetAnalyses.get(id);
  }

  async getWorksheetAnalysesByStudent(studentId: string): Promise<WorksheetAnalysis[]> {
    return Array.from(this.worksheetAnalyses.values()).filter(
      analysis => analysis.studentId === studentId
    );
  }

  async updateWorksheetAnalysis(id: string, updates: Partial<InsertWorksheetAnalysis>): Promise<WorksheetAnalysis | undefined> {
    const existing = this.worksheetAnalyses.get(id);
    if (!existing) return undefined;

    const updated: WorksheetAnalysis = { 
      ...existing, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.worksheetAnalyses.set(id, updated);
    return updated;
  }

  async processWorksheetAnalysis(
    upload: WorksheetUpload, 
    parsedData: ParsedWorksheetData, 
    request: WorksheetUploadRequest
  ): Promise<WorksheetAnalysisResult> {
    // Create analysis record
    const analysis = await this.createWorksheetAnalysis({
      worksheetUploadId: upload.id,
      studentId: request.studentId,
      parsedStudentInfo: parsedData.studentInfo,
      parsedRequirements: parsedData.requirements,
      parsedCourses: parsedData.courses,
      parsedProgress: parsedData.progressSummary,
      creditAnalysis: this.analyzeCreditHours(parsedData),
      transferCredits: parsedData.transferCredits,
      waiversSubstitutions: parsedData.overrides,
      validationResults: await this.validateParsedData(parsedData, request),
      mappingResults: await this.mapCoursesToCatalog(parsedData.courses),
      confidenceScore: upload.metadata?.confidence?.toString() || "0.5",
      reviewRequired: this.requiresReview(parsedData) ? 1 : 0
    });

    // Map courses to catalog
    const mappedCourses = await this.mapCoursesToCatalogDetailed(parsedData.courses);

    // Create requirement overrides
    const identifiedOverrides: RequirementOverride[] = [];
    for (const override of parsedData.overrides) {
      const createdOverride = await this.createRequirementOverride({
        studentId: request.studentId,
        worksheetAnalysisId: analysis.id,
        requirementType: "course_substitution",
        originalRequirement: override.originalRequirement,
        substituteRequirement: override.substituteRequirement,
        overrideType: override.type,
        overrideReason: override.reason,
        approvedBy: override.approved ? "System Import" : null,
        approvalDate: override.approved ? new Date() : null,
        effectiveDate: new Date(),
        isActive: !!override.approved,
        notes: override.notes,
        sourceDocument: upload.fileName
      });
      identifiedOverrides.push(createdOverride);
    }

    // Generate validation issues and recommendations
    const validationIssues = this.generateValidationIssues(parsedData, mappedCourses);
    const recommendations = this.generateRecommendations(parsedData, mappedCourses);

    // Calculate integration summary
    const integrationSummary = {
      coursesIdentified: parsedData.courses.length,
      coursesMatched: mappedCourses.filter(c => c.course).length,
      transferCreditsFound: parsedData.transferCredits.length,
      overridesDetected: parsedData.overrides.length,
      requiresReview: analysis.reviewRequired === 1
    };

    return {
      worksheetUpload: upload,
      analysis,
      mappedCourses,
      identifiedOverrides,
      validationIssues,
      recommendations,
      integrationSummary
    };
  }

  // Requirement Overrides
  async createRequirementOverride(override: InsertRequirementOverride): Promise<RequirementOverride> {
    const id = randomUUID();
    const requirementOverride: RequirementOverride = {
      ...override,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      worksheetAnalysisId: override.worksheetAnalysisId || null,
      substituteRequirement: override.substituteRequirement || null,
      overrideReason: override.overrideReason || null,
      approvedBy: override.approvedBy || null,
      approvalDate: override.approvalDate || null,
      effectiveDate: override.effectiveDate || null,
      expirationDate: override.expirationDate || null,
      creditValue: override.creditValue || null,
      isActive: override.isActive ?? true,
      notes: override.notes || null,
      sourceDocument: override.sourceDocument || null
    };
    this.requirementOverrides.set(id, requirementOverride);
    return requirementOverride;
  }

  async getRequirementOverride(id: string): Promise<RequirementOverride | undefined> {
    return this.requirementOverrides.get(id);
  }

  async getRequirementOverridesByStudent(studentId: string): Promise<RequirementOverride[]> {
    return Array.from(this.requirementOverrides.values()).filter(
      override => override.studentId === studentId
    );
  }

  async getRequirementOverridesByWorksheet(worksheetAnalysisId: string): Promise<RequirementOverride[]> {
    return Array.from(this.requirementOverrides.values()).filter(
      override => override.worksheetAnalysisId === worksheetAnalysisId
    );
  }

  async updateRequirementOverride(id: string, updates: Partial<InsertRequirementOverride>): Promise<RequirementOverride | undefined> {
    const existing = this.requirementOverrides.get(id);
    if (!existing) return undefined;

    const updated: RequirementOverride = { 
      ...existing, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.requirementOverrides.set(id, updated);
    return updated;
  }

  async approveRequirementOverrides(overrideIds: string[], approvedBy: string): Promise<RequirementOverride[]> {
    const approved: RequirementOverride[] = [];
    const approvalDate = new Date();

    for (const overrideId of overrideIds) {
      const updated = await this.updateRequirementOverride(overrideId, {
        approvedBy,
        approvalDate,
        effectiveDate: approvalDate,
        isActive: true
      });
      if (updated) {
        approved.push(updated);
      }
    }

    return approved;
  }

  // Helper methods for worksheet analysis
  private analyzeCreditHours(parsedData: ParsedWorksheetData): any {
    return {
      totalCreditsParsed: parsedData.courses.reduce((sum, course) => sum + course.creditHours, 0),
      transferCredits: parsedData.transferCredits.reduce((sum, credit) => sum + credit.creditHours, 0),
      completedCredits: parsedData.courses.filter(c => c.status === "completed").reduce((sum, c) => sum + c.creditHours, 0),
      inProgressCredits: parsedData.courses.filter(c => c.status === "in_progress").reduce((sum, c) => sum + c.creditHours, 0),
      progressSummary: parsedData.progressSummary
    };
  }

  private async validateParsedData(parsedData: ParsedWorksheetData, request: WorksheetUploadRequest): Promise<any> {
    const issues = [];

    // Validate student info
    if (!parsedData.studentInfo.name) issues.push("Student name missing");
    if (!parsedData.studentInfo.studentId) issues.push("Student ID missing");

    // Validate degree info
    if (!parsedData.degreeInfo.major) issues.push("Major missing");
    if (!parsedData.degreeInfo.catalogYear) issues.push("Catalog year missing");

    // Validate requirements
    if (parsedData.requirements.length === 0) issues.push("No requirements found");

    return {
      issues,
      isValid: issues.length === 0,
      timestamp: new Date()
    };
  }

  private async mapCoursesToCatalog(courses: any[]): Promise<any> {
    const mappings = [];

    for (const course of courses) {
      const catalogCourse = await this.getCourseByCode(course.originalCode);
      mappings.push({
        originalCode: course.originalCode,
        catalogCourse: catalogCourse || null,
        found: !!catalogCourse,
        confidence: catalogCourse ? 1.0 : 0.0
      });
    }

    return { mappings, mappedCount: mappings.filter(m => m.found).length };
  }

  private async mapCoursesToCatalogDetailed(courses: any[]): Promise<WorksheetAnalysisResult["mappedCourses"]> {
    const mappedCourses: WorksheetAnalysisResult["mappedCourses"] = [];

    for (const course of courses) {
      const catalogCourse = await this.getCourseByCode(course.originalCode);
      mappedCourses.push({
        originalCode: course.originalCode,
        mappedCode: catalogCourse?.courseCode,
        course: catalogCourse,
        transferCredit: course.isTransfer || false,
        creditValue: course.creditHours,
        status: course.status as any
      });
    }

    return mappedCourses;
  }

  private requiresReview(parsedData: ParsedWorksheetData): boolean {
    // Requires review if there are overrides, transfer credits, or validation issues
    return parsedData.overrides.length > 0 || 
           parsedData.transferCredits.length > 0 || 
           !parsedData.studentInfo.name ||
           !parsedData.degreeInfo.major;
  }

  private generateValidationIssues(parsedData: ParsedWorksheetData, mappedCourses: any[]): WorksheetAnalysisResult["validationIssues"] {
    const issues: WorksheetAnalysisResult["validationIssues"] = [];

    // Check for unmapped courses
    const unmappedCourses = mappedCourses.filter(c => !c.course);
    for (const unmapped of unmappedCourses) {
      issues.push({
        type: "warning",
        message: `Course ${unmapped.originalCode} not found in catalog`,
        courseCode: unmapped.originalCode
      });
    }

    // Check for missing student info
    if (!parsedData.studentInfo.name) {
      issues.push({
        type: "error",
        message: "Student name not found in worksheet"
      });
    }

    // Check for missing degree info
    if (!parsedData.degreeInfo.major) {
      issues.push({
        type: "error",
        message: "Degree major not found in worksheet"
      });
    }

    return issues;
  }

  private generateRecommendations(parsedData: ParsedWorksheetData, mappedCourses: any[]): WorksheetAnalysisResult["recommendations"] {
    const recommendations: WorksheetAnalysisResult["recommendations"] = [];

    // Recommend manual review for unmapped courses
    const unmappedCount = mappedCourses.filter(c => !c.course).length;
    if (unmappedCount > 0) {
      recommendations.push({
        type: "course_mapping",
        message: `${unmappedCount} courses need manual mapping to catalog`,
        actionRequired: true
      });
    }

    // Recommend approval for overrides
    if (parsedData.overrides.length > 0) {
      recommendations.push({
        type: "requirement_override",
        message: `${parsedData.overrides.length} requirement overrides detected and need approval`,
        actionRequired: true
      });
    }

    // Recommend credit evaluationuation for transfers
    if (parsedData.transferCredits.length > 0) {
      recommendations.push({
        type: "credit_evaluationuation",
        message: `${parsedData.transferCredits.length} transfer credits need evaluationuation`,
        actionRequired: true
      });
    }

    return recommendations;
  }

  // JST (Joint Service Transcript) System Implementation
  async processJstUpload(request: JstUploadRequest, result: JstUploadResult): Promise<void> {
    const studentId = request.studentId;
    
    // Create or update student military record
    let militaryRecord = await this.getStudentMilitaryRecordByStudent(studentId);
    if (!militaryRecord) {
      militaryRecord = await this.createStudentMilitaryRecord({
        studentId,
        militaryBranch: result.analysis.militaryBranch,
        serviceStartDate: result.analysis.serviceStartDate,
        serviceEndDate: result.analysis.serviceEndDate,
        rank: result.analysis.rank || null,
        militaryOccupationalSpecialty: result.analysis.militaryOccupationalSpecialty || null,
        deployments: result.analysis.deployments || null,
        awards: result.analysis.awards || null,
        tenantId: "default-tenant"
      });
    }

    // Process and store military credits
    for (const credit of result.analysis.militaryCredits) {
      await this.createStudentMilitaryCredit({
        studentId,
        militaryRecordId: militaryRecord.id,
        militaryCourseCode: credit.courseCode,
        militaryCourseTitle: credit.courseTitle,
        militaryCredits: credit.militaryCredits,
        aceRecommendedCredits: credit.aceRecommendedCredits,
        aceRecommendedSubject: credit.aceRecommendedSubject,
        learningLevel: credit.learningLevel || null,
        instructionalMethod: credit.instructionalMethod || null,
        courseDescription: credit.courseDescription || null,
        transferable: credit.transferable ?? true,
        appliedToRequirement: null,
        conversionNotes: credit.conversionNotes || null,
        evaluationuatedBy: request.uploadedBy || null,
        evaluationuatedAt: new Date(),
        tenantId: "default-tenant"
      });
    }

    // Trigger gamification events for JST upload
    await this.processGamificationEvent({
      studentId,
      eventType: "jst_upload",
      points: 50,
      description: "Uploaded Joint Service Transcript",
      metadata: {
        totalCredits: result.analysis.militaryCredits.reduce((sum, c) => sum + c.aceRecommendedCredits, 0),
        totalCourses: result.analysis.militaryCredits.length
      }
    });
  }

  // Military Credit Mappings
  async getMilitaryCreditMapping(id: string): Promise<MilitaryCreditMapping | undefined> {
    return this.militaryCreditMappings.get(id);
  }

  async getMilitaryCreditMappingByMilitary(branch: MilitaryBranch, militaryCourseCode: string): Promise<MilitaryCreditMapping | undefined> {
    return Array.from(this.militaryCreditMappings.values()).find(
      mapping => mapping.militaryBranch === branch && mapping.militaryCourseCode === militaryCourseCode
    );
  }

  async getAllMilitaryCreditMappings(): Promise<MilitaryCreditMapping[]> {
    return Array.from(this.militaryCreditMappings.values());
  }

  async createMilitaryCreditMapping(insertMapping: InsertMilitaryCreditMapping): Promise<MilitaryCreditMapping> {
    const id = randomUUID();
    const mapping: MilitaryCreditMapping = {
      ...insertMapping,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: insertMapping.tenantId || "default-tenant",
      isActive: insertMapping.isActive ?? true,
      lastReviewedAt: insertMapping.lastReviewedAt || new Date(),
      reviewedBy: insertMapping.reviewedBy || null
    };
    this.militaryCreditMappings.set(id, mapping);
    return mapping;
  }

  async updateMilitaryCreditMapping(id: string, updates: Partial<InsertMilitaryCreditMapping>): Promise<MilitaryCreditMapping | undefined> {
    const mapping = this.militaryCreditMappings.get(id);
    if (!mapping) return undefined;

    const updated = { ...mapping, ...updates, updatedAt: new Date() };
    this.militaryCreditMappings.set(id, updated);
    return updated;
  }

  // Student Military Records
  async getStudentMilitaryRecord(id: string): Promise<StudentMilitaryRecord | undefined> {
    return this.studentMilitaryRecords.get(id);
  }

  async getStudentMilitaryRecordByStudent(studentId: string): Promise<StudentMilitaryRecord | undefined> {
    return Array.from(this.studentMilitaryRecords.values()).find(
      record => record.studentId === studentId
    );
  }

  async createStudentMilitaryRecord(insertRecord: InsertStudentMilitaryRecord): Promise<StudentMilitaryRecord> {
    const id = randomUUID();
    const record: StudentMilitaryRecord = {
      ...insertRecord,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: insertRecord.tenantId || "default-tenant"
    };
    this.studentMilitaryRecords.set(id, record);
    return record;
  }

  async updateStudentMilitaryRecord(id: string, updates: Partial<InsertStudentMilitaryRecord>): Promise<StudentMilitaryRecord | undefined> {
    const record = this.studentMilitaryRecords.get(id);
    if (!record) return undefined;

    const updated = { ...record, ...updates, updatedAt: new Date() };
    this.studentMilitaryRecords.set(id, updated);
    return updated;
  }

  // Student Military Credits
  async getStudentMilitaryCredit(id: string): Promise<StudentMilitaryCredit | undefined> {
    return this.studentMilitaryCredits.get(id);
  }

  async getStudentMilitaryCredits(studentId: string): Promise<StudentMilitaryCredit[]> {
    return Array.from(this.studentMilitaryCredits.values()).filter(
      credit => credit.studentId === studentId
    );
  }

  async getStudentMilitaryCreditsByRecord(militaryRecordId: string): Promise<StudentMilitaryCredit[]> {
    return Array.from(this.studentMilitaryCredits.values()).filter(
      credit => credit.militaryRecordId === militaryRecordId
    );
  }

  async createStudentMilitaryCredit(insertCredit: InsertStudentMilitaryCredit): Promise<StudentMilitaryCredit> {
    const id = randomUUID();
    const credit: StudentMilitaryCredit = {
      ...insertCredit,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: insertCredit.tenantId || "default-tenant"
    };
    this.studentMilitaryCredits.set(id, credit);
    return credit;
  }

  async updateStudentMilitaryCredit(id: string, updates: Partial<InsertStudentMilitaryCredit>): Promise<StudentMilitaryCredit | undefined> {
    const credit = this.studentMilitaryCredits.get(id);
    if (!credit) return undefined;

    const updated = { ...credit, ...updates, updatedAt: new Date() };
    this.studentMilitaryCredits.set(id, updated);
    return updated;
  }

  async getMilitaryCreditsBySubject(studentId: string): Promise<Record<string, { credits: number; courses: number }>> {
    const militaryCredits = await this.getStudentMilitaryCredits(studentId);
    const subjectSummary: Record<string, { credits: number; courses: number }> = {};

    for (const credit of militaryCredits) {
      const subject = credit.aceRecommendedSubject || "General Military Training";
      if (!subjectSummary[subject]) {
        subjectSummary[subject] = { credits: 0, courses: 0 };
      }
      subjectSummary[subject].credits += credit.aceRecommendedCredits;
      subjectSummary[subject].courses += 1;
    }

    return subjectSummary;
  }

  // JST Integration with Degree Audit
  async calculateMilitaryCreditsProgress(studentId: string): Promise<{
    totalMilitaryCredits: number;
    aceRecommendedCredits: number;
    transferableCredits: number;
    appliedToRequirements: number;
    remainingToApply: number;
  }> {
    const militaryCredits = await this.getStudentMilitaryCredits(studentId);
    
    let totalMilitaryCredits = 0;
    let aceRecommendedCredits = 0;
    let transferableCredits = 0;
    let appliedToRequirements = 0;

    for (const credit of militaryCredits) {
      totalMilitaryCredits += credit.militaryCredits;
      aceRecommendedCredits += credit.aceRecommendedCredits;
      
      if (credit.transferable) {
        transferableCredits += credit.aceRecommendedCredits;
      }
      
      if (credit.appliedToRequirement) {
        appliedToRequirements += credit.aceRecommendedCredits;
      }
    }

    return {
      totalMilitaryCredits,
      aceRecommendedCredits,
      transferableCredits,
      appliedToRequirements,
      remainingToApply: transferableCredits - appliedToRequirements
    };
  }

  // ==================== USACC Form 104-R Implementation ====================

  // Form 104-R Management
  async getUsacc104RForm(id: string): Promise<Complete104RForm | undefined> {
    const form = this.usacc104RForms.get(id);
    if (!form) return undefined;

    // Get terms with courses
    const terms = Array.from(this.usacc104RTerms.values())
      .filter(term => term.formId === id)
      .map(term => ({
        ...term,
        courses: Array.from(this.usacc104RCourses.values())
          .filter(course => course.termId === term.id)
      }));

    // Get signatures
    const signatures = this.usacc104RSignatures.get(id);

    return {
      ...form,
      terms,
      signatures
    };
  }

  async getUsacc104RFormByStudent(studentId: string): Promise<Complete104RForm[]> {
    const forms = Array.from(this.usacc104RForms.values())
      .filter(form => form.studentId === studentId);

    const completeForms: Complete104RForm[] = [];
    for (const form of forms) {
      const completeForm = await this.getUsacc104RForm(form.id);
      if (completeForm) {
        completeForms.push(completeForm);
      }
    }

    return completeForms.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async getUsacc104RFormLatest(studentId: string): Promise<Complete104RForm | undefined> {
    const forms = await this.getUsacc104RFormByStudent(studentId);
    return forms.length > 0 ? forms[0] : undefined;
  }

  async createUsacc104RForm(formData: InsertUsacc104RForm): Promise<Usacc104RForm> {
    const id = randomUUID();
    const form: Usacc104RForm = {
      ...formData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: formData.tenantId || "default-tenant"
    };
    this.usacc104RForms.set(id, form);
    return form;
  }

  async updateUsacc104RForm(id: string, updates: Partial<InsertUsacc104RForm>): Promise<Usacc104RForm | undefined> {
    const form = this.usacc104RForms.get(id);
    if (!form) return undefined;

    const updated = { ...form, ...updates, updatedAt: new Date() };
    this.usacc104RForms.set(id, updated);
    return updated;
  }

  async deleteUsacc104RForm(id: string): Promise<boolean> {
    // Delete related terms and courses first
    const terms = Array.from(this.usacc104RTerms.values())
      .filter(term => term.formId === id);
    
    for (const term of terms) {
      await this.deleteUsacc104RTerm(term.id);
    }

    // Delete signatures
    this.usacc104RSignatures.delete(id);

    // Delete the form
    return this.usacc104RForms.delete(id);
  }

  // Form 104-R Terms Management
  async createUsacc104RTerm(termData: InsertUsacc104RTerm): Promise<Usacc104RTerm> {
    const id = randomUUID();
    const term: Usacc104RTerm = {
      ...termData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: termData.tenantId || "default-tenant"
    };
    this.usacc104RTerms.set(id, term);
    return term;
  }

  async updateUsacc104RTerm(id: string, updates: Partial<InsertUsacc104RTerm>): Promise<Usacc104RTerm | undefined> {
    const term = this.usacc104RTerms.get(id);
    if (!term) return undefined;

    const updated = { ...term, ...updates, updatedAt: new Date() };
    this.usacc104RTerms.set(id, updated);
    return updated;
  }

  async deleteUsacc104RTerm(id: string): Promise<boolean> {
    // Delete related courses first
    const courses = Array.from(this.usacc104RCourses.values())
      .filter(course => course.termId === id);
    
    for (const course of courses) {
      this.usacc104RCourses.delete(course.id);
    }

    return this.usacc104RTerms.delete(id);
  }

  // Form 104-R Courses Management
  async createUsacc104RCourse(courseData: InsertUsacc104RCourse): Promise<Usacc104RCourse> {
    const id = randomUUID();
    const course: Usacc104RCourse = {
      ...courseData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: courseData.tenantId || "default-tenant"
    };
    this.usacc104RCourses.set(id, course);
    return course;
  }

  async updateUsacc104RCourse(id: string, updates: Partial<InsertUsacc104RCourse>): Promise<Usacc104RCourse | undefined> {
    const course = this.usacc104RCourses.get(id);
    if (!course) return undefined;

    const updated = { ...course, ...updates, updatedAt: new Date() };
    this.usacc104RCourses.set(id, updated);
    return updated;
  }

  async deleteUsacc104RCourse(id: string): Promise<boolean> {
    return this.usacc104RCourses.delete(id);
  }

  // Form 104-R Signatures Management
  async createUsacc104RSignature(signatureData: InsertUsacc104RSignature): Promise<Usacc104RSignature> {
    const id = randomUUID();
    const signature: Usacc104RSignature = {
      ...signatureData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: signatureData.tenantId || "default-tenant"
    };
    this.usacc104RSignatures.set(id, signature);
    return signature;
  }

  async updateUsacc104RSignature(id: string, updates: Partial<InsertUsacc104RSignature>): Promise<Usacc104RSignature | undefined> {
    const signature = this.usacc104RSignatures.get(id);
    if (!signature) return undefined;

    const updated = { ...signature, ...updates, updatedAt: new Date() };
    this.usacc104RSignatures.set(id, updated);
    return updated;
  }

  async getUsacc104RSignature(formId: string): Promise<Usacc104RSignature | undefined> {
    return Array.from(this.usacc104RSignatures.values())
      .find(signature => signature.formId === formId);
  }

  // INSTITUTIONAL SETUP WIZARD IMPLEMENTATION
  
  // Institution Management
  async getInstitution(id: string): Promise<Institution | undefined> {
    return this.institutions.get(id);
  }

  async getInstitutionByDomain(domain: string): Promise<Institution | undefined> {
    return Array.from(this.institutions.values())
      .find(inst => inst.domain.toLowerCase() === domain.toLowerCase());
  }

  async getInstitutionByShortName(shortName: string): Promise<Institution | undefined> {
    return Array.from(this.institutions.values())
      .find(inst => inst.shortName.toLowerCase() === shortName.toLowerCase());
  }

  async createInstitution(institution: InstitutionSetupDetails): Promise<Institution> {
    const id = randomUUID();
    const now = new Date();
    
    const newInstitution: Institution = {
      id,
      name: institution.name,
      shortName: institution.shortName,
      domain: institution.domain,
      logo: null,
      primaryColor: "#8B5CF6", // Default purple
      secondaryColor: "#06B6D4", // Default cyan
      academicSystem: institution.academicSystem,
      defaultCreditSystem: institution.defaultCreditSystem,
      gradeScale: {"A": 4.0, "B": 3.0, "C": 2.0, "D": 1.0, "F": 0.0},
      creditLimits: {"min": 12, "max": 18, "warning": 15},
      academicCalendar: {
        "Fall": {"startMonth": 8, "endMonth": 12},
        "Spring": {"startMonth": 1, "endMonth": 5},
        "Summer": {"startMonth": 6, "endMonth": 7}
      },
      transferPolicies: {
        "maxTransferCredits": 60,
        "minGradeForTransfer": "C",
        "acceptableInstitutionTypes": ["regionally_accredited"]
      },
      timezone: institution.timezone,
      isActive: true,
      metadata: null,
      setupCompleted: false,
      setupCompletedAt: null,
      setupCompletedBy: null,
      currentSetupStep: "welcome",
      setupProgress: {
        "welcome": false,
        "details": false,
        "branding": false,
        "programs": false,
        "admin": false,
        "review": false
      },
      faviconUrl: null,
      logoLightUrl: null,
      logoDarkUrl: null,
      customCss: null,
      studentIdFormat: institution.studentIdFormat || "YYYY-NNNNNN",
      studentIdPrefix: institution.studentIdPrefix || null,
      createdAt: now,
      updatedAt: now
    };

    this.institutions.set(id, newInstitution);
    
    // Initialize asset storage for this institution
    this.institutionAssets.set(id, new Map());
    
    return newInstitution;
  }

  async updateInstitution(id: string, updates: Partial<Institution>): Promise<Institution | undefined> {
    const institution = this.institutions.get(id);
    if (!institution) return undefined;

    const updated = { 
      ...institution, 
      ...updates, 
      updatedAt: new Date() 
    };
    
    this.institutions.set(id, updated);
    return updated;
  }

  async updateInstitutionBranding(id: string, branding: InstitutionBranding): Promise<Institution | undefined> {
    const institution = this.institutions.get(id);
    if (!institution) return undefined;

    const updated = {
      ...institution,
      primaryColor: branding.primaryColor,
      secondaryColor: branding.secondaryColor,
      logoLightUrl: branding.logoLightUrl || institution.logoLightUrl,
      logoDarkUrl: branding.logoDarkUrl || institution.logoDarkUrl,
      faviconUrl: branding.faviconUrl || institution.faviconUrl,
      customCss: branding.customCss || institution.customCss,
      updatedAt: new Date()
    };

    this.institutions.set(id, updated);
    return updated;
  }

  // Setup Wizard Progress Tracking
  async getSetupWizardProgress(institutionId: string): Promise<SetupWizardProgress | undefined> {
    return Array.from(this.setupWizardProgress.values())
      .find(progress => progress.institutionId === institutionId);
  }

  async createSetupWizardProgress(progress: InsertSetupWizardProgress): Promise<SetupWizardProgress> {
    const id = randomUUID();
    const now = new Date();
    
    const newProgress: SetupWizardProgress = {
      id,
      institutionId: progress.institutionId,
      currentStep: progress.currentStep || "welcome",
      completedSteps: progress.completedSteps || [],
      stepData: progress.stepData || {},
      setupUserId: progress.setupUserId || null,
      sessionId: progress.sessionId || null,
      startedAt: now,
      lastActivityAt: now,
      completedAt: null,
      brandingSnapshot: null,
      programsSnapshot: null,
      adminSnapshot: null,
      createdAt: now,
      updatedAt: now
    };

    this.setupWizardProgress.set(id, newProgress);
    return newProgress;
  }

  async updateSetupWizardProgress(institutionId: string, updates: Partial<SetupWizardProgress>): Promise<SetupWizardProgress | undefined> {
    const progress = Array.from(this.setupWizardProgress.values())
      .find(p => p.institutionId === institutionId);
    
    if (!progress) return undefined;

    const updated = {
      ...progress,
      ...updates,
      lastActivityAt: new Date(),
      updatedAt: new Date()
    };

    this.setupWizardProgress.set(progress.id, updated);
    
    // Also update institution setup step if provided
    if (updates.currentStep) {
      await this.updateInstitution(institutionId, {
        currentSetupStep: updates.currentStep
      });
    }

    return updated;
  }

  async updateSetupWizardStep(institutionId: string, step: string, stepData: any, completed: boolean = false): Promise<SetupWizardProgress | undefined> {
    let progress = await this.getSetupWizardProgress(institutionId);
    
    if (!progress) {
      // Create new progress if it doesn't exist
      progress = await this.createSetupWizardProgress({
        institutionId,
        currentStep: step,
        completedSteps: [],
        stepData: {}
      });
    }

    // Update step data
    const updatedStepData = {
      ...progress.stepData,
      [step]: stepData
    };

    // Update completed steps
    const updatedCompletedSteps = completed && !progress.completedSteps.includes(step)
      ? [...progress.completedSteps, step]
      : progress.completedSteps;

    // Update institution setup progress
    const institution = await this.getInstitution(institutionId);
    if (institution && completed) {
      const updatedSetupProgress = {
        ...institution.setupProgress,
        [step]: true
      };
      
      await this.updateInstitution(institutionId, {
        setupProgress: updatedSetupProgress
      });
    }

    return this.updateSetupWizardProgress(institutionId, {
      currentStep: step,
      completedSteps: updatedCompletedSteps,
      stepData: updatedStepData
    });
  }

  async completeInstitutionalSetup(setupData: CompleteInstitutionalSetup): Promise<SetupWizardUpdateResponse> {
    try {
      // Find the institution by checking step data for institution ID
      const existingProgress = Array.from(this.setupWizardProgress.values())
        .find(p => p.stepData.details?.domain === setupData.details.domain);
      
      let institutionId: string;
      let institution: Institution | undefined;

      if (existingProgress) {
        institutionId = existingProgress.institutionId;
        institution = await this.getInstitution(institutionId);
      }

      if (!institution) {
        // Create new institution
        institution = await this.createInstitution(setupData.details);
        institutionId = institution.id;
      } else {
        // Update existing institution
        await this.updateInstitution(institutionId, {
          ...setupData.details,
          setupCompleted: true,
          setupCompletedAt: new Date(),
          currentSetupStep: "completed"
        });
      }

      // Update branding
      await this.updateInstitutionBranding(institutionId, setupData.branding);

      // Mark setup as completed
      await this.updateSetupWizardProgress(institutionId, {
        currentStep: "completed",
        completedAt: new Date(),
        completedSteps: ["welcome", "details", "branding", "programs", "admin", "review"]
      });

      return {
        success: true,
        institutionId,
        currentStep: "completed",
        message: "Institutional setup completed successfully"
      };
    } catch (error) {
      console.error("Error completing institutional setup:", error);
      return {
        success: false,
        institutionId: "",
        currentStep: "error",
        message: `Setup failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  // Setup Wizard Status & Validation
  async getSetupWizardStatus(institutionId: string): Promise<SetupWizardStatusResponse> {
    const institution = await this.getInstitution(institutionId);
    const progress = await this.getSetupWizardProgress(institutionId);

    if (!institution) {
      throw new Error("Institution not found");
    }

    return {
      institutionId,
      currentStep: institution.currentSetupStep || "welcome",
      completedSteps: progress?.completedSteps || [],
      setupCompleted: institution.setupCompleted,
      stepData: progress?.stepData || {}
    };
  }

  async validateSetupWizardStep(step: string, data: any): Promise<{ valid: boolean; errors?: string[] }> {
    const errors: string[] = [];

    try {
      switch (step) {
        case "details":
          // Validate institution details using our Zod schema
          const { institutionSetupDetailsSchema } = await import("@shared/schema");
          institutionSetupDetailsSchema.parse(data);
          break;
        
        case "branding":
          // Validate branding data
          const { institutionBrandingSchema } = await import("@shared/schema");
          institutionBrandingSchema.parse(data);
          break;
        
        case "programs":
          // Validate programs array
          if (!Array.isArray(data) || data.length === 0) {
            errors.push("At least one program is required");
          }
          break;
        
        case "admin":
          // Validate admin users
          if (!Array.isArray(data) || data.length === 0) {
            errors.push("At least one administrator is required");
          }
          break;
      }

      return { valid: errors.length === 0, errors: errors.length > 0 ? errors : undefined };
    } catch (error) {
      if (error instanceof Error) {
        errors.push(error.message);
      } else {
        errors.push("Validation failed");
      }
      return { valid: false, errors };
    }
  }

  async canCompleteSetup(institutionId: string): Promise<{ canComplete: boolean; missingSteps?: string[]; errors?: string[] }> {
    const institution = await this.getInstitution(institutionId);
    const progress = await this.getSetupWizardProgress(institutionId);

    if (!institution || !progress) {
      return {
        canComplete: false,
        errors: ["Institution or setup progress not found"]
      };
    }

    const requiredSteps = ["welcome", "details", "branding", "programs", "admin"];
    const missingSteps = requiredSteps.filter(step => !progress.completedSteps.includes(step));

    return {
      canComplete: missingSteps.length === 0,
      missingSteps: missingSteps.length > 0 ? missingSteps : undefined
    };
  }

  // Institution Asset Management (for file uploads)
  async saveInstitutionAsset(institutionId: string, assetType: string, filename: string, data: Buffer): Promise<string> {
    // In a real implementation, this would save to cloud storage (AWS S3, etc.)
    // For now, we'll simulate by creating a URL and storing the reference
    
    const assetUrl = `/assets/institutions/${institutionId}/${assetType}/${filename}`;
    
    // Store the asset reference
    let institutionAssets = this.institutionAssets.get(institutionId);
    if (!institutionAssets) {
      institutionAssets = new Map();
      this.institutionAssets.set(institutionId, institutionAssets);
    }
    
    institutionAssets.set(assetType, assetUrl);
    
    // Update the institution record with the new asset URL
    const institution = await this.getInstitution(institutionId);
    if (institution) {
      const updates: Partial<Institution> = {};
      
      switch (assetType) {
        case "logo_light":
          updates.logoLightUrl = assetUrl;
          break;
        case "logo_dark":
          updates.logoDarkUrl = assetUrl;
          break;
        case "favicon":
          updates.faviconUrl = assetUrl;
          break;
        case "logo": // Fallback for general logo
          updates.logo = assetUrl;
          break;
      }
      
      if (Object.keys(updates).length > 0) {
        await this.updateInstitution(institutionId, updates);
      }
    }
    
    return assetUrl;
  }

  async deleteInstitutionAsset(institutionId: string, assetUrl: string): Promise<boolean> {
    const institutionAssets = this.institutionAssets.get(institutionId);
    if (!institutionAssets) return false;

    // Find and remove the asset
    for (const [assetType, url] of institutionAssets.entries()) {
      if (url === assetUrl) {
        institutionAssets.delete(assetType);
        
        // Update institution record to remove the asset URL
        const institution = await this.getInstitution(institutionId);
        if (institution) {
          const updates: Partial<Institution> = {};
          
          switch (assetType) {
            case "logo_light":
              updates.logoLightUrl = null;
              break;
            case "logo_dark":
              updates.logoDarkUrl = null;
              break;
            case "favicon":
              updates.faviconUrl = null;
              break;
            case "logo":
              updates.logo = null;
              break;
          }
          
          if (Object.keys(updates).length > 0) {
            await this.updateInstitution(institutionId, updates);
          }
        }
        
        return true;
      }
    }

    return false;
  }

  async getInstitutionAssets(institutionId: string): Promise<{ [assetType: string]: string }> {
    const institutionAssets = this.institutionAssets.get(institutionId);
    if (!institutionAssets) return {};

    const assets: { [assetType: string]: string } = {};
    for (const [assetType, url] of institutionAssets.entries()) {
      assets[assetType] = url;
    }
    
    return assets;
  }

  // Security Audit Logging Implementation
  async createSecurityIncident(incident: InsertSecurityIncidentLog): Promise<SecurityIncidentLog> {
    const id = randomUUID();
    const securityIncident: SecurityIncidentLog = {
      ...incident,
      id,
      status: 'open',
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: incident.tenantId || "default-tenant"
    };
    
    // Use the existing securityIncidentLogs map
    this.securityIncidentLogs.set(id, securityIncident);
    
    return securityIncident;
  }

  async getSecurityIncidents(tenantId: string, filters?: { severity?: string; status?: string }): Promise<SecurityIncidentLog[]> {
    let incidents = Array.from(this.securityIncidentLogs.values())
      .filter(incident => incident.tenantId === tenantId);
    
    if (filters?.severity) {
      incidents = incidents.filter(incident => incident.severity === filters.severity);
    }
    
    if (filters?.status) {
      incidents = incidents.filter(incident => incident.status === filters.status);
    }
    
    return incidents.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async logSecurityIncident(incident: InsertSecurityIncidentLog): Promise<SecurityIncidentLog> {
    return this.createSecurityIncident(incident);
  }

  // =============================================================================
  // PROGRAM TEMPLATE SYSTEM IMPLEMENTATION
  // =============================================================================

  // Template Management
  async getAllTemplates(): Promise<DegreeProgramTemplate[]> {
    return Array.from(this.degreeProgramTemplates.values()).filter(template => template.isActive);
  }

  async getTemplate(templateId: string): Promise<DegreeProgramTemplate | undefined> {
    return this.degreeProgramTemplates.get(templateId);
  }

  async getTemplateByCode(code: string): Promise<DegreeProgramTemplate | undefined> {
    return Array.from(this.degreeProgramTemplates.values()).find(template => template.code === code);
  }

  async createTemplate(template: InsertDegreeProgramTemplate): Promise<DegreeProgramTemplate> {
    const id = randomUUID();
    const newTemplate: DegreeProgramTemplate = {
      ...template,
      id,
      usageCount: 0,
      rating: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.degreeProgramTemplates.set(id, newTemplate);
    return newTemplate;
  }

  async updateTemplate(templateId: string, updates: Partial<InsertDegreeProgramTemplate>): Promise<DegreeProgramTemplate | undefined> {
    const template = this.degreeProgramTemplates.get(templateId);
    if (!template) return undefined;

    const updatedTemplate: DegreeProgramTemplate = {
      ...template,
      ...updates,
      updatedAt: new Date()
    };

    this.degreeProgramTemplates.set(templateId, updatedTemplate);
    return updatedTemplate;
  }

  async deleteTemplate(templateId: string): Promise<boolean> {
    const template = this.degreeProgramTemplates.get(templateId);
    if (!template) return false;

    // Soft delete by marking as inactive
    await this.updateTemplate(templateId, { isActive: false });
    return true;
  }

  // Template Requirements Management
  async getTemplateRequirements(templateId: string): Promise<TemplateRequirement[]> {
    return Array.from(this.templateRequirements.values())
      .filter(requirement => requirement.templateId === templateId && requirement.isActive)
      .sort((a, b) => a.sequenceOrder - b.sequenceOrder);
  }

  async createTemplateRequirement(requirement: InsertTemplateRequirement): Promise<TemplateRequirement> {
    const id = randomUUID();
    const newRequirement: TemplateRequirement = {
      ...requirement,
      id,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.templateRequirements.set(id, newRequirement);
    return newRequirement;
  }

  async updateTemplateRequirement(requirementId: string, updates: Partial<InsertTemplateRequirement>): Promise<TemplateRequirement | undefined> {
    const requirement = this.templateRequirements.get(requirementId);
    if (!requirement) return undefined;

    const updatedRequirement: TemplateRequirement = {
      ...requirement,
      ...updates,
      updatedAt: new Date()
    };

    this.templateRequirements.set(requirementId, updatedRequirement);
    return updatedRequirement;
  }

  async deleteTemplateRequirement(requirementId: string): Promise<boolean> {
    const requirement = this.templateRequirements.get(requirementId);
    if (!requirement) return false;

    await this.updateTemplateRequirement(requirementId, { isActive: false });
    return true;
  }

  // Template Courses Management
  async getTemplateCourses(templateId: string): Promise<TemplateCourse[]> {
    return Array.from(this.templateCourses.values())
      .filter(course => course.templateId === templateId && course.isActive)
      .sort((a, b) => (a.recommendedTerm || 0) - (b.recommendedTerm || 0));
  }

  async createTemplateCourse(course: InsertTemplateCourse): Promise<TemplateCourse> {
    const id = randomUUID();
    const newCourse: TemplateCourse = {
      ...course,
      id,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.templateCourses.set(id, newCourse);
    return newCourse;
  }

  async updateTemplateCourse(courseId: string, updates: Partial<InsertTemplateCourse>): Promise<TemplateCourse | undefined> {
    const course = this.templateCourses.get(courseId);
    if (!course) return undefined;

    const updatedCourse: TemplateCourse = {
      ...course,
      ...updates,
      updatedAt: new Date()
    };

    this.templateCourses.set(courseId, updatedCourse);
    return updatedCourse;
  }

  async deleteTemplateCourse(courseId: string): Promise<boolean> {
    const course = this.templateCourses.get(courseId);
    if (!course) return false;

    await this.updateTemplateCourse(courseId, { isActive: false });
    return true;
  }

  // Template Search and Browsing
  async searchTemplates(filters: TemplateSearchFilters): Promise<TemplateSearchResult> {
    let templates = Array.from(this.degreeProgramTemplates.values()).filter(template => template.isActive);

    // Apply filters
    if (filters.degreeLevel) {
      templates = templates.filter(t => t.degreeLevel === filters.degreeLevel);
    }
    if (filters.category) {
      templates = templates.filter(t => t.category === filters.category);
    }
    if (filters.major) {
      templates = templates.filter(t => t.major.toLowerCase().includes(filters.major.toLowerCase()));
    }
    if (filters.creditRange) {
      templates = templates.filter(t => 
        parseFloat(t.totalCreditsRequired.toString()) >= filters.creditRange!.min &&
        parseFloat(t.totalCreditsRequired.toString()) <= filters.creditRange!.max
      );
    }
    if (filters.tags && filters.tags.length > 0) {
      templates = templates.filter(t => 
        filters.tags!.some(tag => t.tags.includes(tag))
      );
    }
    if (filters.difficulty) {
      templates = templates.filter(t => t.difficulty === filters.difficulty);
    }
    if (filters.transferFriendly !== undefined) {
      templates = templates.filter(t => t.transferFriendly === filters.transferFriendly);
    }

    // Sort templates
    templates.sort((a, b) => {
      const order = filters.sortOrder === "desc" ? -1 : 1;
      switch (filters.sortBy) {
        case "usageCount":
          return (a.usageCount - b.usageCount) * order;
        case "rating":
          return ((a.rating || 0) - (b.rating || 0)) * order;
        case "createdAt":
          return (a.createdAt.getTime() - b.createdAt.getTime()) * order;
        case "totalCredits":
          return (parseFloat(a.totalCreditsRequired.toString()) - parseFloat(b.totalCreditsRequired.toString())) * order;
        default: // name
          return a.name.localeCompare(b.name) * order;
      }
    });

    // Apply pagination
    const totalCount = templates.length;
    const paginatedTemplates = templates.slice(filters.offset, filters.offset + filters.limit);

    // Generate previews
    const templatePreviews = await Promise.all(
      paginatedTemplates.map(async (template) => {
        const preview = await this.getTemplatePreview(template.id);
        return preview!;
      })
    );

    // Generate filter metadata
    const allTemplates = Array.from(this.degreeProgramTemplates.values()).filter(t => t.isActive);
    const availableCategories = [...new Set(allTemplates.map(t => t.category))];
    const availableMajors = [...new Set(allTemplates.map(t => t.major))];
    const creditValues = allTemplates.map(t => parseFloat(t.totalCreditsRequired.toString()));
    const creditRanges = { min: Math.min(...creditValues), max: Math.max(...creditValues) };
    const availableTags = [...new Set(allTemplates.flatMap(t => t.tags))];

    return {
      templates: templatePreviews,
      totalCount,
      filters: {
        availableCategories,
        availableMajors,
        creditRanges,
        availableTags
      }
    };
  }

  async getTemplatePreview(templateId: string): Promise<TemplatePreview | undefined> {
    const template = await this.getTemplate(templateId);
    if (!template) return undefined;

    const requirements = await this.getTemplateRequirements(templateId);
    const courses = await this.getTemplateCourses(templateId);

    // Calculate requirement summary
    const coreCredits = requirements
      .filter(r => r.requirementType === "core")
      .reduce((sum, r) => sum + parseFloat(r.creditValueRequired.toString()), 0);
    
    const electiveCredits = requirements
      .filter(r => r.requirementType === "elective")
      .reduce((sum, r) => sum + parseFloat(r.creditValueRequired.toString()), 0);

    const specialRequirements = requirements
      .filter(r => r.clinicalHours > 0 || r.internshipRequired || r.capstoneRequired)
      .map(r => r.title);

    // Calculate course summary
    const exampleCourses = courses.slice(0, 5); // First 5 courses as examples
    const subjectAreas = [...new Set(courses.map(c => c.subject))];

    return {
      template,
      requirementSummary: {
        totalRequirements: requirements.length,
        coreCredits,
        electiveCredits,
        specialRequirements
      },
      courseSummary: {
        totalCourses: courses.length,
        exampleCourses,
        subjectAreas
      }
    };
  }

  async getTemplateWithDetails(templateId: string): Promise<TemplateWithDetails | undefined> {
    const template = await this.getTemplate(templateId);
    if (!template) return undefined;

    const requirements = await this.getTemplateRequirements(templateId);
    const courses = await this.getTemplateCourses(templateId);
    const usage = await this.getTemplateUsage(templateId);

    // Calculate usage stats
    const totalUsage = usage.length;
    const recentUsage = usage.filter(u => 
      u.actionTimestamp.getTime() > Date.now() - (30 * 24 * 60 * 60 * 1000) // Last 30 days
    ).length;
    const ratings = usage.filter(u => u.rating).map(u => u.rating!);
    const averageRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    const customizations = usage.filter(u => u.action === "customized").length;

    return {
      ...template,
      requirements,
      courses,
      usageStats: {
        totalUsage,
        recentUsage,
        averageRating,
        customizations
      }
    };
  }

  async getPopularTemplates(limit = 10): Promise<TemplatePreview[]> {
    const templates = Array.from(this.degreeProgramTemplates.values())
      .filter(t => t.isActive)
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, limit);

    return Promise.all(templates.map(t => this.getTemplatePreview(t.id))).then(previews => 
      previews.filter(p => p !== undefined) as TemplatePreview[]
    );
  }

  async getTemplatesByCategory(category: string): Promise<TemplatePreview[]> {
    const templates = Array.from(this.degreeProgramTemplates.values())
      .filter(t => t.isActive && t.category === category)
      .sort((a, b) => a.name.localeCompare(b.name));

    return Promise.all(templates.map(t => this.getTemplatePreview(t.id))).then(previews => 
      previews.filter(p => p !== undefined) as TemplatePreview[]
    );
  }

  async getTemplatesByDegreeLevel(degreeLevel: string): Promise<TemplatePreview[]> {
    const templates = Array.from(this.degreeProgramTemplates.values())
      .filter(t => t.isActive && t.degreeLevel === degreeLevel)
      .sort((a, b) => a.name.localeCompare(b.name));

    return Promise.all(templates.map(t => this.getTemplatePreview(t.id))).then(previews => 
      previews.filter(p => p !== undefined) as TemplatePreview[]
    );
  }

  // Template Application
  async applyTemplate(request: ApplyTemplateRequest): Promise<TemplateApplicationResult> {
    const template = await this.getTemplate(request.templateId);
    if (!template) {
      return {
        success: false,
        errors: ["Template not found"]
      };
    }

    try {
      // Create degree program from template
      const programData: InsertDegreeProgram = {
        tenantId: request.institutionId,
        code: request.programOverrides?.code || template.code,
        name: request.programOverrides?.name || template.name,
        degreeLevel: template.degreeLevel,
        major: template.major,
        concentration: template.concentration,
        academicSystem: template.academicSystem,
        creditSystem: template.creditSystem,
        totalCreditsRequired: template.totalCreditsRequired,
        requirementsSpec: request.customizations?.requirementsSpec || template.requirementsSpec,
        catalogYear: request.programOverrides?.catalogYear || "2024-2025",
        version: 1,
        effectiveDate: new Date(request.programOverrides?.effectiveDate || Date.now()),
        description: template.description,
        isActive: true,
        metadata: {
          sourceTemplateId: template.id,
          customizations: request.customizations
        }
      };

      // In a real implementation, this would create a degree program
      // For now, we'll simulate success
      const createdProgramId = randomUUID();

      // Track usage
      await this.trackTemplateUsage({
        templateId: request.templateId,
        institutionId: request.institutionId,
        action: "applied",
        originalProgramId: createdProgramId,
        customizations: request.customizations || {},
        customizationLevel: request.customizations ? "moderate" : "none"
      });

      // Update template usage count
      await this.updateTemplate(request.templateId, {
        usageCount: template.usageCount + 1
      });

      return {
        success: true,
        createdProgramId,
        warnings: []
      };
    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : "Failed to apply template"]
      };
    }
  }

  async previewTemplateApplication(templateId: string, institutionId: string): Promise<{ warnings: string[]; conflicts: string[] }> {
    const template = await this.getTemplate(templateId);
    if (!template) {
      return { warnings: [], conflicts: ["Template not found"] };
    }

    const warnings: string[] = [];
    const conflicts: string[] = [];

    // Check for existing programs with same code
    // In a real implementation, this would check the institution's existing programs
    
    // Check for course conflicts
    const templateCourses = await this.getTemplateCourses(templateId);
    // In a real implementation, check against institution's course catalog

    if (templateCourses.length === 0) {
      warnings.push("This template has no predefined courses. You'll need to create courses manually.");
    }

    return { warnings, conflicts };
  }

  // Template Customization
  async customizeTemplate(request: CustomizeTemplateRequest): Promise<TemplateCustomizationResult> {
    const template = await this.getTemplate(request.templateId);
    if (!template) {
      return {
        success: false,
        errors: ["Template not found"]
      };
    }

    try {
      const customizationId = randomUUID();
      const customization: TemplateCustomization = {
        id: customizationId,
        templateId: request.templateId,
        institutionId: request.institutionId,
        name: request.customizationName,
        description: request.description,
        customRequirementsSpec: template.requirementsSpec, // Start with original
        customRecommendedSequence: template.recommendedSequence,
        customizations: request.modifications,
        isActive: true,
        appliedToProgramId: null,
        createdBy: "system", // In real implementation, use actual user ID
        lastModifiedBy: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.templateCustomizations.set(customizationId, customization);

      // Track customization
      await this.trackTemplateUsage({
        templateId: request.templateId,
        institutionId: request.institutionId,
        action: "customized",
        customizations: request.modifications,
        customizationLevel: "moderate"
      });

      return {
        success: true,
        customizationId,
        customization,
        warnings: []
      };
    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : "Failed to customize template"]
      };
    }
  }

  async getTemplateCustomizations(institutionId: string, templateId?: string): Promise<TemplateCustomization[]> {
    return Array.from(this.templateCustomizations.values())
      .filter(customization => 
        customization.institutionId === institutionId &&
        customization.isActive &&
        (!templateId || customization.templateId === templateId)
      )
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async applyTemplateCustomization(customizationId: string): Promise<TemplateApplicationResult> {
    const customization = this.templateCustomizations.get(customizationId);
    if (!customization) {
      return {
        success: false,
        errors: ["Customization not found"]
      };
    }

    const applyRequest: ApplyTemplateRequest = {
      templateId: customization.templateId,
      institutionId: customization.institutionId,
      customizations: {
        requirementsSpec: customization.customRequirementsSpec,
        recommendedSequence: customization.customRecommendedSequence
      }
    };

    const result = await this.applyTemplate(applyRequest);
    
    if (result.success && result.createdProgramId) {
      // Mark customization as applied
      const updatedCustomization: TemplateCustomization = {
        ...customization,
        appliedToProgramId: result.createdProgramId,
        updatedAt: new Date()
      };
      this.templateCustomizations.set(customizationId, updatedCustomization);
    }

    return result;
  }

  async deleteTemplateCustomization(customizationId: string): Promise<boolean> {
    const customization = this.templateCustomizations.get(customizationId);
    if (!customization) return false;

    const updatedCustomization: TemplateCustomization = {
      ...customization,
      isActive: false,
      updatedAt: new Date()
    };
    this.templateCustomizations.set(customizationId, updatedCustomization);
    return true;
  }

  // Template Usage Tracking
  async trackTemplateUsage(tracking: InsertTemplateUsageTracking): Promise<TemplateUsageTracking> {
    const id = randomUUID();
    const usageRecord: TemplateUsageTracking = {
      ...tracking,
      id,
      actionTimestamp: new Date(),
      createdAt: new Date()
    };

    this.templateUsageTracking.set(id, usageRecord);
    return usageRecord;
  }

  async getTemplateUsage(templateId: string): Promise<TemplateUsageTracking[]> {
    return Array.from(this.templateUsageTracking.values())
      .filter(usage => usage.templateId === templateId)
      .sort((a, b) => b.actionTimestamp.getTime() - a.actionTimestamp.getTime());
  }

  async getTemplateAnalytics(templateId: string): Promise<TemplateAnalytics> {
    const template = await this.getTemplate(templateId);
    const usage = await this.getTemplateUsage(templateId);

    if (!template) {
      throw new Error("Template not found");
    }

    const applications = usage.filter(u => u.action === "applied");
    const ratings = usage.filter(u => u.rating).map(u => u.rating!);
    const customizations = usage.filter(u => u.action === "customized");

    const institutionBreakdown = new Map<string, { name: string; applications: number; customizations: number; lastUsed: Date }>();
    
    applications.forEach(app => {
      const existing = institutionBreakdown.get(app.institutionId) || { name: app.institutionId, applications: 0, customizations: 0, lastUsed: new Date(0) };
      existing.applications++;
      if (app.actionTimestamp > existing.lastUsed) {
        existing.lastUsed = app.actionTimestamp;
      }
      institutionBreakdown.set(app.institutionId, existing);
    });

    customizations.forEach(custom => {
      const existing = institutionBreakdown.get(custom.institutionId) || { name: custom.institutionId, applications: 0, customizations: 0, lastUsed: new Date(0) };
      existing.customizations++;
      if (custom.actionTimestamp > existing.lastUsed) {
        existing.lastUsed = custom.actionTimestamp;
      }
      institutionBreakdown.set(custom.institutionId, existing);
    });

    // Popular modifications analysis
    const modificationTypes = new Map<string, number>();
    customizations.forEach(custom => {
      Object.keys(custom.customizations).forEach(modType => {
        modificationTypes.set(modType, (modificationTypes.get(modType) || 0) + 1);
      });
    });

    const popularModifications = Array.from(modificationTypes.entries())
      .map(([type, count]) => ({
        type,
        count,
        percentage: Math.round((count / customizations.length) * 100)
      }))
      .sort((a, b) => b.count - a.count);

    return {
      templateId,
      templateName: template.name,
      usageStats: {
        totalApplications: applications.length,
        uniqueInstitutions: institutionBreakdown.size,
        averageRating: ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0,
        totalRatings: ratings.length
      },
      customizationStats: {
        totalCustomizations: customizations.length,
        popularModifications
      },
      institutionBreakdown: Array.from(institutionBreakdown.values()).map(inst => ({
        institutionName: inst.name,
        applicationsCount: inst.applications,
        customizationsCount: inst.customizations,
        lastUsed: inst.lastUsed.toISOString()
      }))
    };
  }

  async getInstitutionTemplateUsage(institutionId: string): Promise<TemplateUsageTracking[]> {
    return Array.from(this.templateUsageTracking.values())
      .filter(usage => usage.institutionId === institutionId)
      .sort((a, b) => b.actionTimestamp.getTime() - a.actionTimestamp.getTime());
  }

  // Template Rating
  async rateTemplate(request: RateTemplateRequest): Promise<void> {
    await this.trackTemplateUsage({
      templateId: request.templateId,
      institutionId: request.institutionId,
      action: "rated",
      rating: request.rating,
      feedback: request.feedback,
      customizations: {},
      customizationLevel: "none"
    });

    // Update template's average rating
    const usage = await this.getTemplateUsage(request.templateId);
    const ratings = usage.filter(u => u.rating).map(u => u.rating!);
    const averageRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

    await this.updateTemplate(request.templateId, {
      rating: averageRating
    });
  }

  async getTemplateRating(templateId: string): Promise<{ averageRating: number; totalRatings: number }> {
    const usage = await this.getTemplateUsage(templateId);
    const ratings = usage.filter(u => u.rating).map(u => u.rating!);
    
    return {
      averageRating: ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0,
      totalRatings: ratings.length
    };
  }

  // Template Management Utilities
  async initializeDefaultTemplates(): Promise<void> {
    // Only initialize if no templates exist
    if (this.degreeProgramTemplates.size > 0) return;

    for (const templateData of ALL_DEGREE_TEMPLATES) {
      const template = await this.createTemplate(templateData);
      
      // Generate and create requirements
      const requirements = generateTemplateRequirements(templateData);
      for (const req of requirements) {
        req.templateId = template.id;
        await this.createTemplateRequirement(req);
      }

      // Generate and create courses
      const courses = generateTemplateCourses(templateData);
      for (const course of courses) {
        course.templateId = template.id;
        await this.createTemplateCourse(course);
      }
    }
  }

  async validateTemplateStructure(template: InsertDegreeProgramTemplate): Promise<{ valid: boolean; errors?: string[] }> {
    const errors: string[] = [];

    // Validate required fields
    if (!template.code || template.code.length < 3) {
      errors.push("Template code must be at least 3 characters");
    }
    if (!template.name || template.name.length < 5) {
      errors.push("Template name must be at least 5 characters");
    }
    if (parseFloat(template.totalCreditsRequired.toString()) < 15) {
      errors.push("Total credits must be at least 15");
    }

    // Validate requirements spec structure
    if (!template.requirementsSpec || typeof template.requirementsSpec !== 'object') {
      errors.push("Requirements specification is required");
    }

    // Validate recommended sequence
    if (!template.recommendedSequence || typeof template.recommendedSequence !== 'object') {
      errors.push("Recommended sequence is required");
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  async cloneTemplate(templateId: string, newCode: string, institutionId?: string): Promise<DegreeProgramTemplate> {
    const originalTemplate = await this.getTemplate(templateId);
    if (!originalTemplate) {
      throw new Error("Template not found");
    }

    const clonedTemplate: InsertDegreeProgramTemplate = {
      ...originalTemplate,
      code: newCode,
      name: `${originalTemplate.name} (Copy)`,
      usageCount: 0,
      rating: 0,
      isPublic: false, // Cloned templates are private by default
      createdBy: institutionId || "system"
    };

    const newTemplate = await this.createTemplate(clonedTemplate);

    // Clone requirements and courses
    const requirements = await this.getTemplateRequirements(templateId);
    const courses = await this.getTemplateCourses(templateId);

    for (const req of requirements) {
      const clonedReq: InsertTemplateRequirement = {
        ...req,
        templateId: newTemplate.id
      };
      await this.createTemplateRequirement(clonedReq);
    }

    for (const course of courses) {
      const clonedCourse: InsertTemplateCourse = {
        ...course,
        templateId: newTemplate.id
      };
      await this.createTemplateCourse(clonedCourse);
    }

    return newTemplate;
  }

  async exportTemplate(templateId: string): Promise<any> {
    const template = await this.getTemplateWithDetails(templateId);
    if (!template) {
      throw new Error("Template not found");
    }

    return {
      template: {
        code: template.code,
        name: template.name,
        description: template.description,
        degreeLevel: template.degreeLevel,
        major: template.major,
        concentration: template.concentration,
        totalCreditsRequired: template.totalCreditsRequired,
        academicSystem: template.academicSystem,
        creditSystem: template.creditSystem,
        category: template.category,
        subcategory: template.subcategory,
        tags: template.tags,
        difficulty: template.difficulty,
        duration: template.duration,
        transferFriendly: template.transferFriendly,
        requirementsSpec: template.requirementsSpec,
        recommendedSequence: template.recommendedSequence
      },
      requirements: template.requirements,
      courses: template.courses,
      exportedAt: new Date().toISOString(),
      version: "1.0"
    };
  }

  async importTemplate(templateData: any): Promise<DegreeProgramTemplate> {
    // Validate import data structure
    if (!templateData.template || !templateData.template.code) {
      throw new Error("Invalid template data: missing template or code");
    }

    const importedTemplate: InsertDegreeProgramTemplate = {
      code: templateData.template.code,
      name: templateData.template.name,
      description: templateData.template.description,
      degreeLevel: templateData.template.degreeLevel,
      major: templateData.template.major,
      concentration: templateData.template.concentration,
      totalCreditsRequired: templateData.template.totalCreditsRequired,
      academicSystem: templateData.template.academicSystem || "semester",
      creditSystem: templateData.template.creditSystem || "credit_hours",
      category: templateData.template.category,
      subcategory: templateData.template.subcategory,
      tags: templateData.template.tags || [],
      difficulty: templateData.template.difficulty || "standard",
      duration: templateData.template.duration,
      transferFriendly: templateData.template.transferFriendly || true,
      requirementsSpec: templateData.template.requirementsSpec,
      recommendedSequence: templateData.template.recommendedSequence,
      isPublic: false, // Imported templates are private by default
      customizable: true,
      accreditationBodies: [],
      industryStandards: [],
      createdBy: "import"
    };

    const newTemplate = await this.createTemplate(importedTemplate);

    // Import requirements if present
    if (templateData.requirements && Array.isArray(templateData.requirements)) {
      for (const req of templateData.requirements) {
        const importedReq: InsertTemplateRequirement = {
          templateId: newTemplate.id,
          requirementType: req.requirementType,
          category: req.category,
          title: req.title,
          description: req.description,
          creditValueRequired: req.creditValueRequired,
          creditSystem: req.creditSystem || "credit_hours",
          requiredCourses: req.requiredCourses || [],
          courseSubjects: req.courseSubjects || [],
          courseLevels: req.courseLevels || [],
          minGradeRequired: req.minGradeRequired || "D",
          maxCourses: req.maxCourses,
          minCourses: req.minCourses,
          prerequisiteRequirements: req.prerequisiteRequirements || [],
          sequenceOrder: req.sequenceOrder,
          recommendedTerms: req.recommendedTerms || [],
          isFlexible: req.isFlexible !== false,
          clinicalHours: req.clinicalHours || 0,
          labHours: req.labHours || 0,
          internshipRequired: req.internshipRequired || false,
          capstoneRequired: req.capstoneRequired || false
        };
        await this.createTemplateRequirement(importedReq);
      }
    }

    // Import courses if present
    if (templateData.courses && Array.isArray(templateData.courses)) {
      for (const course of templateData.courses) {
        const importedCourse: InsertTemplateCourse = {
          templateId: newTemplate.id,
          requirementId: course.requirementId,
          courseCode: course.courseCode,
          title: course.title,
          description: course.description,
          creditValue: course.creditValue,
          creditSystem: course.creditSystem || "credit_hours",
          prerequisites: course.prerequisites || [],
          corequisites: course.corequisites || [],
          subject: course.subject,
          level: course.level,
          courseType: course.courseType || "standard",
          clinicalHours: course.clinicalHours || 0,
          labHours: course.labHours || 0,
          specialRequirements: course.specialRequirements || [],
          recommendedTerm: course.recommendedTerm,
          isRequired: course.isRequired !== false,
          alternativeTo: course.alternativeTo || []
        };
        await this.createTemplateCourse(importedCourse);
      }
    }

    return newTemplate;
  }
  
  // =============================================================================
  // TRANSFER CREDIT EVALUATION SYSTEM IMPLEMENTATION
  // =============================================================================
  
  // External Institution Management
  async getAllExternalInstitutions(tenantId: string): Promise<ExternalInstitution[]> {
    return Array.from(this.externalInstitutions.values())
      .filter(institution => institution.tenantId === tenantId);
  }

  async getExternalInstitution(institutionId: string): Promise<ExternalInstitution | undefined> {
    return this.externalInstitutions.get(institutionId);
  }

  async getExternalInstitutionByName(tenantId: string, name: string): Promise<ExternalInstitution | undefined> {
    return Array.from(this.externalInstitutions.values())
      .find(institution => institution.tenantId === tenantId && institution.name === name);
  }

  async createExternalInstitution(insertInstitution: InsertExternalInstitution): Promise<ExternalInstitution> {
    const id = randomUUID();
    const institution: ExternalInstitution = {
      ...insertInstitution,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.externalInstitutions.set(id, institution);
    return institution;
  }

  async updateExternalInstitution(institutionId: string, updates: Partial<InsertExternalInstitution>): Promise<ExternalInstitution | undefined> {
    const institution = this.externalInstitutions.get(institutionId);
    if (!institution) return undefined;
    
    const updated = { ...institution, ...updates, updatedAt: new Date() };
    this.externalInstitutions.set(institutionId, updated);
    return updated;
  }

  async deleteExternalInstitution(institutionId: string): Promise<boolean> {
    return this.externalInstitutions.delete(institutionId);
  }

  async searchExternalInstitutions(tenantId: string, query: string): Promise<ExternalInstitution[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.externalInstitutions.values())
      .filter(institution => 
        institution.tenantId === tenantId &&
        (institution.name.toLowerCase().includes(lowerQuery) ||
         institution.shortName?.toLowerCase().includes(lowerQuery) ||
         institution.city?.toLowerCase().includes(lowerQuery))
      );
  }

  // Course Equivalency Management
  async getAllCourseEquivalencies(tenantId: string): Promise<CourseEquivalency[]> {
    return Array.from(this.courseEquivalencies.values())
      .filter(equivalency => equivalency.tenantId === tenantId);
  }

  async getCourseEquivalency(equivalencyId: string): Promise<CourseEquivalency | undefined> {
    return this.courseEquivalencies.get(equivalencyId);
  }

  async getCourseEquivalenciesByInstitution(externalInstitutionId: string): Promise<CourseEquivalency[]> {
    return Array.from(this.courseEquivalencies.values())
      .filter(equivalency => equivalency.externalInstitutionId === externalInstitutionId);
  }

  async findEquivalency(tenantId: string, externalInstitutionId: string, externalCourseCode: string): Promise<CourseEquivalency | undefined> {
    return Array.from(this.courseEquivalencies.values())
      .find(equivalency => 
        equivalency.tenantId === tenantId &&
        equivalency.externalInstitutionId === externalInstitutionId &&
        equivalency.externalCourseCode === externalCourseCode &&
        equivalency.isActive
      );
  }

  async createCourseEquivalency(insertEquivalency: InsertCourseEquivalency): Promise<CourseEquivalency> {
    const id = randomUUID();
    const equivalency: CourseEquivalency = {
      ...insertEquivalency,
      id,
      isActive: insertEquivalency.isActive ?? true,
      effectiveDate: insertEquivalency.effectiveDate || new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.courseEquivalencies.set(id, equivalency);
    return equivalency;
  }

  async updateCourseEquivalency(equivalencyId: string, updates: Partial<InsertCourseEquivalency>): Promise<CourseEquivalency | undefined> {
    const equivalency = this.courseEquivalencies.get(equivalencyId);
    if (!equivalency) return undefined;
    
    const updated = { ...equivalency, ...updates, updatedAt: new Date() };
    this.courseEquivalencies.set(equivalencyId, updated);
    return updated;
  }

  async deleteCourseEquivalency(equivalencyId: string): Promise<boolean> {
    return this.courseEquivalencies.delete(equivalencyId);
  }

  async searchEquivalencies(request: EquivalencySearchRequest): Promise<EquivalencySearchResult> {
    let filteredEquivalencies = Array.from(this.courseEquivalencies.values());

    if (request.externalInstitutionId) {
      filteredEquivalencies = filteredEquivalencies.filter(eq => 
        eq.externalInstitutionId === request.externalInstitutionId);
    }

    if (request.externalCourseCode) {
      const codeQuery = request.externalCourseCode.toLowerCase();
      filteredEquivalencies = filteredEquivalencies.filter(eq => 
        eq.externalCourseCode.toLowerCase().includes(codeQuery));
    }

    if (request.externalCourseTitle) {
      const titleQuery = request.externalCourseTitle.toLowerCase();
      filteredEquivalencies = filteredEquivalencies.filter(eq => 
        eq.externalCourseTitle?.toLowerCase().includes(titleQuery));
    }

    if (request.subjectArea) {
      filteredEquivalencies = filteredEquivalencies.filter(eq => 
        eq.subjectArea === request.subjectArea);
    }

    if (request.creditRange) {
      filteredEquivalencies = filteredEquivalencies.filter(eq => {
        const credits = parseFloat(eq.externalCreditHours.toString());
        return credits >= request.creditRange!.min && credits <= request.creditRange!.max;
      });
    }

    // Get suggested matches from course catalog
    const suggestedMatches: Array<{ course: Course; similarity: number; matchReason: string }> = [];
    
    const institutionStats = {
      totalEquivalencies: filteredEquivalencies.length,
      subjectAreas: [...new Set(filteredEquivalencies.map(eq => eq.subjectArea).filter(Boolean))]
    };

    return {
      equivalencies: filteredEquivalencies,
      suggestedMatches,
      institutionStats
    };
  }

  // Transfer Credit Application Management
  async getAllTransferCreditApplications(tenantId: string, filters?: TransferCreditSearchFilters): Promise<TransferCreditApplication[]> {
    let applications = Array.from(this.transferCreditApplications.values())
      .filter(app => app.tenantId === tenantId);

    if (filters?.status && filters.status.length > 0) {
      applications = applications.filter(app => filters.status!.includes(app.status));
    }

    if (filters?.institutionId) {
      applications = applications.filter(app => app.externalInstitutionId === filters.institutionId);
    }

    if (filters?.evaluationuatorId) {
      applications = applications.filter(app => app.assignedEvaluatorId === filters.evaluationuatorId);
    }

    if (filters?.hasAppeals !== undefined) {
      applications = applications.filter(app => app.hasAppeal === filters.hasAppeals);
    }

    return applications;
  }

  async getTransferCreditApplication(applicationId: string): Promise<TransferCreditApplication | undefined> {
    return this.transferCreditApplications.get(applicationId);
  }

  async getTransferCreditApplicationWithDetails(applicationId: string): Promise<TransferCreditApplicationWithDetails | undefined> {
    const application = this.transferCreditApplications.get(applicationId);
    if (!application) return undefined;

    const student = this.students.get(application.studentId);
    const externalInstitution = application.externalInstitutionId ? 
      this.externalInstitutions.get(application.externalInstitutionId) : undefined;
    const evaluationuations = Array.from(this.transferCreditEvaluations.values())
      .filter(evaluation => evaluation.applicationId === applicationId);
    const appeals = Array.from(this.transferCreditAppeals.values())
      .filter(appeal => appeal.applicationId === applicationId);
    const evaluationuator = application.assignedEvaluatorId ?
      Array.from(this.students.values()).find(u => u.id === application.assignedEvaluatorId) : undefined;

    if (!student) return undefined;

    return {
      ...application,
      student,
      externalInstitution,
      evaluationuations,
      appeals,
      evaluationuator: evaluationuator as any // Type conversion for compatibility
    };
  }

  async getStudentTransferApplications(studentId: string): Promise<TransferCreditApplication[]> {
    return Array.from(this.transferCreditApplications.values())
      .filter(app => app.studentId === studentId);
  }

  async createTransferCreditApplication(insertApplication: InsertTransferCreditApplication): Promise<TransferCreditApplication> {
    const id = randomUUID();
    const applicationNumber = await this.generateApplicationNumber(insertApplication.tenantId);
    
    const application: TransferCreditApplication = {
      ...insertApplication,
      id,
      applicationNumber,
      status: insertApplication.status || "submitted",
      priority: insertApplication.priority || "standard",
      totalCourses: insertApplication.totalCourses || 0,
      totalCreditsRequested: insertApplication.totalCreditsRequested || '0',
      totalCreditsAwarded: insertApplication.totalCreditsAwarded || '0',
      hasAppeal: insertApplication.hasAppeal || false,
      supportingDocuments: insertApplication.supportingDocuments || [],
      submittedAt: insertApplication.submittedAt || new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.transferCreditApplications.set(id, application);
    return application;
  }

  async updateTransferCreditApplication(applicationId: string, updates: Partial<InsertTransferCreditApplication>): Promise<TransferCreditApplication | undefined> {
    const application = this.transferCreditApplications.get(applicationId);
    if (!application) return undefined;
    
    const updated = { ...application, ...updates, updatedAt: new Date() };
    this.transferCreditApplications.set(applicationId, updated);
    return updated;
  }

  async deleteTransferCreditApplication(applicationId: string): Promise<boolean> {
    // Also delete related evaluationuations and appeals
    const evaluationuations = Array.from(this.transferCreditEvaluations.values())
      .filter(evaluation => evaluation.applicationId === applicationId);
    evaluationuations.forEach(evaluation => this.transferCreditEvaluations.delete(evaluation.id));
    
    const appeals = Array.from(this.transferCreditAppeals.values())
      .filter(appeal => appeal.applicationId === applicationId);
    appeals.forEach(appeal => this.transferCreditAppeals.delete(appeal.id));
    
    return this.transferCreditApplications.delete(applicationId);
  }

  async generateApplicationNumber(tenantId: string): Promise<string> {
    const year = new Date().getFullYear();
    const existingApps = Array.from(this.transferCreditApplications.values())
      .filter(app => app.tenantId === tenantId);
    const nextNumber = existingApps.length + 1;
    return `TC${year}-${String(nextNumber).padStart(4, '0')}`;
  }

  // Transfer Credit Evaluation Management  
  async getAllTransferCreditEvaluations(applicationId: string): Promise<TransferCreditEvaluation[]> {
    return Array.from(this.transferCreditEvaluations.values())
      .filter(evaluation => evaluation.applicationId === applicationId);
  }

  async getTransferCreditEvaluation(evaluationuationId: string): Promise<TransferCreditEvaluation | undefined> {
    return this.transferCreditEvaluations.get(evaluationuationId);
  }

  async getTransferCreditEvaluationWithDetails(evaluationuationId: string): Promise<TransferCreditEvaluationWithDetails | undefined> {
    const evaluationuation = this.transferCreditEvaluations.get(evaluationuationId);
    if (!evaluationuation) return undefined;

    const application = this.transferCreditApplications.get(evaluationuation.applicationId);
    const equivalency = evaluationuation.equivalencyId ? 
      this.courseEquivalencies.get(evaluationuation.equivalencyId) : undefined;
    const internalCourse = evaluationuation.internalCourseId ?
      this.courses.get(evaluationuation.internalCourseId) : undefined;
    const evaluationuator = Array.from(this.students.values())
      .find(u => u.id === evaluationuation.evaluationuatedBy);
    const reviewer = evaluationuation.reviewedBy ?
      Array.from(this.students.values()).find(u => u.id === evaluationuation.reviewedBy) : undefined;

    if (!application || !evaluationuator) return undefined;

    return {
      ...evaluationuation,
      application,
      equivalency,
      internalCourse,
      evaluationuator: evaluationuator as any, // Type conversion for compatibility
      reviewer: reviewer as any
    };
  }

  async createTransferCreditEvaluation(insertEvaluation: InsertTransferCreditEvaluation): Promise<TransferCreditEvaluation> {
    const id = randomUUID();
    const evaluationuation: TransferCreditEvaluation = {
      ...insertEvaluation,
      id,
      decision: insertEvaluation.decision || "pending",
      evaluationuationMethod: insertEvaluation.evaluationuationMethod || "equivalency",
      conditions: insertEvaluation.conditions || {},
      evaluationuatedAt: insertEvaluation.evaluationuatedAt || new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.transferCreditEvaluations.set(id, evaluationuation);
    return evaluationuation;
  }

  async updateTransferCreditEvaluation(evaluationuationId: string, updates: Partial<InsertTransferCreditEvaluation>): Promise<TransferCreditEvaluation | undefined> {
    const evaluationuation = this.transferCreditEvaluations.get(evaluationuationId);
    if (!evaluationuation) return undefined;
    
    const updated = { ...evaluationuation, ...updates, updatedAt: new Date() };
    this.transferCreditEvaluations.set(evaluationuationId, updated);
    return updated;
  }

  async deleteTransferCreditEvaluation(evaluationuationId: string): Promise<boolean> {
    return this.transferCreditEvaluations.delete(evaluationuationId);
  }

  async bulkCreateTransferCreditEvaluations(request: BulkTransferCreditRequest): Promise<BulkTransferCreditResult> {
    const result: BulkTransferCreditResult = {
      successCount: 0,
      failureCount: 0,
      warnings: [],
      errors: [],
      createdEvaluations: []
    };

    for (const evaluationuationData of request.evaluationuations) {
      try {
        const insertEvaluation: InsertTransferCreditEvaluation = {
          tenantId: (await this.getTransferCreditApplication(request.applicationId))?.tenantId || "default-tenant",
          applicationId: request.applicationId,
          externalCourseCode: evaluationuationData.externalCourseCode,
          externalCourseTitle: evaluationuationData.externalCourseTitle,
          externalCreditHours: evaluationuationData.externalCreditHours,
          externalGrade: evaluationuationData.externalGrade,
          completionDate: evaluationuationData.completionDate ? new Date(evaluationuationData.completionDate) : undefined,
          equivalencyId: evaluationuationData.suggestedEquivalencyId,
          evaluationuatedBy: "system", // Would be actual user ID
          evaluationuatorReasoning: evaluationuationData.evaluationuatorNotes
        };

        const evaluationuation = await this.createTransferCreditEvaluation(insertEvaluation);
        result.createdEvaluations.push(evaluationuation);
        result.successCount++;
      } catch (error: any) {
        result.failureCount++;
        result.errors.push(`Failed to create evaluationuation for ${evaluationuationData.externalCourseCode}: ${error.message}`);
      }
    }

    return result;
  }

  // Stub implementations for remaining required methods
  async getAllArticulationAgreements(tenantId: string): Promise<ArticulationAgreement[]> {
    return Array.from(this.articulationAgreements.values())
      .filter(agreement => agreement.tenantId === tenantId);
  }

  async getArticulationAgreement(agreementId: string): Promise<ArticulationAgreement | undefined> {
    return this.articulationAgreements.get(agreementId);
  }

  async getArticulationAgreementsByInstitution(externalInstitutionId: string): Promise<ArticulationAgreement[]> {
    return Array.from(this.articulationAgreements.values())
      .filter(agreement => agreement.externalInstitutionId === externalInstitutionId);
  }

  async createArticulationAgreement(insertAgreement: InsertArticulationAgreement): Promise<ArticulationAgreement> {
    const id = randomUUID();
    const agreement: ArticulationAgreement = {
      ...insertAgreement,
      id,
      status: insertAgreement.status || "active",
      conditions: insertAgreement.conditions || {},
      exclusions: insertAgreement.exclusions || [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.articulationAgreements.set(id, agreement);
    return agreement;
  }

  async updateArticulationAgreement(agreementId: string, updates: Partial<InsertArticulationAgreement>): Promise<ArticulationAgreement | undefined> {
    const agreement = this.articulationAgreements.get(agreementId);
    if (!agreement) return undefined;
    
    const updated = { ...agreement, ...updates, updatedAt: new Date() };
    this.articulationAgreements.set(agreementId, updated);
    return updated;
  }

  async deleteArticulationAgreement(agreementId: string): Promise<boolean> {
    return this.articulationAgreements.delete(agreementId);
  }

  // Transfer Credit Appeals Management
  async getAllTransferCreditAppeals(applicationId: string): Promise<TransferCreditAppeal[]> {
    return Array.from(this.transferCreditAppeals.values())
      .filter(appeal => appeal.applicationId === applicationId);
  }

  async getTransferCreditAppeal(appealId: string): Promise<TransferCreditAppeal | undefined> {
    return this.transferCreditAppeals.get(appealId);
  }

  async createTransferCreditAppeal(insertAppeal: InsertTransferCreditAppeal): Promise<TransferCreditAppeal> {
    const id = randomUUID();
    const appeal: TransferCreditAppeal = {
      ...insertAppeal,
      id,
      status: insertAppeal.status || "submitted",
      additionalDocuments: insertAppeal.additionalDocuments || [],
      submittedAt: insertAppeal.submittedAt || new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.transferCreditAppeals.set(id, appeal);
    return appeal;
  }

  async updateTransferCreditAppeal(appealId: string, updates: Partial<InsertTransferCreditAppeal>): Promise<TransferCreditAppeal | undefined> {
    const appeal = this.transferCreditAppeals.get(appealId);
    if (!appeal) return undefined;
    
    const updated = { ...appeal, ...updates, updatedAt: new Date() };
    this.transferCreditAppeals.set(appealId, updated);
    return updated;
  }

  async resolveTransferCreditAppeal(appealId: string, resolution: string, reasoning: string, newEvaluationId?: string): Promise<TransferCreditAppeal | undefined> {
    const appeal = this.transferCreditAppeals.get(appealId);
    if (!appeal) return undefined;
    
    const updated = { 
      ...appeal, 
      resolution: resolution as any,
      resolutionReasoning: reasoning,
      newEvaluationId,
      status: "resolved",
      resolvedAt: new Date(),
      updatedAt: new Date() 
    };
    this.transferCreditAppeals.set(appealId, updated);
    return updated;
  }

  // Statistics and Analytics
  async getTransferCreditStatistics(tenantId: string, dateRange?: { start: string; end: string }): Promise<TransferCreditStatistics> {
    const applications = Array.from(this.transferCreditApplications.values())
      .filter(app => app.tenantId === tenantId);

    let filteredApps = applications;
    if (dateRange) {
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);
      filteredApps = applications.filter(app => 
        app.submittedAt >= startDate && app.submittedAt <= endDate);
    }

    const totalApplications = filteredApps.length;
    const pendingApplications = filteredApps.filter(app => 
      app.status === "submitted" || app.status === "under_review").length;
    const completedApplications = filteredApps.filter(app => 
      app.status === "approved" || app.status === "rejected").length;

    // Calculate average processing time for completed applications
    const completedAppsWithTimes = filteredApps.filter(app => 
      app.completedAt && (app.status === "approved" || app.status === "rejected"));
    const averageProcessingTime = completedAppsWithTimes.length > 0 ? 
      completedAppsWithTimes.reduce((sum, app) => {
        const processingTime = (app.completedAt!.getTime() - app.submittedAt.getTime()) / (1000 * 60 * 60 * 24);
        return sum + processingTime;
      }, 0) / completedAppsWithTimes.length : 0;

    const approvedApps = filteredApps.filter(app => app.status === "approved").length;
    const approvalRate = totalApplications > 0 ? (approvedApps / totalApplications) * 100 : 0;

    // Top external institutions
    const institutionCounts = new Map<string, number>();
    filteredApps.forEach(app => {
      const name = app.institutionName;
      institutionCounts.set(name, (institutionCounts.get(name) || 0) + 1);
    });

    const topExternalInstitutions = Array.from(institutionCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([institutionName, applicationCount]) => ({ institutionName, applicationCount }));

    // Credits by subject area (simplified)
    const creditsBySubjectArea: Record<string, number> = {};
    const evaluationuations = Array.from(this.transferCreditEvaluations.values())
      .filter(evaluation => {
        const app = this.transferCreditApplications.get(evaluation.applicationId);
        return app && app.tenantId === tenantId && evaluation.decision === "approved";
      });
    
    evaluationuations.forEach(evaluation => {
      const subjectArea = evaluation.subjectArea || "General Electives";
      const credits = parseFloat(evaluation.transferCreditValue?.toString() || "0");
      creditsBySubjectArea[subjectArea] = (creditsBySubjectArea[subjectArea] || 0) + credits;
    });

    return {
      totalApplications,
      pendingApplications,
      completedApplications,
      averageProcessingTime,
      approvalRate,
      topExternalInstitutions,
      creditsBySubjectArea
    };
  }

  async getEvaluatorWorkload(evaluationuatorId: string): Promise<{ pending: number; inProgress: number; completed: number }> {
    const applications = Array.from(this.transferCreditApplications.values())
      .filter(app => app.assignedEvaluatorId === evaluationuatorId);

    const pending = applications.filter(app => app.status === "submitted").length;
    const inProgress = applications.filter(app => app.status === "under_review").length;
    const completed = applications.filter(app => 
      app.status === "approved" || app.status === "rejected").length;

    return { pending, inProgress, completed };
  }

  async getInstitutionTransferHistory(externalInstitutionId: string): Promise<{ applications: number; approvalRate: number; avgProcessingTime: number }> {
    const applications = Array.from(this.transferCreditApplications.values())
      .filter(app => app.externalInstitutionId === externalInstitutionId);

    const totalApplications = applications.length;
    const approvedApps = applications.filter(app => app.status === "approved").length;
    const approvalRate = totalApplications > 0 ? (approvedApps / totalApplications) * 100 : 0;

    const completedApps = applications.filter(app => app.completedAt);
    const avgProcessingTime = completedApps.length > 0 ? 
      completedApps.reduce((sum, app) => {
        const processingTime = (app.completedAt!.getTime() - app.submittedAt.getTime()) / (1000 * 60 * 60 * 24);
        return sum + processingTime;
      }, 0) / completedApps.length : 0;

    return {
      applications: totalApplications,
      approvalRate,
      avgProcessingTime
    };
  }

  // Audit and Compliance
  async logTransferCreditAction(action: string, entityType: string, entityId: string, performedBy: string, details?: any): Promise<void> {
    const id = randomUUID();
    const auditEntry: TransferCreditAuditTrail = {
      id,
      // SECURITY: Mock data should use a non-production tenant ID
      tenantId: "mock-university-tenant", // Would be derived from context
      entityType,
      entityId,
      action,
      performedBy,
      performedAt: new Date(),
      fieldChanged: details?.fieldChanged,
      oldValue: details?.oldValue,
      newValue: details?.newValue,
      changeReason: details?.changeReason,
      ipAddress: details?.ipAddress,
      userAgent: details?.userAgent,
      sessionId: details?.sessionId,
      createdAt: new Date()
    };
    this.transferCreditAuditTrail.set(id, auditEntry);
  }

  async getTransferCreditAuditTrail(entityId: string, entityType?: string): Promise<TransferCreditAuditTrail[]> {
    return Array.from(this.transferCreditAuditTrail.values())
      .filter(entry => 
        entry.entityId === entityId && 
        (!entityType || entry.entityType === entityType)
      )
      .sort((a, b) => b.performedAt.getTime() - a.performedAt.getTime());
  }

  // ADVISOR DASHBOARD SYSTEM IMPLEMENTATION

  // Advisor Dashboard Summary and Overview
  async getAdvisorDashboardSummary(advisorId: string): Promise<AdvisorDashboardSummary> {
    const assignedStudents = await this.getAssignedStudents(advisorId);
    const alerts = await this.getAdvisorAlerts(advisorId, { status: "active" });
    const highPriorityAlerts = alerts.filter(a => a.severity === "high" || a.severity === "critical").length;
    const studentsAtRisk = assignedStudents.filter(s => {
      // Simple risk calculation based on GPA
      const gpa = parseFloat(s.gpa || "0");
      return gpa < 2.5;
    }).length;

    const upcomingMeetings = await this.getUpcomingMeetings(advisorId);
    const overdueMeetings = await this.getOverdueMeetings(advisorId);

    return {
      advisorId,
      tenantId: assignedStudents[0]?.tenantId || "default-tenant",
      totalStudents: assignedStudents.length,
      activeAlerts: alerts.length,
      highPriorityAlerts,
      studentsAtRisk,
      upcomingMeetings: upcomingMeetings.length,
      overdueMeetings: overdueMeetings.length,
      lastUpdated: new Date().toISOString(),
    };
  }

  async getAdvisorStudentList(advisorId: string, filters?: { riskLevel?: string; searchQuery?: string; sortBy?: string; sortOrder?: string }): Promise<AdvisorStudentList> {
    const assignedStudents = await this.getAssignedStudents(advisorId);
    const studentSummaries: StudentSummaryForAdvisor[] = [];

    for (const student of assignedStudents) {
      const progress = await this.calculateStudentProgress(student.id);
      const recentActivity = await this.getRecentInteractionsByStudent(student.id, 3);
      const activeAlerts = await this.getAdvisorAlerts(advisorId, { status: "active" });
      const studentAlerts = activeAlerts.filter(a => a.studentId === student.id);
      
      // Calculate risk level based on GPA and progress
      const gpa = parseFloat(student.gpa || "0");
      let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
      if (gpa < 2.0) riskLevel = 'critical';
      else if (gpa < 2.5) riskLevel = 'high';
      else if (gpa < 3.0) riskLevel = 'medium';

      // Calculate progress trend (simplified)
      const progressTrend: 'improving' | 'stable' | 'declining' = 'stable';
      
      const lastInteraction = recentActivity[0];
      const lastContact = lastInteraction?.completedAt?.toISOString() || '';
      const nextScheduledMeeting = lastInteraction?.nextMeetingScheduled?.toISOString();

      studentSummaries.push({
        student,
        progress: progress!,
        recentActivity,
        activeAlerts: studentAlerts,
        riskLevel,
        lastContact,
        nextScheduledMeeting,
        progressTrend,
      });
    }

    // Apply filters
    let filteredStudents = studentSummaries;
    if (filters?.riskLevel) {
      filteredStudents = filteredStudents.filter(s => s.riskLevel === filters.riskLevel);
    }
    if (filters?.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filteredStudents = filteredStudents.filter(s => 
        s.student.firstName.toLowerCase().includes(query) ||
        s.student.lastName.toLowerCase().includes(query) ||
        s.student.major.toLowerCase().includes(query)
      );
    }

    // Sort
    if (filters?.sortBy) {
      filteredStudents.sort((a, b) => {
        const aVal = a.student[filters.sortBy as keyof Student] || '';
        const bVal = b.student[filters.sortBy as keyof Student] || '';
        const comparison = aVal.toString().localeCompare(bVal.toString());
        return filters.sortOrder === 'desc' ? -comparison : comparison;
      });
    }

    const summary = {
      onTrack: studentSummaries.filter(s => s.riskLevel === 'low').length,
      atRisk: studentSummaries.filter(s => s.riskLevel === 'medium').length,
      critical: studentSummaries.filter(s => s.riskLevel === 'critical').length,
      needsAttention: studentSummaries.filter(s => s.activeAlerts.length > 0).length,
    };

    return {
      students: filteredStudents,
      totalCount: filteredStudents.length,
      summary,
    };
  }

  // Alert Management
  async getAdvisorAlerts(advisorId: string, filters?: { severity?: string; status?: string; alertType?: string }): Promise<AdvisorAlert[]> {
    let alerts = Array.from(this.advisorAlerts.values()).filter(a => a.advisorId === advisorId);
    
    if (filters?.severity) {
      alerts = alerts.filter(a => a.severity === filters.severity);
    }
    if (filters?.status) {
      alerts = alerts.filter(a => a.status === filters.status);
    }
    if (filters?.alertType) {
      alerts = alerts.filter(a => a.alertType === filters.alertType);
    }

    return alerts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createAdvisorAlert(alert: InsertAdvisorAlert): Promise<AdvisorAlert> {
    const id = randomUUID();
    const newAlert: AdvisorAlert = {
      id,
      ...alert,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.advisorAlerts.set(id, newAlert);
    return newAlert;
  }

  async updateAdvisorAlert(alertId: string, updates: Partial<InsertAdvisorAlert>): Promise<AdvisorAlert | undefined> {
    const alert = this.advisorAlerts.get(alertId);
    if (!alert) return undefined;

    const updated = { ...alert, ...updates, updatedAt: new Date() };
    this.advisorAlerts.set(alertId, updated);
    return updated;
  }

  async acknowledgeAlert(alertId: string, advisorId: string): Promise<AdvisorAlert | undefined> {
    return this.updateAdvisorAlert(alertId, {
      acknowledgedAt: new Date(),
      acknowledgedBy: advisorId,
      status: "acknowledged"
    });
  }

  async resolveAlert(alertId: string, advisorId: string, resolutionNotes?: string): Promise<AdvisorAlert | undefined> {
    return this.updateAdvisorAlert(alertId, {
      resolvedAt: new Date(),
      resolutionNotes,
      status: "resolved"
    });
  }

  async dismissAlert(alertId: string, advisorId: string): Promise<AdvisorAlert | undefined> {
    return this.updateAdvisorAlert(alertId, {
      acknowledgedAt: new Date(),
      acknowledgedBy: advisorId,
      status: "dismissed"
    });
  }

  // Student Progress Monitoring
  async getStudentProgressHistory(studentId: string, limit: number = 10): Promise<StudentProgressSnapshot[]> {
    return Array.from(this.studentProgressSnapshots.values())
      .filter(s => s.studentId === studentId)
      .sort((a, b) => b.snapshotDate.getTime() - a.snapshotDate.getTime())
      .slice(0, limit);
  }

  async createStudentProgressSnapshot(snapshot: InsertStudentProgressSnapshot): Promise<StudentProgressSnapshot> {
    const id = randomUUID();
    const newSnapshot: StudentProgressSnapshot = {
      id,
      ...snapshot,
      createdAt: new Date(),
    };
    this.studentProgressSnapshots.set(id, newSnapshot);
    return newSnapshot;
  }

  async getStudentRiskAssessment(studentId: string, authContext?: AuthContext): Promise<{ riskLevel: string; factors: string[]; recommendations: string[] }> {
    const student = await this.getStudent(studentId, authContext || {
      userId: 'system',
      tenantId: 'mock-university-tenant',
      role: 'system',
      permissions: []
    });
    const progress = await this.calculateStudentProgress(studentId);
    
    if (!student || !progress) {
      return { riskLevel: 'unknown', factors: [], recommendations: [] };
    }

    const factors: string[] = [];
    const recommendations: string[] = [];
    let riskLevel = 'low';

    const gpa = parseFloat(student.gpa || "0");
    if (gpa < 2.0) {
      factors.push('GPA below 2.0');
      recommendations.push('Schedule immediate academic support meeting');
      riskLevel = 'critical';
    } else if (gpa < 2.5) {
      factors.push('GPA below 2.5');
      recommendations.push('Consider tutoring or study skills workshop');
      riskLevel = 'high';
    } else if (gpa < 3.0) {
      factors.push('GPA below 3.0');
      recommendations.push('Monitor academic performance closely');
      riskLevel = 'medium';
    }

    const completionRate = progress.totalCreditsEarned / progress.totalCreditsRequired;
    if (completionRate < 0.5 && student.enrollmentYear < new Date().getFullYear() - 1) {
      factors.push('Behind expected credit completion schedule');
      recommendations.push('Review course load and graduation timeline');
      if (riskLevel === 'low') riskLevel = 'medium';
    }

    return { riskLevel, factors, recommendations };
  }

  async generateProgressSnapshot(studentId: string, academicTerm: string): Promise<StudentProgressSnapshot> {
    const progress = await this.calculateStudentProgress(studentId);
    const riskAssessment = await this.getStudentRiskAssessment(studentId);
    
    if (!progress) {
      throw new Error('Student progress not found');
    }

    const snapshot: InsertStudentProgressSnapshot = {
      tenantId: progress.tenantId,
      studentId,
      academicTerm,
      totalCreditsEarned: progress.totalCreditsEarned.toString(),
      totalCreditsInProgress: progress.totalCreditsInProgress.toString(),
      gpa: progress.gpa.toString(),
      onTrackForGraduation: riskAssessment.riskLevel === 'low',
      estimatedGraduation: progress.estimatedGraduation,
      riskLevel: riskAssessment.riskLevel,
      requirementProgress: progress.requirementProgress,
      changesFromPrevious: {},
      lastAdvisorMeeting: null,
      advisorNotes: null,
    };

    return this.createStudentProgressSnapshot(snapshot);
  }

  // Advisor-Student Interaction Tracking
  async getAdvisorStudentInteractions(advisorId: string, studentId?: string, limit: number = 20): Promise<AdvisorStudentInteraction[]> {
    let interactions = Array.from(this.advisorStudentInteractions.values())
      .filter(i => i.advisorId === advisorId);
    
    if (studentId) {
      interactions = interactions.filter(i => i.studentId === studentId);
    }

    return interactions
      .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime())
      .slice(0, limit);
  }

  async createAdvisorStudentInteraction(interaction: InsertAdvisorStudentInteraction): Promise<AdvisorStudentInteraction> {
    const id = randomUUID();
    const newInteraction: AdvisorStudentInteraction = {
      id,
      ...interaction,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.advisorStudentInteractions.set(id, newInteraction);
    return newInteraction;
  }

  async updateAdvisorStudentInteraction(interactionId: string, updates: Partial<InsertAdvisorStudentInteraction>): Promise<AdvisorStudentInteraction | undefined> {
    const interaction = this.advisorStudentInteractions.get(interactionId);
    if (!interaction) return undefined;

    const updated = { ...interaction, ...updates, updatedAt: new Date() };
    this.advisorStudentInteractions.set(interactionId, updated);
    return updated;
  }

  async getRecentInteractionsByStudent(studentId: string, limit: number = 5): Promise<AdvisorStudentInteraction[]> {
    return Array.from(this.advisorStudentInteractions.values())
      .filter(i => i.studentId === studentId)
      .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime())
      .slice(0, limit);
  }

  async getUpcomingMeetings(advisorId: string): Promise<AdvisorStudentInteraction[]> {
    const now = new Date();
    return Array.from(this.advisorStudentInteractions.values())
      .filter(i => i.advisorId === advisorId && i.scheduledAt && i.scheduledAt > now)
      .sort((a, b) => a.scheduledAt!.getTime() - b.scheduledAt!.getTime());
  }

  async getOverdueMeetings(advisorId: string): Promise<AdvisorStudentInteraction[]> {
    const now = new Date();
    return Array.from(this.advisorStudentInteractions.values())
      .filter(i => 
        i.advisorId === advisorId && 
        i.followUpBy && 
        i.followUpBy < now &&
        (!i.completedAt || i.completedAt < i.followUpBy)
      )
      .sort((a, b) => a.followUpBy!.getTime() - b.followUpBy!.getTime());
  }

  // Student Monitoring and Analytics
  async getStudentsAtRisk(advisorId: string): Promise<StudentSummaryForAdvisor[]> {
    const studentList = await this.getAdvisorStudentList(advisorId);
    return studentList.students.filter(s => s.riskLevel === 'high' || s.riskLevel === 'critical');
  }

  async getStudentEngagementMetrics(advisorId: string, dateRange?: { start: Date; end: Date }): Promise<{ engaged: number; neutral: number; resistant: number; distressed: number }> {
    let interactions = Array.from(this.advisorStudentInteractions.values())
      .filter(i => i.advisorId === advisorId);

    if (dateRange) {
      interactions = interactions.filter(i => 
        i.completedAt >= dateRange.start && i.completedAt <= dateRange.end
      );
    }

    const engaged = interactions.filter(i => i.studentEngagement === 'engaged').length;
    const neutral = interactions.filter(i => i.studentEngagement === 'neutral').length;
    const resistant = interactions.filter(i => i.studentEngagement === 'resistant').length;
    const distressed = interactions.filter(i => i.studentEngagement === 'distressed').length;

    return { engaged, neutral, resistant, distressed };
  }

  async getAdvisorCaseload(advisorId: string): Promise<{ totalStudents: number; byRiskLevel: Record<string, number>; byMajor: Record<string, number> }> {
    const studentList = await this.getAdvisorStudentList(advisorId);
    const byRiskLevel: Record<string, number> = {};
    const byMajor: Record<string, number> = {};

    studentList.students.forEach(s => {
      byRiskLevel[s.riskLevel] = (byRiskLevel[s.riskLevel] || 0) + 1;
      byMajor[s.student.major] = (byMajor[s.student.major] || 0) + 1;
    });

    return {
      totalStudents: studentList.students.length,
      byRiskLevel,
      byMajor,
    };
  }

  async generateStudentProgressTrend(studentId: string): Promise<{ trend: string; confidence: number; details: any }> {
    const history = await this.getStudentProgressHistory(studentId, 5);
    
    if (history.length < 2) {
      return { trend: 'insufficient_data', confidence: 0, details: { message: 'Not enough historical data' } };
    }

    // Simple trend analysis based on GPA changes
    const recent = history[0];
    const previous = history[1];
    
    const recentGpa = parseFloat(recent.gpa.toString());
    const previousGpa = parseFloat(previous.gpa.toString());
    
    const gpaChange = recentGpa - previousGpa;
    
    let trend = 'stable';
    let confidence = 0.7;
    
    if (gpaChange > 0.2) {
      trend = 'improving';
      confidence = 0.8;
    } else if (gpaChange < -0.2) {
      trend = 'declining';
      confidence = 0.8;
    }

    return {
      trend,
      confidence,
      details: {
        gpaChange,
        dataPoints: history.length,
        timespan: `${history[history.length - 1].academicTerm} to ${recent.academicTerm}`
      }
    };
  }
  // =============================================================================
  // ROTC PROGRAM MANAGEMENT IMPLEMENTATION
  // =============================================================================

  // ROTC Program Management
  async getRotcProgram(programId: string): Promise<RotcProgram | undefined> {
    return this.rotcPrograms.get(programId);
  }

  async getRotcProgramByBranch(tenantId: string, branch: string): Promise<RotcProgram | undefined> {
    return Array.from(this.rotcPrograms.values())
      .find(program => program.tenantId === tenantId && program.branch.toLowerCase() === branch.toLowerCase());
  }

  async createRotcProgram(insertProgram: InsertRotcProgram): Promise<RotcProgram> {
    const id = randomUUID();
    const program: RotcProgram = {
      ...insertProgram,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.rotcPrograms.set(id, program);
    return program;
  }

  async getAllRotcPrograms(tenantId: string): Promise<RotcProgram[]> {
    return Array.from(this.rotcPrograms.values()).filter(p => p.tenantId === tenantId);
  }

  // ROTC Cadet Management
  async getRotcCadet(cadetId: string): Promise<RotcCadet | undefined> {
    return this.rotcCadets.get(cadetId);
  }

  async getRotcCadetByStudent(studentId: string): Promise<RotcCadet | undefined> {
    return Array.from(this.rotcCadets.values())
      .find(cadet => cadet.studentId === studentId);
  }

  async getRotcCadetsByProgram(rotcProgramId: string): Promise<RotcCadet[]> {
    return Array.from(this.rotcCadets.values())
      .filter(cadet => cadet.rotcProgramId === rotcProgramId);
  }

  async createRotcCadet(insertCadet: InsertRotcCadet): Promise<RotcCadet> {
    const id = randomUUID();
    const cadet: RotcCadet = {
      ...insertCadet,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.rotcCadets.set(id, cadet);
    return cadet;
  }

  async updateRotcCadet(cadetId: string, updates: Partial<InsertRotcCadet>): Promise<RotcCadet | undefined> {
    const cadet = this.rotcCadets.get(cadetId);
    if (!cadet) return undefined;
    
    const updated = { ...cadet, ...updates, updatedAt: new Date() };
    this.rotcCadets.set(cadetId, updated);
    return updated;
  }

  // ROTC Course Requirements
  async getRotcCourseRequirement(requirementId: string): Promise<RotcCourseRequirement | undefined> {
    return this.rotcCourseRequirements.get(requirementId);
  }

  async getRotcCoursesByLevel(rotcProgramId: string, academicLevel: string): Promise<RotcCourseRequirement[]> {
    return Array.from(this.rotcCourseRequirements.values())
      .filter(req => req.rotcProgramId === rotcProgramId && req.academicLevel === academicLevel);
  }

  async createRotcCourseRequirement(insertRequirement: InsertRotcCourseRequirement): Promise<RotcCourseRequirement> {
    const id = randomUUID();
    const requirement: RotcCourseRequirement = {
      ...insertRequirement,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.rotcCourseRequirements.set(id, requirement);
    return requirement;
  }

  async getRotcCommissioningRequirements(cadetId: string): Promise<RotcCourseRequirement[]> {
    const cadet = await this.getRotcCadet(cadetId);
    if (!cadet) return [];
    
    return Array.from(this.rotcCourseRequirements.values())
      .filter(req => req.rotcProgramId === cadet.rotcProgramId && req.isRequired);
  }

  // ROTC Training Events
  async getRotcTrainingEvent(eventId: string): Promise<RotcTrainingEvent | undefined> {
    return this.rotcTrainingEvents.get(eventId);
  }

  async getRotcEventsByProgram(rotcProgramId: string): Promise<RotcTrainingEvent[]> {
    return Array.from(this.rotcTrainingEvents.values())
      .filter(event => event.rotcProgramId === rotcProgramId);
  }

  async getRotcEventsByType(rotcProgramId: string, eventType: string): Promise<RotcTrainingEvent[]> {
    return Array.from(this.rotcTrainingEvents.values())
      .filter(event => event.rotcProgramId === rotcProgramId && event.eventType === eventType);
  }

  async createRotcTrainingEvent(insertEvent: InsertRotcTrainingEvent): Promise<RotcTrainingEvent> {
    const id = randomUUID();
    const event: RotcTrainingEvent = {
      ...insertEvent,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.rotcTrainingEvents.set(id, event);
    return event;
  }

  // ROTC Fitness Tracking
  async getRotcFitnessRecord(recordId: string): Promise<RotcFitnessRecord | undefined> {
    return this.rotcFitnessRecords.get(recordId);
  }

  async getRotcFitnessRecordsByCadet(cadetId: string): Promise<RotcFitnessRecord[]> {
    return Array.from(this.rotcFitnessRecords.values())
      .filter(record => record.cadetId === cadetId)
      .sort((a, b) => b.testDate.getTime() - a.testDate.getTime());
  }

  async createRotcFitnessRecord(insertRecord: InsertRotcFitnessRecord): Promise<RotcFitnessRecord> {
    const id = randomUUID();
    const record: RotcFitnessRecord = {
      ...insertRecord,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.rotcFitnessRecords.set(id, record);
    return record;
  }

  // ROTC Dashboard and Analytics
  async getRotcDashboardSummary(cadetId: string): Promise<RotcDashboardSummary> {
    const cadet = await this.getRotcCadet(cadetId);
    if (!cadet) throw new Error('Cadet not found');
    
    const program = await this.getRotcProgram(cadet.rotcProgramId);
    const requirements = await this.getRotcCommissioningRequirements(cadetId);
    const fitnessRecords = await this.getRotcFitnessRecordsByCadet(cadetId);
    const upcomingEvents = await this.getRotcEventsByProgram(cadet.rotcProgramId);
    
    return {
      cadetId,
      programName: program?.name || 'Unknown Program',
      branch: program?.branch || 'Unknown',
      currentMsLevel: cadet.currentMsLevel,
      gpa: cadet.gpa,
      commissioningDate: cadet.expectedCommissioningDate,
      contractStatus: cadet.contractStatus,
      requirementsProgress: {
        completed: requirements.filter(r => r.isCompleted).length,
        total: requirements.length
      },
      fitnessStatus: fitnessRecords[0] ? {
        lastTestDate: fitnessRecords[0].testDate.toISOString(),
        score: fitnessRecords[0].overallScore,
        passed: fitnessRecords[0].passed
      } : null,
      upcomingEvents: upcomingEvents.filter(e => e.eventDate > new Date()).slice(0, 5),
      alerts: []
    };
  }

  async getRotcCommissioningTimeline(request: RotcCommissioningTimelineRequest): Promise<RotcCommissioningTimelineResult> {
    const cadet = await this.getRotcCadet(request.cadetId);
    if (!cadet) throw new Error('Cadet not found');
    
    const requirements = await this.getRotcCommissioningRequirements(request.cadetId);
    
    return {
      cadetId: request.cadetId,
      timeline: requirements.map(req => ({
        milestone: req.courseCode,
        description: req.description || `Complete ${req.courseCode}`,
        targetDate: req.deadline?.toISOString() || '',
        status: req.isCompleted ? 'completed' : 'pending',
        requirements: [req.courseCode]
      })),
      estimatedCommissioningDate: cadet.expectedCommissioningDate?.toISOString() || '',
      riskFactors: []
    };
  }

  async getRotcProgramStatistics(rotcProgramId: string): Promise<{
    totalCadets: number;
    cadetsByLevel: Record<string, number>;
    averageGpa: number;
    fitnessPassRate: number;
    commissioningRate: number;
  }> {
    const cadets = await this.getRotcCadetsByProgram(rotcProgramId);
    const cadetsByLevel: Record<string, number> = {};
    
    cadets.forEach(cadet => {
      cadetsByLevel[cadet.currentMsLevel] = (cadetsByLevel[cadet.currentMsLevel] || 0) + 1;
    });
    
    const averageGpa = cadets.reduce((sum, cadet) => sum + (cadet.gpa || 0), 0) / cadets.length || 0;
    
    return {
      totalCadets: cadets.length,
      cadetsByLevel,
      averageGpa,
      fitnessPassRate: 0.85,
      commissioningRate: 0.78
    };
  }

  // =============================================================================
  // CAREER PATHWAY MANAGEMENT IMPLEMENTATION
  // =============================================================================

  // Career Pathways Management
  async getCareerPathway(pathwayId: string): Promise<CareerPathway | undefined> {
    return this.careerPathways.get(pathwayId);
  }

  async getCareerPathwaysByIndustry(tenantId: string, industryCategory: string): Promise<CareerPathway[]> {
    return Array.from(this.careerPathways.values())
      .filter(pathway => pathway.tenantId === tenantId && pathway.industryCategory === industryCategory);
  }

  async getCareerPathwaysByMajor(tenantId: string, major: string): Promise<CareerPathway[]> {
    return Array.from(this.careerPathways.values())
      .filter(pathway => pathway.tenantId === tenantId && pathway.alignedMajors.includes(major));
  }

  async createCareerPathway(insertPathway: InsertCareerPathway): Promise<CareerPathway> {
    const id = randomUUID();
    const pathway: CareerPathway = {
      ...insertPathway,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.careerPathways.set(id, pathway);
    return pathway;
  }

  async getAllCareerPathways(tenantId: string): Promise<CareerPathway[]> {
    return Array.from(this.careerPathways.values()).filter(p => p.tenantId === tenantId);
  }

  // Professional Certifications
  async getProfessionalCertification(certificationId: string): Promise<ProfessionalCertification | undefined> {
    return this.professionalCertifications.get(certificationId);
  }

  async getCertificationsByIndustry(tenantId: string, industryCategory: string): Promise<ProfessionalCertification[]> {
    return Array.from(this.professionalCertifications.values())
      .filter(cert => cert.tenantId === tenantId && cert.industryCategory === industryCategory);
  }

  async createProfessionalCertification(insertCert: InsertProfessionalCertification): Promise<ProfessionalCertification> {
    const id = randomUUID();
    const certification: ProfessionalCertification = {
      ...insertCert,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.professionalCertifications.set(id, certification);
    return certification;
  }

  // Student Career Planning
  async getStudentCareerPlanning(studentId: string): Promise<StudentCareerPlanning | undefined> {
    return Array.from(this.studentCareerPlanning.values())
      .find(planning => planning.studentId === studentId);
  }

  async createStudentCareerPlanning(insertPlanning: InsertStudentCareerPlanning): Promise<StudentCareerPlanning> {
    const id = randomUUID();
    const planning: StudentCareerPlanning = {
      ...insertPlanning,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.studentCareerPlanning.set(id, planning);
    return planning;
  }

  async updateStudentCareerPlanning(planningId: string, updates: Partial<InsertStudentCareerPlanning>): Promise<StudentCareerPlanning | undefined> {
    const planning = this.studentCareerPlanning.get(planningId);
    if (!planning) return undefined;
    
    const updated = { ...planning, ...updates, updatedAt: new Date() };
    this.studentCareerPlanning.set(planningId, updated);
    return updated;
  }

  // Career Pathway Analytics
  async getCareerPathwayAnalysis(request: CareerPathwayAnalysisRequest, authContext?: AuthContext): Promise<CareerPathwayAnalysisResult> {
    const student = await this.getStudent(request.studentId, authContext || {
      userId: 'system',
      tenantId: 'mock-university-tenant',
      role: 'system',
      permissions: []
    });
    if (!student) throw new Error('Student not found');
    
    const pathways = await this.getCareerPathwaysByMajor(student.tenantId, student.major);
    const certifications = await this.getCertificationsByIndustry(student.tenantId, request.industryPreference || 'technology');
    const careerPlanning = await this.getStudentCareerPlanning(request.studentId);
    
    return {
      studentId: request.studentId,
      recommendedPathways: pathways.slice(0, 5),
      skillsGapAnalysis: {
        currentSkills: careerPlanning?.currentSkills || [],
        requiredSkills: pathways.flatMap(p => p.requiredSkills).slice(0, 10),
        missingSkills: [],
        developmentRecommendations: []
      },
      certificationRecommendations: certifications.slice(0, 3),
      industryTrends: {
        growthRate: 0.15,
        salaryTrend: 'increasing',
        demandLevel: 'high',
        emergingSkills: []
      },
      jobMarketAnalysis: {
        localOpportunities: 25,
        remoteOpportunities: 150,
        averageSalaryRange: { min: 65000, max: 95000 },
        topHiringCompanies: []
      },
      timelineToEmployment: '3-6 months'
    };
  }

  async getSkillsGapAnalysis(request: SkillsGapAnalysisRequest): Promise<SkillsGapAnalysisResult> {
    const pathways = await this.getCareerPathwaysByIndustry(request.tenantId, request.targetIndustry);
    const requiredSkills = pathways.flatMap(p => p.requiredSkills);
    
    return {
      targetIndustry: request.targetIndustry,
      currentSkills: request.currentSkills,
      requiredSkills: [...new Set(requiredSkills)],
      skillsGap: requiredSkills.filter(skill => !request.currentSkills.includes(skill)),
      developmentPlan: {
        prioritySkills: [],
        learningResources: [],
        estimatedTimeframe: '6-12 months'
      },
      certificationRecommendations: []
    };
  }

  // MISSING STORAGE METHODS - IMPLEMENTATION REQUIRED FOR CRITICAL ENDPOINTS

  async getAcademicPlanningPreferences(studentId: string): Promise<AcademicPlanningPreferences | undefined> {
    // For development, return mock preferences for the student
    // In a real implementation, this would query the academicPlanningPreferences storage map
    
    const student = this.students.get(studentId);
    if (!student) {
      return undefined;
    }

    // Return comprehensive mock academic planning preferences
    const mockPreferences: AcademicPlanningPreferences = {
      id: randomUUID(),
      studentId: studentId,
      
      // Schedule preferences
      preferredStartTime: "08:00",
      preferredEndTime: "16:00", 
      preferredDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      maxDailyHours: "8.0",
      breakBetweenClasses: 15,
      
      // Workload preferences
      maxCreditHours: "18.0",
      preferredWorkload: "moderate",
      maxWeeklyStudyHours: "20.0",
      
      // Course preferences
      preferredInstructors: [],
      avoidInstructors: [],
      preferredDeliveryModes: ["in_person", "hybrid"],
      preferredCourseTypes: ["lecture", "lab"],
      
      // Constraints and limitations
      workSchedule: {
        hasJob: false,
        workDays: [],
        workHours: null
      },
      familyCommitments: {
        hasCommitments: false,
        commitmentType: null,
        timeConstraints: []
      },
      transportationLimitations: {
        hasLimitations: false,
        transportType: "personal_vehicle",
        constraints: []
      },
      healthConsiderations: {
        hasConsiderations: false,
        accommodationsNeeded: [],
        scheduleImpact: null
      },
      
      // Goals and priorities
      graduationTarget: student.expectedGraduation || "Spring 2026",
      gpaGoal: "3.50",
      careerGoals: [student.major || "Business Administration"],
      priorityAreas: ["core_courses", "major_requirements"],
      
      // AI assistance preferences
      aiAssistanceLevel: "moderate",
      riskTolerance: "medium",
      notificationPreferences: {
        emailNotifications: true,
        smsNotifications: false,
        inAppNotifications: true,
        reminderFrequency: "weekly"
      },
      
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return mockPreferences;
  }

  async getGpaTrends(studentId: string, dateRange?: { start: Date; end: Date }): Promise<{ trends: Array<{ term: string; gpa: number; credits: number }>; analysis: string }> {
    // For development, return mock GPA trends for the student
    // In a real implementation, this would query enrollment and grade data
    
    const student = this.students.get(studentId);
    if (!student) {
      throw new Error('Student not found');
    }

    // Generate realistic mock GPA trends based on student's current GPA
    const currentGpa = parseFloat(student.gpa || "3.50");
    const trends = [];
    
    // Generate trends for the last 6 terms (3 academic years)
    const academicYears = [2022, 2023, 2024];
    const terms = ["Fall", "Spring"];
    
    let runningGpa = Math.max(2.0, currentGpa - 0.8); // Start lower and show improvement
    const variance = 0.15; // Small variance between terms
    
    for (const year of academicYears) {
      for (const term of terms) {
        const termName = `${term} ${year}`;
        
        // Add some realistic variation
        const gpaChange = (Math.random() - 0.5) * variance;
        runningGpa = Math.min(4.0, Math.max(2.0, runningGpa + gpaChange));
        
        // Gradually improve toward current GPA
        const improvementFactor = 0.1;
        if (runningGpa < currentGpa) {
          runningGpa += improvementFactor;
        }
        
        // Random credit hours between 12-18
        const credits = 12 + Math.floor(Math.random() * 7);
        
        trends.push({
          term: termName,
          gpa: Math.round(runningGpa * 100) / 100, // Round to 2 decimal places
          credits: credits
        });
      }
    }
    
    // Sort by term chronologically and take most recent 6 terms
    const recentTrends = trends.slice(-6);
    
    // Generate analysis based on the trend
    const firstGpa = recentTrends[0]?.gpa || currentGpa;
    const lastGpa = recentTrends[recentTrends.length - 1]?.gpa || currentGpa;
    const trendDirection = lastGpa > firstGpa ? "improving" : lastGpa < firstGpa ? "declining" : "stable";
    const gpaChange = Math.abs(lastGpa - firstGpa);
    
    let analysis = `Your academic performance shows a ${trendDirection} trend over the past 6 terms. `;
    
    if (trendDirection === "improving") {
      analysis += `Your GPA has improved by ${gpaChange.toFixed(2)} points, demonstrating consistent academic growth. `;
    } else if (trendDirection === "declining") {
      analysis += `Your GPA has declined by ${gpaChange.toFixed(2)} points, which may require attention to study strategies or course load management. `;
    } else {
      analysis += `Your GPA has remained relatively stable, showing consistency in your academic performance. `;
    }
    
    const avgCredits = recentTrends.reduce((sum, t) => sum + t.credits, 0) / recentTrends.length;
    analysis += `You've been taking an average of ${avgCredits.toFixed(1)} credits per term.`;
    
    if (currentGpa >= 3.5) {
      analysis += " You're performing at an excellent level and on track for academic honors.";
    } else if (currentGpa >= 3.0) {
      analysis += " You're maintaining good academic standing with room for continued improvement.";
    } else {
      analysis += " Consider meeting with your academic advisor to develop strategies for improving your academic performance.";
    }

    return {
      trends: recentTrends,
      analysis: analysis
    };
  }

  // =============================================================================
  // MISSING COLLABORATIVE LEARNING METHODS - CRITICAL FOR ROUTES.TS
  // =============================================================================

  // Course Reviews
  async getCourseReviewsByCourse(courseId: string): Promise<CourseReview[]> {
    return Array.from(this.courseReviews.values())
      .filter(review => review.courseId === courseId);
  }

  async getCourseReview(id: string): Promise<CourseReview | undefined> {
    return this.courseReviews.get(id);
  }

  async createCourseReview(review: InsertCourseReview): Promise<CourseReview> {
    const id = randomUUID();
    const courseReview: CourseReview = {
      ...review,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.courseReviews.set(id, courseReview);
    return courseReview;
  }

  async updateCourseReview(id: string, review: Partial<InsertCourseReview>): Promise<CourseReview | undefined> {
    const existing = this.courseReviews.get(id);
    if (!existing) return undefined;

    const updated: CourseReview = {
      ...existing,
      ...review,
      updatedAt: new Date()
    };
    this.courseReviews.set(id, updated);
    return updated;
  }

  async getAverageRatings(courseId: string): Promise<{
    overallRating: number;
    difficultyRating: number;
    workloadRating: number;
    recommendationRating: number;
    totalReviews: number;
  }> {
    const reviews = await this.getCourseReviewsByCourse(courseId);
    
    if (reviews.length === 0) {
      return {
        overallRating: 0,
        difficultyRating: 0,
        workloadRating: 0,
        recommendationRating: 0,
        totalReviews: 0
      };
    }

    const totals = reviews.reduce((acc, review) => ({
      overallRating: acc.overallRating + (review.overallRating || 0),
      difficultyRating: acc.difficultyRating + (review.difficultyRating || 0),
      workloadRating: acc.workloadRating + (review.workloadRating || 0),
      recommendationRating: acc.recommendationRating + (review.recommendationRating || 0)
    }), { overallRating: 0, difficultyRating: 0, workloadRating: 0, recommendationRating: 0 });

    return {
      overallRating: totals.overallRating / reviews.length,
      difficultyRating: totals.difficultyRating / reviews.length,
      workloadRating: totals.workloadRating / reviews.length,
      recommendationRating: totals.recommendationRating / reviews.length,
      totalReviews: reviews.length
    };
  }

  // Instructor Ratings
  async getInstructor(id: string): Promise<Instructor | undefined> {
    return this.instructors.get(id);
  }

  async getInstructorRatingsByInstructor(instructorId: string): Promise<InstructorRating[]> {
    return Array.from(this.instructorRatings.values())
      .filter(rating => rating.instructorId === instructorId);
  }

  async getInstructorAverageRatings(instructorId: string): Promise<{
    overallTeachingRating: number;
    clarityRating: number;
    organizationRating: number;
    availabilityRating: number;
    fairnessRating: number;
    engagementRating: number;
    totalRatings: number;
  }> {
    const ratings = await this.getInstructorRatingsByInstructor(instructorId);
    
    if (ratings.length === 0) {
      return {
        overallTeachingRating: 0,
        clarityRating: 0,
        organizationRating: 0,
        availabilityRating: 0,
        fairnessRating: 0,
        engagementRating: 0,
        totalRatings: 0
      };
    }

    const totals = ratings.reduce((acc, rating) => ({
      overallTeachingRating: acc.overallTeachingRating + (rating.overallTeachingRating || 0),
      clarityRating: acc.clarityRating + (rating.clarityRating || 0),
      organizationRating: acc.organizationRating + (rating.organizationRating || 0),
      availabilityRating: acc.availabilityRating + (rating.availabilityRating || 0),
      fairnessRating: acc.fairnessRating + (rating.fairnessRating || 0),
      engagementRating: acc.engagementRating + (rating.engagementRating || 0)
    }), { 
      overallTeachingRating: 0, clarityRating: 0, organizationRating: 0,
      availabilityRating: 0, fairnessRating: 0, engagementRating: 0
    });

    return {
      overallTeachingRating: totals.overallTeachingRating / ratings.length,
      clarityRating: totals.clarityRating / ratings.length,
      organizationRating: totals.organizationRating / ratings.length,
      availabilityRating: totals.availabilityRating / ratings.length,
      fairnessRating: totals.fairnessRating / ratings.length,
      engagementRating: totals.engagementRating / ratings.length,
      totalRatings: ratings.length
    };
  }

  async createInstructorRating(rating: InsertInstructorRating): Promise<InstructorRating> {
    const id = randomUUID();
    const instructorRating: InstructorRating = {
      ...rating,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.instructorRatings.set(id, instructorRating);
    return instructorRating;
  }

  // Study Groups
  async getStudyGroupsByCourse(courseId: string): Promise<StudyGroup[]> {
    return Array.from(this.studyGroups.values())
      .filter(group => group.courseId === courseId);
  }

  async getStudyGroup(id: string): Promise<StudyGroup | undefined> {
    return this.studyGroups.get(id);
  }

  async createStudyGroup(group: InsertStudyGroup): Promise<StudyGroup> {
    const id = randomUUID();
    const studyGroup: StudyGroup = {
      ...group,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.studyGroups.set(id, studyGroup);
    return studyGroup;
  }

  async getStudyGroupMembers(groupId: string): Promise<StudyGroupMember[]> {
    return Array.from(this.studyGroupMembers.values())
      .filter(member => member.groupId === groupId);
  }

  async createStudyGroupMember(member: InsertStudyGroupMember): Promise<StudyGroupMember> {
    const id = randomUUID();
    const studyGroupMember: StudyGroupMember = {
      ...member,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.studyGroupMembers.set(id, studyGroupMember);
    return studyGroupMember;
  }

  async joinStudyGroup(groupId: string, studentId: string, preferences?: Partial<InsertStudyGroupMember>): Promise<StudyGroupMember> {
    const memberData: InsertStudyGroupMember = {
      groupId,
      studentId,
      tenantId: preferences?.tenantId || 'mock-university-tenant',
      role: preferences?.role || 'member',
      status: preferences?.status || 'approved',
      ...preferences
    };
    return await this.createStudyGroupMember(memberData);
  }

  async leaveStudyGroup(groupId: string, studentId: string): Promise<boolean> {
    const members = Array.from(this.studyGroupMembers.values())
      .filter(member => member.groupId === groupId && member.studentId === studentId);
    
    let removed = false;
    for (const member of members) {
      if (this.studyGroupMembers.delete(member.id)) {
        removed = true;
      }
    }
    return removed;
  }

  async getStudySessionsByGroup(groupId: string): Promise<StudySession[]> {
    return Array.from(this.studySessions.values())
      .filter(session => session.groupId === groupId);
  }

  async createStudySession(session: InsertStudySession): Promise<StudySession> {
    const id = randomUUID();
    const studySession: StudySession = {
      ...session,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.studySessions.set(id, studySession);
    return studySession;
  }

  async getStudentStudyGroupMemberships(studentId: string): Promise<StudyGroupMember[]> {
    return Array.from(this.studyGroupMembers.values())
      .filter(member => member.studentId === studentId);
  }

  // Review Interactions
  async markReviewHelpful(reviewId: string, reviewType: 'course_review' | 'instructor_rating', studentId: string, helpful: boolean): Promise<ReviewInteraction> {
    const id = randomUUID();
    const interaction: ReviewInteraction = {
      id,
      reviewId,
      reviewType,
      studentId,
      interactionType: helpful ? 'helpful' : 'not_helpful',
      tenantId: 'mock-university-tenant',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.reviewInteractions.set(id, interaction);
    return interaction;
  }

  async reportReview(reviewId: string, reviewType: 'course_review' | 'instructor_rating', studentId: string, reason: string, details?: string): Promise<ReviewInteraction> {
    const id = randomUUID();
    const interaction: ReviewInteraction = {
      id,
      reviewId,
      reviewType,
      studentId,
      interactionType: 'report',
      reportReason: reason,
      reportDetails: details,
      tenantId: 'mock-university-tenant',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.reviewInteractions.set(id, interaction);
    return interaction;
  }

  // =============================================================================
  // MISSING COMPREHENSIVE ACADEMIC PLANNING METHODS
  // =============================================================================

  async getStudentSchedulesByTerm(studentId: string, semester: string, year: number): Promise<StudentSchedule[]> {
    // Mock implementation - in real system would query actual schedules
    return [];
  }

  async getStudentSchedulesByStudent(studentId: string): Promise<StudentSchedule[]> {
    // Mock implementation - in real system would query actual schedules
    return [];
  }

  async createStudentSchedule(schedule: InsertStudentSchedule): Promise<StudentSchedule> {
    const id = randomUUID();
    const studentSchedule: StudentSchedule = {
      ...schedule,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    // Note: Would need to add scheduleStorage map to store these
    return studentSchedule;
  }

  async optimizeSchedule(request: ScheduleOptimizationRequest): Promise<ScheduleOptimizationResult> {
    // Mock implementation
    return {
      studentId: request.studentId,
      optimizedSchedule: {
        courses: [],
        totalCredits: '0',
        conflicts: [],
        gpaProjection: '3.50',
        workloadScore: 'moderate'
      },
      alternatives: [],
      recommendations: []
    };
  }

  async getScheduleConflictsBySchedule(scheduleId: string): Promise<ScheduleConflict[]> {
    // Mock implementation
    return [];
  }

  async calculateCurrentGpa(request: GpaCalculationRequest): Promise<GpaCalculationResult> {
    const student = this.students.get(request.studentId);
    if (!student) throw new Error('Student not found');

    return {
      studentId: request.studentId,
      currentGpa: parseFloat(student.gpa || '3.50'),
      totalCredits: '45',
      qualityPoints: '150.0',
      gradeDistribution: {
        'A': 5,
        'B': 8,
        'C': 2,
        'D': 0,
        'F': 0
      }
    };
  }

  async calculateProjectedGpa(request: GpaCalculationRequest): Promise<GpaCalculationResult> {
    return this.calculateCurrentGpa(request);
  }

  async analyzeWhatIfScenario(request: WhatIfScenarioRequest): Promise<WhatIfScenarioResult> {
    return {
      studentId: request.studentId,
      scenarioId: randomUUID(),
      projectedGpa: '3.65',
      impactAnalysis: {
        gpaChange: '+0.15',
        creditsImpact: '+12',
        graduationImpact: 'On track'
      },
      recommendations: []
    };
  }

  async predictCourseWorkload(request: WorkloadPredictionRequest): Promise<WorkloadPredictionResult> {
    return {
      studentId: request.studentId,
      totalWorkload: {
        weeklyHours: '25',
        difficultyScore: 3.5,
        stressLevel: 'moderate'
      },
      courseBreakdown: [],
      recommendations: []
    };
  }

  async getCourseDifficultyProfileByCourse(courseId: string, instructorId?: string): Promise<CourseDifficultyProfile | undefined> {
    // Mock implementation
    return {
      id: randomUUID(),
      courseId,
      instructorId: instructorId || null,
      tenantId: 'mock-university-tenant',
      difficultyLevel: 'moderate',
      workloadHours: '8',
      passRate: '85',
      averageGrade: 'B',
      skillsRequired: [],
      prerequisites: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  async analyzeCourseLoadBalance(courseIds: string[], studentId: string): Promise<{ isBalanced: boolean; recommendations: string[]; riskFactors: string[] }> {
    return {
      isBalanced: true,
      recommendations: ['Consider spacing out high-workload courses'],
      riskFactors: []
    };
  }

  async updateAcademicPlanningPreferences(studentId: string, preferences: Partial<InsertAcademicPlanningPreferences>): Promise<AcademicPlanningPreferences | undefined> {
    const existing = await this.getAcademicPlanningPreferences(studentId);
    if (!existing) return undefined;

    const updated = {
      ...existing,
      ...preferences,
      updatedAt: new Date()
    };
    
    // In real implementation, would update the storage map
    return updated;
  }

  async createAcademicPlanningPreferences(preferences: InsertAcademicPlanningPreferences): Promise<AcademicPlanningPreferences> {
    const id = randomUUID();
    const academicPreferences: AcademicPlanningPreferences = {
      ...preferences,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    // In real implementation, would store in academicPlanningPreferences map
    return academicPreferences;
  }

  async getPlanningDashboardSummary(studentId: string): Promise<PlanningDashboardSummary> {
    const student = this.students.get(studentId);
    if (!student) throw new Error('Student not found');

    return {
      studentId,
      currentTerm: 'Fall 2024',
      upcomingDeadlines: [],
      scheduleStatus: 'needs_attention',
      gpaProjection: '3.65',
      graduationTimeline: 'On track for Spring 2026'
    };
  }

  async getStudentPlanningInsights(studentId: string): Promise<{ scheduleHealth: string; gpaProjection: string; workloadWarnings: string[] }> {
    return {
      scheduleHealth: 'Good - no major conflicts detected',
      gpaProjection: 'Trending upward with current performance',
      workloadWarnings: []
    };
  }

  // SECURITY: Tenant-scoped prerequisite validation
  async validatePrerequisites(studentId: string, courseId: string, authContext: AuthContext): Promise<{
    hasAllPrerequisites: boolean;
    missingPrerequisites: Course[];
    warningPrerequisites: Course[];
  }> {
    // SECURITY: Get course with tenant filtering
    const course = await this.getCourse(courseId, authContext);
    if (!course) {
      throw new Error(`Course not found or not accessible: ${courseId}`);
    }

    // SECURITY: Get student enrollments with tenant filtering
    const enrollments = await this.getStudentEnrollments(studentId, authContext);
    const completedCourses = enrollments
      .filter(e => e.status === 'completed')
      .map(e => e.courseId);

    const missingPrerequisites: Course[] = [];
    const warningPrerequisites: Course[] = [];

    // Check each prerequisite with tenant security
    if (course.prerequisites && course.prerequisites.length > 0) {
      for (const prereqCode of course.prerequisites) {
        // SECURITY: Find prerequisite course with tenant filtering
        const prereqCourse = Array.from(this.courses.values())
          .find(c => c.tenantId === authContext.tenantId && c.courseCode === prereqCode);
        
        if (prereqCourse) {
          if (!completedCourses.includes(prereqCourse.id)) {
            missingPrerequisites.push(prereqCourse);
          }
        }
      }
    }

    return {
      hasAllPrerequisites: missingPrerequisites.length === 0,
      missingPrerequisites,
      warningPrerequisites
    };
  }
}

export const storage = new MemStorage();
