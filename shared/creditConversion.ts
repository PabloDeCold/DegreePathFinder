import { z } from "zod";

// Academic system types
export type AcademicSystem = "semester" | "quarter";
export type CreditSystem = "credit_hours" | "units";

// Academic term interface
export interface AcademicTerm {
  id: string;
  name: string;
  season: string;
  year: number;
  startMonth: number;
  endMonth: number;
  order: number; // For sorting terms chronologically
}

// Credit conversion constants
export const CONVERSION_CONSTANTS = {
  SEMESTER_TO_QUARTER: 1.5,
  QUARTER_TO_SEMESTER: 0.67,
  MIN_CREDIT_VALUE: 0.5,
  MAX_CREDIT_VALUE: 20,
  ROUNDING_PRECISION: 0.5
} as const;

// Validation schemas
export const academicSystemSchema = z.enum(["semester", "quarter"]);
export const creditSystemSchema = z.enum(["credit_hours", "units"]);

export const creditConversionRequestSchema = z.object({
  value: z.number().min(0).max(30),
  fromSystem: creditSystemSchema,
  toSystem: creditSystemSchema
});

/**
 * Convert semester credit hours to quarter units
 * Standard conversion: 1 semester credit hour = 1.5 quarter units
 */
export function convertCreditsToUnits(creditHours: number): number {
  if (creditHours < 0 || creditHours > CONVERSION_CONSTANTS.MAX_CREDIT_VALUE) {
    throw new Error(`Invalid credit hours value: ${creditHours}`);
  }
  
  const units = creditHours * CONVERSION_CONSTANTS.SEMESTER_TO_QUARTER;
  return roundToNearestHalf(units);
}

/**
 * Convert quarter units to semester credit hours
 * Standard conversion: 1 quarter unit = 0.67 semester credit hours
 */
export function convertUnitsToCredits(units: number): number {
  if (units < 0 || units > CONVERSION_CONSTANTS.MAX_CREDIT_VALUE) {
    throw new Error(`Invalid units value: ${units}`);
  }
  
  const creditHours = units * CONVERSION_CONSTANTS.QUARTER_TO_SEMESTER;
  return roundToNearestHalf(creditHours);
}

/**
 * Normalize credit values between different systems
 * Handles bidirectional conversion with proper validation
 */
export function normalizeCredits(
  value: number, 
  fromSystem: CreditSystem, 
  toSystem: CreditSystem
): number {
  if (fromSystem === toSystem) {
    return value;
  }
  
  if (fromSystem === "credit_hours" && toSystem === "units") {
    return convertCreditsToUnits(value);
  }
  
  if (fromSystem === "units" && toSystem === "credit_hours") {
    return convertUnitsToCredits(value);
  }
  
  throw new Error(`Invalid conversion from ${fromSystem} to ${toSystem}`);
}

/**
 * Round to nearest 0.5 for practical academic scheduling
 */
export function roundToNearestHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

/**
 * Calculate total credits with mixed credit systems
 * Normalizes all values to a target system before summing
 */
export function calculateTotalCredits(
  courses: Array<{ creditValue: number; creditSystem: CreditSystem }>,
  targetSystem: CreditSystem
): number {
  return courses.reduce((total, course) => {
    const normalizedCredits = normalizeCredits(
      course.creditValue, 
      course.creditSystem, 
      targetSystem
    );
    return total + normalizedCredits;
  }, 0);
}

/**
 * Generate academic terms for a given system and year range
 */
