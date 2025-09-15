import type { WorksheetType, DetectionResult } from "./worksheetDetector";
import type { 
  WorksheetAnalysis, 
  InsertWorksheetAnalysis,
  RequirementOverride,
  InsertRequirementOverride,
  Course 
} from "@shared/schema";

// Base parser interface
export interface WorksheetParser {
  type: WorksheetType;
  parse(text: string, detection: DetectionResult): Promise<ParsedWorksheetData>;
  validate(data: ParsedWorksheetData): ValidationResult;
}

// Parsed data structure
export interface ParsedWorksheetData {
  studentInfo: {
    name?: string;
    studentId?: string;
    email?: string;
    address?: string;
    phone?: string;
    classification?: string;
    careerHoursEarned?: number;
    careerGPA?: number;
    lastTermGPA?: number;
    academicStanding?: string;
    advisorName?: string;
  };
  degreeInfo: {
    major?: string;
    degreeLevel?: string;
    catalogYear?: string;
    concentration?: string;
    expectedGraduation?: string;
  };
  requirements: RequirementSection[];
  courses: ParsedCourse[];
  transferCredits: ParsedTransferCredit[];
  overrides: ParsedOverride[];
  progressSummary: {
    hoursNeeded?: number;
    hoursEarned?: number;
    hoursInProgress?: number;
    gpaNeeded?: number;
    gpaEarned?: number;
    qualityPointsNeeded?: number;
    qualityPointsEarned?: number;
  };
}

export interface RequirementSection {
  name: string;
  status: "MET" | "NOT MET" | "IN PROGRESS";
  hoursEarned: number;
  hoursRequired?: number;
  subsections: RequirementSubsection[];
  courses: ParsedCourse[];
}

export interface RequirementSubsection {
  name: string;
  courses: ParsedCourse[];
  isOptional?: boolean;
}

export interface ParsedCourse {
  originalCode: string;
  title?: string;
  creditHours: number;
  status: "completed" | "in_progress" | "planned" | "not_taken";
  grade?: string;
  semester?: string;
  year?: number;
  isTransfer?: boolean;
  transferInstitution?: string;
  substituteFor?: string; // Original requirement this substitutes
  notes?: string;
}

export interface ParsedTransferCredit {
  originalCode: string;
  title?: string;
  creditHours: number;
  institution: string;
  equivalentCode?: string;
  notes?: string;
}

export interface ParsedOverride {
  type: "substitution" | "waiver" | "alteration";
  originalRequirement: string;
  substituteRequirement?: string;
  reason?: string;
  approved: boolean;
  notes?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  confidence: number;
}

// BBA SPSI Parser implementation
export class BBASpsiParser implements WorksheetParser {
  type: WorksheetType = "BBA_SPSI";

  async parse(text: string, detection: DetectionResult): Promise<ParsedWorksheetData> {
    const data: ParsedWorksheetData = {
      studentInfo: {},
      degreeInfo: {},
      requirements: [],
      courses: [],
      transferCredits: [],
      overrides: [],
      progressSummary: {}
    };

    // Parse student information
    this.parseStudentInfo(text, data);
    
    // Parse degree information
    this.parseDegreeInfo(text, data);
    
    // Parse requirement sections
    this.parseRequirements(text, data);
    
    // Parse course totals/summary
    this.parseProgressSummary(text, data);
    
    // Extract transfer credits
    this.parseTransferCredits(text, data);
    
    // Extract requirement overrides
    this.parseOverrides(text, data);

    return data;
  }

