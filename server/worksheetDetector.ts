import type { WorksheetUpload } from "@shared/schema";

// Worksheet type definitions
export type WorksheetType = "BBA_SPSI" | "BSN_Clinical" | "MSW_Social" | "PhD_Research" | "Generic_Degree" | "Unknown";

// Detection patterns for different worksheet types
export interface WorksheetPattern {
  type: WorksheetType;
  confidence: number;
  patterns: {
    required: RegExp[];    // Must match all
    optional: RegExp[];    // Increases confidence if matched
    exclusion: RegExp[];   // If matched, decreases confidence
  };
  indicators: {
    keywords: string[];
    structures: string[];
    institutions: string[];
  };
}

// Worksheet detection result
export interface DetectionResult {
  worksheetType: WorksheetType;
  confidence: number;
  matchedPatterns: string[];
  indicators: {
    catalogYear?: string;
    institution?: string;
    major?: string;
    degreeLevel?: string;
    studentInfo?: {
      name?: string;
      id?: string;
      classification?: string;
    };
  };
  metadata: {
    textLength: number;
    structureScore: number;
    keywordScore: number;
    institutionScore: number;
  };
}

// BBA SPSI worksheet patterns based on the provided sample
const BBA_SPSI_PATTERNS: WorksheetPattern = {
  type: "BBA_SPSI",
  confidence: 0.0,
  patterns: {
    required: [
      /Business Administration/i,
      /MILE for SPSI/i,
      /Advising Worksheet/i,
      /(NOT MET|MET)/i
    ],
    optional: [
      /SPSI students/i,
      /Paths to Knowledge/i,
      /Beyond the Classroom/i,
      /Primary AIM:/i,
      /Course Requirement/i,
      /Approved Alteration/i,
      /Free Electives/i,
      /Hours Earned/i,
      /Career GPA/i
    ],
    exclusion: [
      /Clinical Hours/i,
      /Nursing/i,
      /Social Work/i,
      /Dissertation/i,
      /Thesis/i
    ]
  },
  indicators: {
    keywords: ["business", "spsi", "mile", "busi", "acts", "ecos", "fins", "mark"],
    structures: ["requirement sections", "course listings", "credit tracking"],
    institutions: ["northwestern state", "nsula"]
  }
};

// BSN Clinical worksheet patterns
const BSN_CLINICAL_PATTERNS: WorksheetPattern = {
  type: "BSN_Clinical",
  confidence: 0.0,
  patterns: {
    required: [
      /(Nursing|BSN|RN)/i,
      /(Clinical|Practicum)/i,
      /Hours/i
    ],
    optional: [
      /NURS\s*\d+/i,
      /Clinical Site/i,
      /Preceptor/i,
      /Clinical Hours/i,
      /Health Sciences/i
    ],
    exclusion: [
      /Business/i,
      /Social Work/i,
      /Engineering/i
    ]
  },
  indicators: {
    keywords: ["nursing", "clinical", "practicum", "nurs", "health"],
    structures: ["clinical tracking", "practicum hours", "health requirements"],
    institutions: []
  }
};

// Generic degree worksheet patterns
const GENERIC_PATTERNS: WorksheetPattern = {
  type: "Generic_Degree",
  confidence: 0.0,
  patterns: {
    required: [
      /(Degree|Program|Major)/i,
      /(Requirement|Course)/i,
      /(Credit|Hour)/i
    ],
    optional: [
      /Advising/i,
      /Worksheet/i,
      /Audit/i,
      /Progress/i,
      /GPA/i,
      /Student/i
    ],
    exclusion: []
  },
  indicators: {
    keywords: ["degree", "program", "major", "credit", "course"],
    structures: ["requirement tracking", "course listings", "progress monitoring"],
    institutions: []
  }
};

// All detection patterns
const DETECTION_PATTERNS: WorksheetPattern[] = [
  BBA_SPSI_PATTERNS,
  BSN_CLINICAL_PATTERNS,
  GENERIC_PATTERNS
];

export class WorksheetDetector {
  /**
   * Detect worksheet type from extracted text
   */
  static detectWorksheetType(extractedText: string): DetectionResult {
    if (!extractedText || extractedText.trim().length === 0) {
      return {
        worksheetType: "Unknown",
        confidence: 0,
        matchedPatterns: [],
        indicators: {},
        metadata: {
          textLength: 0,
          structureScore: 0,
          keywordScore: 0,
          institutionScore: 0
        }
      };
    }

    const text = extractedText.toLowerCase();
    const results: Array<{type: WorksheetType, score: number, matches: string[]}> = [];

    // Test each pattern
    for (const pattern of DETECTION_PATTERNS) {
      let score = 0;
      const matches: string[] = [];

      // Required patterns (must all match)
      let requiredMatches = 0;
      for (const requiredPattern of pattern.patterns.required) {
        if (requiredPattern.test(extractedText)) {
          requiredMatches++;
          matches.push(`Required: ${requiredPattern.source}`);
          score += 25; // High weight for required matches
        }
      }

      // If not all required patterns match, skip this type
      if (requiredMatches < pattern.patterns.required.length) {
        continue;
      }

      // Optional patterns (boost confidence)
      for (const optionalPattern of pattern.patterns.optional) {
        if (optionalPattern.test(extractedText)) {
          matches.push(`Optional: ${optionalPattern.source}`);
          score += 5; // Moderate weight for optional matches
        }
      }

      // Exclusion patterns (reduce confidence)
      for (const exclusionPattern of pattern.patterns.exclusion) {
        if (exclusionPattern.test(extractedText)) {
          matches.push(`Exclusion: ${exclusionPattern.source}`);
          score -= 15; // Penalty for exclusion matches
        }
      }

      // Keyword scoring
      let keywordMatches = 0;
      for (const keyword of pattern.indicators.keywords) {
        if (text.includes(keyword.toLowerCase())) {
          keywordMatches++;
          score += 2;
        }
      }

      results.push({
        type: pattern.type,
        score: Math.max(0, score), // Ensure non-negative
        matches
      });
    }

    // Find best match
    const bestMatch = results.reduce((best, current) => 
      current.score > best.score ? current : best,
      { type: "Unknown" as WorksheetType, score: 0, matches: [] }
    );

    // Extract additional indicators
    const indicators = this.extractIndicators(extractedText);
    const metadata = this.calculateMetadata(extractedText, bestMatch.score);

    return {
      worksheetType: bestMatch.type,
      confidence: Math.min(1.0, bestMatch.score / 100), // Normalize to 0-1
      matchedPatterns: bestMatch.matches,
      indicators,
      metadata
    };
  }