export function getAcademicTerms(
  system: AcademicSystem, 
  startYear: number, 
  endYear: number = startYear + 1
): AcademicTerm[] {
  const terms: AcademicTerm[] = [];
  
  for (let year = startYear; year <= endYear; year++) {
    if (system === "semester") {
      // Fall semester (August - December)
      terms.push({
        id: `fall-${year}`,
        name: `Fall ${year}`,
        season: "Fall",
        year,
        startMonth: 8,
        endMonth: 12,
        order: year * 100 + 1
      });
      
      // Spring semester (January - May)
      if (year < endYear) {
        terms.push({
          id: `spring-${year + 1}`,
          name: `Spring ${year + 1}`,
          season: "Spring", 
          year: year + 1,
          startMonth: 1,
          endMonth: 5,
          order: (year + 1) * 100 + 2
        });
      }
      
      // Optional Summer semester (May - August)
      if (year < endYear) {
        terms.push({
          id: `summer-${year + 1}`,
          name: `Summer ${year + 1}`,
          season: "Summer",
          year: year + 1,
          startMonth: 5,
          endMonth: 8,
          order: (year + 1) * 100 + 3
        });
      }
    } else if (system === "quarter") {
      // Fall quarter (September - December)
      terms.push({
        id: `fall-${year}`,
        name: `Fall ${year}`,
        season: "Fall",
        year,
        startMonth: 9,
        endMonth: 12,
        order: year * 100 + 1
      });
      
      // Winter quarter (January - March)
      if (year < endYear) {
        terms.push({
          id: `winter-${year + 1}`,
          name: `Winter ${year + 1}`,
          season: "Winter",
          year: year + 1,
          startMonth: 1,
          endMonth: 3,
          order: (year + 1) * 100 + 2
        });
      }
      
      // Spring quarter (April - June)
      if (year < endYear) {
        terms.push({
          id: `spring-${year + 1}`,
          name: `Spring ${year + 1}`,
          season: "Spring",
          year: year + 1,
          startMonth: 4,
          endMonth: 6,
          order: (year + 1) * 100 + 3
        });
      }
      
      // Summer quarter (July - August)
      if (year < endYear) {
        terms.push({
          id: `summer-${year + 1}`,
          name: `Summer ${year + 1}`,
          season: "Summer",
          year: year + 1,
          startMonth: 7,
          endMonth: 8,
          order: (year + 1) * 100 + 4
        });
      }
    }
  }
  
  return terms.sort((a, b) => a.order - b.order);
}

/**
 * Get default credit limits for different academic systems
 */
export function getDefaultCreditLimits(system: AcademicSystem): {
  normal: number;
  maximum: number;
  minimum: number;
} {
  if (system === "quarter") {
    return {
      normal: 15, // Quarter units
      maximum: 22,
      minimum: 12
    };
  } else {
    return {
      normal: 15, // Semester credit hours
      maximum: 18,
      minimum: 12
    };
  }
}

/**
 * Validate credit load for a given academic system
 */
export function validateCreditLoad(
  creditValue: number, 
  system: AcademicSystem
): { valid: boolean; message?: string } {
  const limits = getDefaultCreditLimits(system);
  
  if (creditValue < limits.minimum) {
    return {
      valid: false,
      message: `Credit load below minimum (${limits.minimum} ${system === "quarter" ? "units" : "credit hours"})`
    };
  }
  
  if (creditValue > limits.maximum) {
    return {
      valid: false,
      message: `Credit load exceeds maximum (${limits.maximum} ${system === "quarter" ? "units" : "credit hours"})`
    };
  }
  
  return { valid: true };
}

/**
 * Format credit value for display with appropriate unit label
 */
export function formatCredits(value: number, system: CreditSystem): string {
  const formattedValue = value % 1 === 0 ? value.toString() : value.toFixed(1);
  const unit = system === "credit_hours" ? 
    (value === 1 ? "credit hour" : "credit hours") :
    (value === 1 ? "unit" : "units");
  
  return `${formattedValue} ${unit}`;
}

/**
 * Get conversion information for display
 */
export function getConversionInfo(
  value: number, 
  fromSystem: CreditSystem
): { 
  original: string;
  converted: string; 
  conversionNote: string;
} {
  const toSystem: CreditSystem = fromSystem === "credit_hours" ? "units" : "credit_hours";
  const convertedValue = normalizeCredits(value, fromSystem, toSystem);
  
  return {
    original: formatCredits(value, fromSystem),
    converted: formatCredits(convertedValue, toSystem),
    conversionNote: fromSystem === "credit_hours" ? 
      "Semester to Quarter conversion (×1.5)" :
      "Quarter to Semester conversion (×0.67)"
  };
}

/**
 * Check if two academic terms are in the same academic year
 */
export function isSameAcademicYear(
  term1: AcademicTerm, 
  term2: AcademicTerm,
  system: AcademicSystem
): boolean {
  if (system === "quarter") {
    // Quarter system: academic year runs Fall -> Summer
    const getAcademicYear = (term: AcademicTerm) => {
      if (term.season === "Fall") return term.year;
      return term.year - 1;
    };
    return getAcademicYear(term1) === getAcademicYear(term2);
  } else {
    // Semester system: academic year runs Fall -> Summer 
    const getAcademicYear = (term: AcademicTerm) => {
      if (term.season === "Fall") return term.year;
      return term.year - 1;
    };
    return getAcademicYear(term1) === getAcademicYear(term2);
  }
}

/**
 * Generate next available term based on current term
 */
