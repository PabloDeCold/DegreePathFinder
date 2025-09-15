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