  private parseStudentInfo(text: string, data: ParsedWorksheetData): void {
    // Extract student name
    const nameMatch = text.match(/Name:\s*([^\n]+)/i);
    if (nameMatch) {
      data.studentInfo.name = nameMatch[1].trim();
    }

    // Extract ID number
    const idMatch = text.match(/ID Number:\s*(\d+)/i);
    if (idMatch) {
      data.studentInfo.studentId = idMatch[1].trim();
    }

    // Extract address
    const addressMatch = text.match(/Address:\s*([^\n]+(?:\n[^\n]+)*?)(?=\n\s*Phone:|$)/i);
    if (addressMatch) {
      data.studentInfo.address = addressMatch[1].replace(/\n/g, ' ').trim();
    }

    // Extract phone
    const phoneMatch = text.match(/Mobile:\s*([\(\)\-\d\s]+)/i);
    if (phoneMatch) {
      data.studentInfo.phone = phoneMatch[1].trim();
    }

    // Extract classification
    const classificationMatch = text.match(/Classification:\s*([^\n]+)/i);
    if (classificationMatch) {
      data.studentInfo.classification = classificationMatch[1].trim();
    }

    // Extract career hours earned
    const hoursMatch = text.match(/Career Hours Earned:\s*([\d.]+)/i);
    if (hoursMatch) {
      data.studentInfo.careerHoursEarned = parseFloat(hoursMatch[1]);
    }

    // Extract career GPA
    const gpaMatch = text.match(/Career GPA:\s*([\d.]+)/i);
    if (gpaMatch) {
      data.studentInfo.careerGPA = parseFloat(gpaMatch[1]);
    }

    // Extract last term GPA
    const lastTermGpaMatch = text.match(/Last Term Attended GPA:\s*([\d.]+)/i);
    if (lastTermGpaMatch) {
      data.studentInfo.lastTermGPA = parseFloat(lastTermGpaMatch[1]);
    }

    // Extract advisor
    const advisorMatch = text.match(/Advisor #1:\s*([^\n]+)/i);
    if (advisorMatch) {
      data.studentInfo.advisorName = advisorMatch[1].trim();
    }

    // Extract academic standing
    const standingMatch = text.match(/Academic Standing:\s*([^\n]+)/i);
    if (standingMatch) {
      data.studentInfo.academicStanding = standingMatch[1].trim();
    }
  }

  private parseDegreeInfo(text: string, data: ParsedWorksheetData): void {
    // Extract major
    const majorMatch = text.match(/Major 1:\s*([^\n]+)/i);
    if (majorMatch) {
      data.degreeInfo.major = majorMatch[1].trim();
    }

    // Extract catalog year
    const catalogMatch = text.match(/Catalog Year (\d{4})/i);
    if (catalogMatch) {
      data.degreeInfo.catalogYear = catalogMatch[1];
    }

    // Infer degree level from major name
    if (data.degreeInfo.major?.toLowerCase().includes('business administration')) {
      data.degreeInfo.degreeLevel = 'BA';
    }
  }

  private parseRequirements(text: string, data: ParsedWorksheetData): void {
    // Parse MILE for SPSI section
    this.parseMileSpsiSection(text, data);
    
    // Parse Business Administration section
    this.parseBusinessAdminSection(text, data);
    
    // Parse Non Applied Coursework section
    this.parseNonAppliedSection(text, data);
    
    // Parse Free Electives section
    this.parseFreeElectivesSection(text, data);
  }

  private parseMileSpsiSection(text: string, data: ParsedWorksheetData): void {
    const mileSection = this.extractSection(text, /MILE for SPSI/i, /Primary AIM:|Business Administration:/i);
    if (!mileSection) return;

    const requirement: RequirementSection = {
      name: "MILE for SPSI",
      status: mileSection.includes("(NOT MET)") ? "NOT MET" : "MET",
      hoursEarned: this.extractHoursEarned(mileSection),
      subsections: [],
      courses: []
    };

    // Parse subsections
    const subsections = [
      { name: "COMP100 College Writing", pattern: /COMP100 College Writing/i },
      { name: "Mile 102 options for SPSI", pattern: /Mile 102 options for SPSI/i },
      { name: "Paths to Knowledge", pattern: /Paths to Knowledge/i },
      { name: "Connections", pattern: /Connections/i },
      { name: "Beyond the Classroom", pattern: /Beyond the Classroom/i }
    ];

    for (const subsection of subsections) {
      const subsectionData = this.parseSubsection(mileSection, subsection.name, subsection.pattern);
      if (subsectionData) {
        requirement.subsections.push(subsectionData);
        requirement.courses.push(...subsectionData.courses);
      }
    }

    data.requirements.push(requirement);
  }

  private parseBusinessAdminSection(text: string, data: ParsedWorksheetData): void {
    const businessSection = this.extractSection(text, /Business Administration:/i, /Non Applied Coursework/i);
    if (!businessSection) return;

    const requirement: RequirementSection = {
      name: "Business Administration",
      status: businessSection.includes("(NOT MET)") ? "NOT MET" : "MET",
      hoursEarned: this.extractHoursEarned(businessSection),
      subsections: [],
      courses: []
    };

    // Parse courses in this section
    const courses = this.parseCoursesInSection(businessSection);
    requirement.courses = courses;

    data.requirements.push(requirement);
  }

  private parseNonAppliedSection(text: string, data: ParsedWorksheetData): void {
    const nonAppliedSection = this.extractSection(text, /Non Applied Coursework/i, /Free Electives/i);
    if (!nonAppliedSection) return;

    const requirement: RequirementSection = {
      name: "Non Applied Coursework",
      status: nonAppliedSection.includes("(NOT MET)") ? "NOT MET" : "MET",
      hoursEarned: this.extractHoursEarned(nonAppliedSection),
      subsections: [],
      courses: []
    };

    const courses = this.parseCoursesInSection(nonAppliedSection);
    requirement.courses = courses;

    data.requirements.push(requirement);
  }

  private parseFreeElectivesSection(text: string, data: ParsedWorksheetData): void {
    const electivesSection = this.extractSection(text, /Free Electives/i, /Course Totals/i);
    if (!electivesSection) return;

    const requirement: RequirementSection = {
      name: "Free Electives",
      status: electivesSection.includes("(NOT MET)") ? "NOT MET" : "MET",
      hoursEarned: this.extractHoursEarned(electivesSection),
      subsections: [],
      courses: []
    };

    const courses = this.parseCoursesInSection(electivesSection);
    requirement.courses = courses;

    data.requirements.push(requirement);
  }

  private parseSubsection(text: string, name: string, pattern: RegExp): RequirementSubsection | null {
    const match = text.match(pattern);
    if (!match) return null;

    const startIndex = match.index || 0;
    const sectionText = text.substring(startIndex);
    
    return {
      name,
      courses: this.parseCoursesInSection(sectionText.substring(0, 500)), // Limit search scope
      isOptional: false
    };
  }

  private parseCoursesInSection(sectionText: string): ParsedCourse[] {
    const courses: ParsedCourse[] = [];
    
    // Pattern to match course lines with various formats
    const coursePatterns = [
      // Standard format: COURSE-#### TITLE
      /([A-Z]{2,5})\s*-?\s*(\d{3,4})\s*\.?\s*-?\s*[A-Z&]*\s+([^(]+?)(?:\s+\((\d+\.\d+)\s+(In Progress|TR)\s+([^)]+)\))?/gi,
      // Transfer format: CODE TITLE (CREDITS TR INSTITUTION)
      /(\d+)\s*--?\s*([A-Z0-9-]+)\s+([^(]+?)\s+\(([A-Z0-9]+)\)\s+TR\s+([\d.]+)\s+\(TR\)\s+([^)]+)/gi,
      // Simple format: COURSE TITLE
      /([A-Z]{2,5})\s*-?\s*(\d{3,4})\s+([^\n]+)/gi
    ];

    for (const pattern of coursePatterns) {
      let match;
      while ((match = pattern.exec(sectionText)) !== null) {
        const course = this.parseCourseMatch(match, pattern);
        if (course) {
          courses.push(course);
        }
      }
    }

    return courses;
  }

  private parseCourseMatch(match: RegExpExecArray, pattern: RegExp): ParsedCourse | null {
    try {
      // Handle different match patterns
      if (match[0].includes('TR')) {
        // Transfer credit
        return {
          originalCode: `${match[1]}-${match[2]}` || match[0].split(' ')[0],
          title: match[3]?.trim(),
          creditHours: parseFloat(match[4] || match[5] || '0'),
          status: "completed",
          isTransfer: true,
          transferInstitution: match[6]?.trim(),
          notes: match[0].includes('Approved Alteration') ? 'Approved Alteration' : undefined
        };
      } else if (match[0].includes('In Progress')) {
        // In progress course
        return {
          originalCode: `${match[1]}-${match[2]}`,
          title: match[3]?.trim(),
          creditHours: parseFloat(match[4] || '0'),
          status: "in_progress",
          semester: match[5]?.includes('FALL') ? 'Fall' : match[5]?.includes('SPRING') ? 'Spring' : undefined,
          year: this.extractYear(match[5] || ''),
          isTransfer: false
        };
      } else {
        // Regular course
        return {
          originalCode: `${match[1]}-${match[2]}` || match[1],
          title: match[3]?.trim(),
          creditHours: 0, // Will need to look up from course catalog
          status: "planned",
          isTransfer: false
        };
      }
    } catch (error) {
      console.warn('Error parsing course match:', error, match);
      return null;
    }
  }

  private parseTransferCredits(text: string, data: ParsedWorksheetData): void {
    // Extract all TR (transfer) courses
    const transferPattern = /([A-Z0-9-]+)\s+([^(]+?)\s+\([A-Z0-9]+\)\s+TR\s+([\d.]+)\s+\(TR\)\s+([^)]+)/gi;
    let match;
    
    while ((match = transferPattern.exec(text)) !== null) {
      const transferCredit: ParsedTransferCredit = {
        originalCode: match[1].trim(),
        title: match[2].trim(),
        creditHours: parseFloat(match[3]),
        institution: match[4].trim()
      };
      
      data.transferCredits.push(transferCredit);
    }
  }

  private parseOverrides(text: string, data: ParsedWorksheetData): void {
    // Extract approved alterations
    const alterationPattern = /Approved Alteration:\s*Substitute requirement Course Requirement\s*-\s*([A-Z0-9]+)/gi;
    let match;
    
    while ((match = alterationPattern.exec(text)) !== null) {
      const override: ParsedOverride = {
        type: "substitution",
        originalRequirement: match[1].trim(),
        approved: true,
        reason: "Approved Alteration",
        notes: "Substitute requirement Course Requirement"
      };
      
      data.overrides.push(override);
    }
  }

  private parseProgressSummary(text: string, data: ParsedWorksheetData): void {
    // Extract course totals section
    const totalsPattern = /Hours Needed\/Earned:\s*([\d.]+)\s*\/\s*([\d.]+)/i;
    const hoursMatch = text.match(totalsPattern);
    if (hoursMatch) {
      data.progressSummary.hoursNeeded = parseFloat(hoursMatch[1]);
      data.progressSummary.hoursEarned = parseFloat(hoursMatch[2]);
    }

    const inProgressPattern = /Hours In Progress:\s*([\d.]+)/i;
    const inProgressMatch = text.match(inProgressPattern);
    if (inProgressMatch) {
      data.progressSummary.hoursInProgress = parseFloat(inProgressMatch[1]);
    }

    const gpaNeededPattern = /GPA Needed\/Earned:\s*([\d.]+)\s*\/\s*([\d.]+)/i;
    const gpaMatch = text.match(gpaNeededPattern);
    if (gpaMatch) {
      data.progressSummary.gpaNeeded = parseFloat(gpaMatch[1]);
      data.progressSummary.gpaEarned = parseFloat(gpaMatch[2]);
    }
  }

  // Helper methods
  private extractSection(text: string, startPattern: RegExp, endPattern: RegExp): string | null {
    const startMatch = text.match(startPattern);
    if (!startMatch || !startMatch.index) return null;

    const startIndex = startMatch.index;
    const remainingText = text.substring(startIndex);
    
    const endMatch = remainingText.match(endPattern);
    const endIndex = endMatch?.index || remainingText.length;
    
    return remainingText.substring(0, endIndex);
  }

  private extractHoursEarned(sectionText: string): number {
    const hoursPattern = /([\d.]+)\s+Hours Earned/i;
    const match = sectionText.match(hoursPattern);
    return match ? parseFloat(match[1]) : 0;
  }

  private extractYear(text: string): number | undefined {
    const yearMatch = text.match(/(\d{4})/);
    return yearMatch ? parseInt(yearMatch[1]) : undefined;
  }

  async validate(data: ParsedWorksheetData): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];
    let confidence = 1.0;