export function getNextTerm(
  currentTerm: AcademicTerm,
  system: AcademicSystem
): AcademicTerm {
  const currentYear = currentTerm.year;
  
  if (system === "quarter") {
    switch (currentTerm.season) {
      case "Fall":
        return {
          id: `winter-${currentYear + 1}`,
          name: `Winter ${currentYear + 1}`,
          season: "Winter",
          year: currentYear + 1,
          startMonth: 1,
          endMonth: 3,
          order: (currentYear + 1) * 100 + 2
        };
      case "Winter":
        return {
          id: `spring-${currentYear}`,
          name: `Spring ${currentYear}`,
          season: "Spring",
          year: currentYear,
          startMonth: 4,
          endMonth: 6,
          order: currentYear * 100 + 3
        };
      case "Spring":
        return {
          id: `summer-${currentYear}`,
          name: `Summer ${currentYear}`,
          season: "Summer",
          year: currentYear,
          startMonth: 7,
          endMonth: 8,
          order: currentYear * 100 + 4
        };
      case "Summer":
        return {
          id: `fall-${currentYear}`,
          name: `Fall ${currentYear}`,
          season: "Fall",
          year: currentYear,
          startMonth: 9,
          endMonth: 12,
          order: currentYear * 100 + 1
        };
      default:
        throw new Error(`Invalid quarter season: ${currentTerm.season}`);
    }
  } else {
    switch (currentTerm.season) {
      case "Fall":
        return {
          id: `spring-${currentYear + 1}`,
          name: `Spring ${currentYear + 1}`,
          season: "Spring",
          year: currentYear + 1,
          startMonth: 1,
          endMonth: 5,
          order: (currentYear + 1) * 100 + 2
        };
      case "Spring":
        return {
          id: `summer-${currentYear}`,
          name: `Summer ${currentYear}`,
          season: "Summer",
          year: currentYear,
          startMonth: 5,
          endMonth: 8,
          order: currentYear * 100 + 3
        };
      case "Summer":
        return {
          id: `fall-${currentYear}`,
          name: `Fall ${currentYear}`,
          season: "Fall",
          year: currentYear,
          startMonth: 8,
          endMonth: 12,
          order: currentYear * 100 + 1
        };
      default:
        throw new Error(`Invalid semester season: ${currentTerm.season}`);
    }
  }
}

// ==================== JST (Joint Service Transcript) Credit Extensions ====================

// Military branch type for credit conversions
export type MilitaryBranch = "army" | "navy" | "air_force" | "marines" | "coast_guard" | "space_force";

// Military credit conversion constants
export const JST_CONVERSION_CONSTANTS = {
  // Contact hours to credit hour ratios (how many contact hours = 1 credit hour)
  STANDARD_MILITARY_RATIO: 15,      // 15 contact hours = 1 credit hour (typical)
  INTENSIVE_TECHNICAL_RATIO: 12,    // 12 contact hours = 1 credit hour (intensive technical)
  PRACTICAL_TRAINING_RATIO: 20,     // 20 contact hours = 1 credit hour (hands-on training)
  LEADERSHIP_TRAINING_RATIO: 18,    // 18 contact hours = 1 credit hour (leadership courses)
  
  // Branch-specific multipliers for different training intensity
  BRANCH_MULTIPLIERS: {
    army: 1.0,
    navy: 1.0,
    air_force: 0.95,      // Often more theoretical content
    marines: 1.1,         // Often more intensive training
    coast_guard: 1.0,
    space_force: 0.9      // More technology-focused, theoretical
  } as Record<MilitaryBranch, number>,
  
  // Maximum military credits typically accepted by institutions
  MAX_MILITARY_CREDITS: 60,
  MIN_CONTACT_HOURS_FOR_CREDIT: 8,  // Minimum hours to qualify for any credit
} as const;

// ACE credit level mappings
export type AceCreditLevel = "lower_division" | "upper_division" | "graduate" | "vocational";

export const aceCreditLevelSchema = z.enum(["lower_division", "upper_division", "graduate", "vocational"]);

// Military training types for credit conversion
export type MilitaryTrainingType = "standard" | "intensive_technical" | "practical" | "leadership" | "specialized";

export const militaryTrainingTypeSchema = z.enum(["standard", "intensive_technical", "practical", "leadership", "specialized"]);

/**
 * Convert military contact hours to academic credit hours
 */