  /**
   * Extract key indicators from the text
   */
  private static extractIndicators(text: string): DetectionResult["indicators"] {
    const indicators: DetectionResult["indicators"] = {};

    // Extract catalog year
    const catalogYearMatch = text.match(/catalog year (\d{4})/i) || 
                            text.match(/\(catalog year (\d{4})\)/i);
    if (catalogYearMatch) {
      indicators.catalogYear = catalogYearMatch[1];
    }

    // Extract institution name
    const institutionPatterns = [
      /northwestern state university/i,
      /nsula/i,
      /university of [a-z\s]+/i,
      /college of [a-z\s]+/i
    ];
    for (const pattern of institutionPatterns) {
      const match = text.match(pattern);
      if (match) {
        indicators.institution = match[0];
        break;
      }
    }

    // Extract major
    const majorMatch = text.match(/major 1:\s*([^\n]+)/i) ||
                      text.match(/major:\s*([^\n]+)/i);
    if (majorMatch) {
      indicators.major = majorMatch[1].trim();
    }

    // Extract degree level
    if (text.includes("bachelor") || text.includes("ba ") || text.includes("bs ") || text.includes("bba")) {
      indicators.degreeLevel = "Bachelor";
    } else if (text.includes("master") || text.includes("ma ") || text.includes("ms ") || text.includes("mba")) {
      indicators.degreeLevel = "Master";
    } else if (text.includes("associate") || text.includes("aa ") || text.includes("as ")) {
      indicators.degreeLevel = "Associate";
    } else if (text.includes("doctor") || text.includes("phd") || text.includes("ph.d")) {
      indicators.degreeLevel = "Doctorate";
    }

    // Extract student information
    const nameMatch = text.match(/name:\s*([^\n]+)/i);
    const idMatch = text.match(/id number:\s*(\d+)/i) ||
                   text.match(/student id:\s*(\d+)/i);
    const classificationMatch = text.match(/classification:\s*([^\n]+)/i);

    if (nameMatch || idMatch || classificationMatch) {
      indicators.studentInfo = {};
      if (nameMatch) indicators.studentInfo.name = nameMatch[1].trim();
      if (idMatch) indicators.studentInfo.id = idMatch[1].trim();
      if (classificationMatch) indicators.studentInfo.classification = classificationMatch[1].trim();
    }

    return indicators;
  }

  /**
   * Calculate metadata scores
   */
  private static calculateMetadata(text: string, score: number): DetectionResult["metadata"] {
    const textLength = text.length;
    
    // Structure score based on presence of organized sections
    let structureScore = 0;
    const structureIndicators = [
      /requirement/gi,
      /course/gi,
      /credit/gi,
      /hours/gi,
      /gpa/gi
    ];

    for (const indicator of structureIndicators) {
      const matches = text.match(indicator);
      if (matches) {
        structureScore += matches.length;
      }
    }
    structureScore = Math.min(100, structureScore * 2); // Normalize to 0-100

    // Keyword score based on academic terminology
    const academicKeywords = [
      "requirement", "course", "credit", "degree", "major", "gpa", 
      "semester", "term", "grade", "enrollment", "prerequisite"
    ];
    let keywordScore = 0;
    for (const keyword of academicKeywords) {
      if (text.toLowerCase().includes(keyword)) {
        keywordScore += 10;
      }
    }
    keywordScore = Math.min(100, keywordScore); // Cap at 100

    // Institution score based on formal formatting
    let institutionScore = 0;
    if (text.includes("university") || text.includes("college")) institutionScore += 25;
    if (text.includes("advising") || text.includes("advisor")) institutionScore += 25;
    if (text.includes("worksheet") || text.includes("audit")) institutionScore += 25;
    if (text.match(/\d{4}-\d{4}/)) institutionScore += 25; // Academic year format

    return {
      textLength,
      structureScore,
      keywordScore,
      institutionScore
    };
  }

  /**
   * Validate detection result quality
   */
  static validateDetection(result: DetectionResult): boolean {
    // Minimum confidence threshold
    if (result.confidence < 0.3) return false;

    // Must have some basic indicators
    if (!result.indicators.major && !result.indicators.degreeLevel) return false;

    // Text must be substantial
    if (result.metadata.textLength < 500) return false;

    return true;
  }
}