    // Validate student info
    if (!data.studentInfo.name) {
      errors.push("Student name not found");
      confidence -= 0.2;
    }
    if (!data.studentInfo.studentId) {
      errors.push("Student ID not found");
      confidence -= 0.2;
    }

    // Validate degree info
    if (!data.degreeInfo.major) {
      errors.push("Major not found");
      confidence -= 0.2;
    }
    if (!data.degreeInfo.catalogYear) {
      warnings.push("Catalog year not found");
      confidence -= 0.1;
    }

    // Validate requirements
    if (data.requirements.length === 0) {
      errors.push("No degree requirements found");
      confidence -= 0.3;
    }

    // Validate courses
    const totalCourses = data.requirements.reduce((sum, req) => sum + req.courses.length, 0);
    if (totalCourses === 0) {
      warnings.push("No courses found in requirements");
      confidence -= 0.1;
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      confidence: Math.max(0, confidence)
    };
  }
}

// Parser registry
export class WorksheetParserRegistry {
  private static parsers: Map<WorksheetType, WorksheetParser> = new Map([
    ["BBA_SPSI", new BBASpsiParser()]
  ]);

  static getParser(type: WorksheetType): WorksheetParser | null {
    return this.parsers.get(type) || null;
  }

  static registerParser(parser: WorksheetParser): void {
    this.parsers.set(parser.type, parser);
  }

  static getSupportedTypes(): WorksheetType[] {
    return Array.from(this.parsers.keys());
  }
}