export function convertMilitaryHoursToCredits(
  contactHours: number,
  branch: MilitaryBranch,
  trainingType: MilitaryTrainingType = "standard"
): number {
  if (contactHours < JST_CONVERSION_CONSTANTS.MIN_CONTACT_HOURS_FOR_CREDIT) {
    return 0;
  }

  // Select appropriate conversion ratio based on training type
  let baseRatio: number;
  switch (trainingType) {
    case "intensive_technical":
      baseRatio = JST_CONVERSION_CONSTANTS.INTENSIVE_TECHNICAL_RATIO;
      break;
    case "practical":
      baseRatio = JST_CONVERSION_CONSTANTS.PRACTICAL_TRAINING_RATIO;
      break;
    case "leadership":
      baseRatio = JST_CONVERSION_CONSTANTS.LEADERSHIP_TRAINING_RATIO;
      break;
    case "specialized":
      baseRatio = JST_CONVERSION_CONSTANTS.INTENSIVE_TECHNICAL_RATIO; // Use intensive ratio for specialized
      break;
    default:
      baseRatio = JST_CONVERSION_CONSTANTS.STANDARD_MILITARY_RATIO;
  }

  // Apply branch-specific multiplier
  const branchMultiplier = JST_CONVERSION_CONSTANTS.BRANCH_MULTIPLIERS[branch];
  
  // Calculate raw credit value
  const rawCredits = (contactHours / baseRatio) * branchMultiplier;
  
  // Round to nearest 0.5 credit for practical academic scheduling
  return roundToNearestHalf(Math.max(0.5, rawCredits)); // Minimum 0.5 credit
}

/**
 * Validate military credit transfer based on institutional policy
 */
export function validateMilitaryCredits(
  totalMilitaryCredits: number,
  institutionPolicy?: {
    maxMilitaryCredits?: number;
    aceRecommendationRequired?: boolean;
    minimumContactHours?: number;
  }
): {
  isValid: boolean;
  acceptableCredits: number;
  excessCredits: number;
  warnings: string[];
} {
  const policy = {
    maxMilitaryCredits: JST_CONVERSION_CONSTANTS.MAX_MILITARY_CREDITS,
    aceRecommendationRequired: false,
    minimumContactHours: JST_CONVERSION_CONSTANTS.MIN_CONTACT_HOURS_FOR_CREDIT,
    ...institutionPolicy
  };

  const warnings: string[] = [];
  let acceptableCredits = totalMilitaryCredits;
  let excessCredits = 0;

  // Check against maximum military credits
  if (totalMilitaryCredits > policy.maxMilitaryCredits) {
    acceptableCredits = policy.maxMilitaryCredits;
    excessCredits = totalMilitaryCredits - policy.maxMilitaryCredits;
    warnings.push(`Military credits exceed institution maximum (${policy.maxMilitaryCredits}). ${excessCredits} credits may not transfer.`);
  }

  return {
    isValid: excessCredits === 0,
    acceptableCredits,
    excessCredits,
    warnings
  };
}

/**
 * Calculate military credit breakdown by subject area
 */
export function calculateMilitaryCreditsBySubject(
  militaryCourses: Array<{
    courseCode: string;
    contactHours: number;
    subjectArea: string;
    aceRecommended?: boolean;
    creditHours?: number;
  }>,
  branch: MilitaryBranch
): Record<string, { credits: number; courses: number; aceRecommended: number }> {
  const creditsBySubject: Record<string, { credits: number; courses: number; aceRecommended: number }> = {};

  for (const course of militaryCourses) {
    const subjectArea = course.subjectArea || "General Military Training";
    
    if (!creditsBySubject[subjectArea]) {
      creditsBySubject[subjectArea] = { credits: 0, courses: 0, aceRecommended: 0 };
    }

    // Use provided credit hours or calculate from contact hours
    const courseCredits = course.creditHours || 
                         convertMilitaryHoursToCredits(course.contactHours, branch);
    
    creditsBySubject[subjectArea].credits += courseCredits;
    creditsBySubject[subjectArea].courses += 1;
    
    if (course.aceRecommended) {
      creditsBySubject[subjectArea].aceRecommended += 1;
    }
  }

  return creditsBySubject;
}

/**
 * Map military training to degree requirements
 */
export function mapMilitaryCreditsToRequirements(
  militaryCredits: Record<string, number>,
  degreeRequirements: Array<{ category: string; requiredCredits: number; acceptableSubjects: string[] }>
): Array<{
  requirementCategory: string;
  creditsApplied: number;
  creditsNeeded: number;
  fullyMet: boolean;
  applicableMilitarySubjects: string[];
}> {
  const applications = [];

  for (const requirement of degreeRequirements) {
    let creditsApplied = 0;
    const applicableMilitarySubjects: string[] = [];

    // Find military subjects that match this requirement
    for (const [militarySubject, credits] of Object.entries(militaryCredits)) {
      const isApplicable = requirement.acceptableSubjects.some(acceptable => 
        militarySubject.toLowerCase().includes(acceptable.toLowerCase()) ||
        acceptable.toLowerCase().includes(militarySubject.toLowerCase())
      );

      if (isApplicable) {
        creditsApplied += credits;
        applicableMilitarySubjects.push(militarySubject);
      }
    }

    // Cap applied credits at requirement maximum
    creditsApplied = Math.min(creditsApplied, requirement.requiredCredits);

    applications.push({
      requirementCategory: requirement.category,
      creditsApplied,
      creditsNeeded: Math.max(0, requirement.requiredCredits - creditsApplied),
      fullyMet: creditsApplied >= requirement.requiredCredits,
      applicableMilitarySubjects
    });
  }

  return applications;
}

/**
 * Generate military credit transfer recommendations
 */
export function generateMilitaryCreditRecommendations(
  totalMilitaryCredits: number,
  transferableCredits: number,
  creditsBySubject: Record<string, number>,
  degreeRequirements?: Array<{ category: string; requiredCredits: number }>
): {
  recommendations: string[];
  nextSteps: string[];
  potentialSavings: {
    creditsTransferred: number;
    estimatedTimeReduction: string;
    estimatedCostSavings: string;
  };
} {
  const recommendations: string[] = [];
  const nextSteps: string[] = [];

  // Basic recommendations
  if (transferableCredits > 0) {
    recommendations.push(`${transferableCredits} military credits are eligible for transfer, potentially reducing degree requirements.`);
  }

  if (totalMilitaryCredits > transferableCredits) {
    const nonTransferableCredits = totalMilitaryCredits - transferableCredits;
    recommendations.push(`${nonTransferableCredits} military credits may require individual evaluation for transfer.`);
    nextSteps.push("Submit non-ACE recommended military courses for individual credit evaluation");
  }

  // Subject-specific recommendations
  const subjectAreas = Object.keys(creditsBySubject);
  if (subjectAreas.length > 1) {
    recommendations.push(`Military training covers ${subjectAreas.length} subject areas: ${subjectAreas.slice(0, 3).join(", ")}${subjectAreas.length > 3 ? "..." : ""}.`);
  }

  // Generate next steps
  if (transferableCredits > 0) {
    nextSteps.push("Schedule appointment with academic advisor to apply military credits to degree plan");
    nextSteps.push("Request official JST from military records for transcript evaluation");
  }

  // Calculate potential savings
  const creditsTransferred = transferableCredits;
  const estimatedTimeReduction = `${Math.floor(creditsTransferred / 15)} semester(s)`;
  const estimatedCostSavings = `$${(creditsTransferred * 500).toLocaleString()}`; // Rough estimate

  return {
    recommendations,
    nextSteps,
    potentialSavings: {
      creditsTransferred,
      estimatedTimeReduction,
      estimatedCostSavings
    }
  };
}

/**
 * Get military branch display information for UI
 */
export function getMilitaryBranchDisplayInfo(branch: MilitaryBranch): {
  name: string;
  abbreviation: string;
  color: string;
  icon?: string;
} {
  const branchInfo = {
    army: { 
      name: "United States Army", 
      abbreviation: "USA", 
      color: "#4B5D31",
      icon: "🎖️"
    },
    navy: { 
      name: "United States Navy", 
      abbreviation: "USN", 
      color: "#000080",
      icon: "⚓"
    },
    air_force: { 
      name: "United States Air Force", 
      abbreviation: "USAF", 
      color: "#00308F",
      icon: "✈️"
    },
    marines: { 
      name: "United States Marine Corps", 
      abbreviation: "USMC", 
      color: "#CC0000",
      icon: "🦅"
    },
    coast_guard: { 
      name: "United States Coast Guard", 
      abbreviation: "USCG", 
      color: "#FF8C00",
      icon: "🚢"
    },
    space_force: { 
      name: "United States Space Force", 
      abbreviation: "USSF", 
      color: "#1C3F95",
      icon: "🚀"
    }
  };
  
  return branchInfo[branch];
}

/**
 * Validate JST credit conversion request
 */
export const jstCreditConversionRequestSchema = z.object({
  contactHours: z.number().min(0).max(2000),
  branch: z.enum(["army", "navy", "air_force", "marines", "coast_guard", "space_force"]),
  trainingType: militaryTrainingTypeSchema.default("standard"),
  aceRecommended: z.boolean().default(false),
  subjectArea: z.string().optional(),
});

export type JstCreditConversionRequest = z.infer<typeof jstCreditConversionRequestSchema>;