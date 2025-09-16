import { GoogleGenerativeAI } from "@google/generative-ai";
import type { 
  JstAnalysis, 
  JstUploadRequest, 
  JstUploadResult, 
  JstCourse, 
  MilitaryBranch, 
  AceRecommendation,
  MilitaryService
} from "@shared/schema";

// Initialize Gemini AI for JST processing with error handling
const genAI = process.env.GEMINI_API_KEY ? 
  new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : 
  null;

// ACE credit recommendation database (expanded data - in production this would come from database)
const ACE_RECOMMENDATIONS: Record<string, AceRecommendation[]> = {
  // Army Examples - Information Technology
  "25B": [
    {
      courseTitle: "Information Technology Specialist Training",
      courseCode: "25B-AIT",
      creditHours: 8,
      creditType: "lower_division",
      subjectArea: "Computer Science",
      aceId: "ACE-ARMY-25B-001",
    },
    {
      courseTitle: "Advanced Network Administration",
      courseCode: "25B-ADV",
      creditHours: 6,
      creditType: "upper_division",
      subjectArea: "Network Administration",
      aceId: "ACE-ARMY-25B-002",
    }
  ],
  
  // Army Examples - Mechanical
  "91B": [
    {
      courseTitle: "Wheeled Vehicle Mechanic Training",
      courseCode: "91B-AIT",
      creditHours: 6,
      creditType: "lower_division",
      subjectArea: "Automotive Technology",
      aceId: "ACE-ARMY-91B-001",
    }
  ],
  
  // Army Examples - Leadership/Management
  "92Y": [
    {
      courseTitle: "Unit Supply Specialist Training",
      courseCode: "92Y-AIT",
      creditHours: 4,
      creditType: "lower_division",
      subjectArea: "Supply Chain Management",
      aceId: "ACE-ARMY-92Y-001",
    }
  ],
  
  // Army Examples - Medical
  "68W": [
    {
      courseTitle: "Combat Medic Training",
      courseCode: "68W-AIT",
      creditHours: 12,
      creditType: "lower_division",
      subjectArea: "Emergency Medical Services",
      aceId: "ACE-ARMY-68W-001",
    }
  ],
  
  // Navy Examples - Information Technology
  "IT": [
    {
      courseTitle: "Information Systems Technician Training",
      courseCode: "IT-A-SCHOOL",
      creditHours: 12,
      creditType: "lower_division",
      subjectArea: "Information Technology",
      aceId: "ACE-NAVY-IT-001",
    },
    {
      courseTitle: "Advanced IT Systems Management",
      courseCode: "IT-C-SCHOOL",
      creditHours: 8,
      creditType: "upper_division",
      subjectArea: "Information Systems",
      aceId: "ACE-NAVY-IT-002",
    }
  ],
  
  // Navy Examples - Engineering
  "MM": [
    {
      courseTitle: "Machinist's Mate Training",
      courseCode: "MM-A-SCHOOL",
      creditHours: 10,
      creditType: "lower_division",
      subjectArea: "Mechanical Engineering",
      aceId: "ACE-NAVY-MM-001",
    }
  ],
  
  // Navy Examples - Administration
  "YN": [
    {
      courseTitle: "Yeoman Administrative Training",
      courseCode: "YN-A-SCHOOL",
      creditHours: 6,
      creditType: "lower_division",
      subjectArea: "Business Administration",
      aceId: "ACE-NAVY-YN-001",
    }
  ],
  
  // Air Force Examples - Cyber Operations
  "3D1X2": [
    {
      courseTitle: "Cyber Transport Systems Training",
      courseCode: "3D1X2-TECH",
      creditHours: 10,
      creditType: "lower_division",
      subjectArea: "Network Administration",
      aceId: "ACE-AF-3D1X2-001",
    }
  ],
  
  // Air Force Examples - Cybersecurity
  "3D0X2": [
    {
      courseTitle: "Cyber Systems Operations Training",
      courseCode: "3D0X2-TECH",
      creditHours: 12,
      creditType: "lower_division",
      subjectArea: "Cybersecurity",
      aceId: "ACE-AF-3D0X2-001",
    }
  ],
  
  // Air Force Examples - Logistics
  "2S0X1": [
    {
      courseTitle: "Material Management Training",
      courseCode: "2S0X1-TECH",
      creditHours: 6,
      creditType: "lower_division",
      subjectArea: "Logistics",
      aceId: "ACE-AF-2S0X1-001",
    }
  ],
  
  // Marines Examples - Communications
  "0651": [
    {
      courseTitle: "Cyber Network Systems Training",
      courseCode: "0651-MOS",
      creditHours: 9,
      creditType: "lower_division",
      subjectArea: "Computer Networking",
      aceId: "ACE-USMC-0651-001",
    }
  ],
  
  // Marines Examples - Logistics
  "3043": [
    {
      courseTitle: "Supply Administration Training",
      courseCode: "3043-MOS",
      creditHours: 5,
      creditType: "lower_division",
      subjectArea: "Supply Chain Management",
      aceId: "ACE-USMC-3043-001",
    }
  ],
  
  // Coast Guard Examples - Information Technology
  "IT2": [
    {
      courseTitle: "Information Systems Specialist Training",
      courseCode: "IT2-RATE",
      creditHours: 8,
      creditType: "lower_division",
      subjectArea: "Information Systems",
      aceId: "ACE-CG-IT2-001",
    }
  ],
  
  // Coast Guard Examples - Marine Science
  "MST": [
    {
      courseTitle: "Marine Science Technician Training",
      courseCode: "MST-A-SCHOOL",
      creditHours: 10,
      creditType: "lower_division",
      subjectArea: "Environmental Science",
      aceId: "ACE-CG-MST-001",
    }
  ],
  
  // Space Force Examples
  "3D1X7": [
    {
      courseTitle: "Cable and Antenna Systems Training",
      courseCode: "3D1X7-TECH",
      creditHours: 8,
      creditType: "lower_division",
      subjectArea: "Electronics Technology",
      aceId: "ACE-SF-3D1X7-001",
    }
  ],
  
  // Universal Military Training Credits
  "BASIC": [
    {
      courseTitle: "Basic Military Training",
      courseCode: "BASIC-TRAINING",
      creditHours: 2,
      creditType: "lower_division",
      subjectArea: "Physical Education",
      aceId: "ACE-UNIVERSAL-BASIC-001",
    }
  ],
  
  "LEADERSHIP": [
    {
      courseTitle: "Military Leadership Development",
      courseCode: "MLD-TRAINING",
      creditHours: 3,
      creditType: "upper_division",
      subjectArea: "Leadership Studies",
      aceId: "ACE-UNIVERSAL-LEADERSHIP-001",
    }
  ]
};

// Military training contact hour to credit hour conversion ratios
const MILITARY_CREDIT_CONVERSIONS = {
  // Standard conversions (contact hours to credit hours)
  standardRatio: 15, // 15 contact hours = 1 credit hour (typical for most training)
  intensiveRatio: 12, // 12 contact hours = 1 credit hour (intensive technical training)
  practicalRatio: 20, // 20 contact hours = 1 credit hour (hands-on training)
  
  // Branch-specific adjustments
  branchMultipliers: {
    army: 1.0,
    navy: 1.0,
    air_force: 0.95, // AF often has more theoretical content
    marines: 1.1, // USMC often has more intensive training
    coast_guard: 1.0,
    space_force: 0.9 // More technology-focused
  } as Record<MilitaryBranch, number>
};

// Subject area mappings for military training to academic categories
const SUBJECT_AREA_MAPPINGS = {
  // Technology & Engineering
  "Information Technology": ["Computer Science", "Information Systems", "Cybersecurity"],
  "Electronics": ["Electrical Engineering", "Electronic Technology", "Computer Engineering"],
  "Telecommunications": ["Communication Technology", "Network Administration", "Electronics"],
  "Automotive Technology": ["Automotive Engineering", "Mechanical Engineering", "Industrial Technology"],
  "Aviation Maintenance": ["Aeronautical Engineering", "Aviation Technology", "Mechanical Engineering"],
  
  // Leadership & Management
  "Leadership": ["Management", "Business Administration", "Organizational Leadership"],
  "Military Management": ["Business Management", "Operations Management", "Leadership Studies"],
  "Supply Chain Management": ["Business Administration", "Logistics", "Operations Management"],
  
  // Medical & Health
  "Medical Training": ["Health Sciences", "Medical Technology", "Allied Health"],
  "Emergency Medical": ["Emergency Medical Services", "Health Sciences", "Public Health"],
  
  // Security & Law Enforcement
  "Security": ["Criminal Justice", "Homeland Security", "Law Enforcement"],
  "Intelligence": ["Intelligence Studies", "International Relations", "Criminal Justice"],
  
  // General Military
  "Physical Training": ["Physical Education", "Health Education", "Exercise Science"],
  "Military History": ["History", "Military Studies", "Political Science"],
  "Ethics": ["Philosophy", "Ethics", "Leadership Studies"]
};

/**
 * Analyze JST (Joint Service Transcript) document using AI
 */
export async function analyzeJST(jstText: string, militaryService?: MilitaryService): Promise<JstAnalysis> {
  if (!genAI) {
    // Deterministic fallback for missing AI service
    console.warn("GEMINI_API_KEY not configured - using deterministic JST analysis fallback");
    return createDeterministicJstAnalysis(jstText, militaryService);
  }

  const model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-pro",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const prompt = `
Analyze this Joint Service Transcript (JST) and extract structured military education information. Return a JSON object with the following structure:

{
  "serviceMember": {
    "name": "Service member's full name",
    "serviceNumber": "Partially redacted service number/SSN (last 4 digits only)",
    "branch": "army" | "navy" | "air_force" | "marines" | "coast_guard" | "space_force",
    "entryDate": "ISO date string (YYYY-MM-DD)",
    "separationDate": "ISO date string or null if still active",
    "finalRank": "Final rank achieved"
  },
  "militaryEducation": [
    {
      "courseCode": "Military course code (e.g., 25B-10, IT A-School)",
      "courseTitle": "Full course title",
      "institutionName": "Military training institution",
      "completionDate": "ISO date string (YYYY-MM-DD)",
      "contactHours": "Total training hours as number",
      "creditHours": "Recommended credit hours if stated",
      "grade": "Grade achieved (Pass/Fail, A-F, percentage)",
      "branch": "Military branch offering the course",
      "trainingLocation": "Base/facility where training occurred",
      "certificationsEarned": "Array of certifications/licenses earned"
    }
  ],
  "totalMilitaryCredits": "Total military training credits if calculated",
  "aceRecommendedCredits": "Total ACE-recommended credits if available",
  "transferableCredits": "Credits recommended for transfer",
  "majorCredits": {
    "lowerDivision": "Lower division credit hours",
    "upperDivision": "Upper division credit hours", 
    "graduate": "Graduate level credit hours",
    "vocational": "Vocational credit hours"
  },
  "creditsBySubject": "Object mapping subject areas to credit hours",
  "evaluationDate": "Date JST was generated",
  "evaluatedBy": "Institution/organization that evaluated credits"
}

Key JST extraction guidelines:
- Extract ALL military training courses and educational experiences
- Identify Military Occupational Specialty (MOS) codes and related training
- Calculate total contact/training hours for each course
- Map military course codes to civilian academic equivalents where possible
- Identify ACE (American Council on Education) credit recommendations
- Extract certification and license information
- Handle different military branch formatting variations (Army MOS vs Navy Rating vs Air Force AFSC)
- Preserve exact military course titles and codes as they appear
- Extract service member information while protecting PII (partial SSN only)

Special considerations for military transcripts:
- Army: MOS codes like 25B, 91B, 11B
- Navy: Rating codes like IT, MM, CTI
- Air Force: AFSC codes like 3D1X2, 2A6X2
- Marines: MOS codes like 0651, 0331, 6672
- Coast Guard: Rating codes like IT, MK, BM
- Space Force: AFSC codes similar to Air Force

JST Document:
${jstText}

${militaryService ? `
Additional Service Context:
Branch: ${militaryService.branch}
Primary MOS: ${militaryService.primaryMos.code} - ${militaryService.primaryMos.title}
Service Dates: ${militaryService.entryDate} to ${militaryService.separationDate || 'Present'}
` : ''}
`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    
    if (!text) {
      throw new Error("Empty response from Gemini AI");
    }

    const jstAnalysis = JSON.parse(text) as JstAnalysis;
    
    // Validate required fields
    if (!jstAnalysis.serviceMember || !jstAnalysis.militaryEducation || jstAnalysis.militaryEducation.length === 0) {
      throw new Error("Invalid JST analysis - missing required service member or education data");
    }

    // Enhance analysis with ACE recommendations
    const enhancedEducation = await Promise.all(
      jstAnalysis.militaryEducation.map(async (course) => {
        const aceRecommendation = await getAceRecommendation(course.courseCode, jstAnalysis.serviceMember.branch);
        return {
          ...course,
          aceRecommendation
        };
      })
    );

    return {
      ...jstAnalysis,
      militaryEducation: enhancedEducation
    };
  } catch (error) {
    console.error("Error analyzing JST:", error);
    throw new Error(`Failed to analyze JST: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Create deterministic JST analysis fallback when AI is unavailable
 */
function createDeterministicJstAnalysis(jstText: string, militaryService?: MilitaryService): JstAnalysis {
  console.log("Using deterministic JST analysis fallback");
  
  // Parse basic information using keyword detection and patterns
  const textLower = jstText.toLowerCase();
  const lines = jstText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  // Extract service member information
  const nameMatch = jstText.match(/name:\s*([A-Za-z\s,]+)/i) || 
                    jstText.match(/([A-Z][A-Z\s]+,\s*[A-Z][A-Z\s]+)/);
  const serviceNumber = jstText.match(/ssn:\s*xxx-xx-(\d{4})/i) || 
                       jstText.match(/service.*number.*(\d{4})/i);
  const rankMatch = jstText.match(/rank:\s*([A-Za-z0-9\-\s]+)/i) ||
                   jstText.match(/(E-[1-9]|O-[1-9]|W-[1-5]|[A-Z]{2,4})/);
  
  // Determine branch from keywords or provided service
  let branch: MilitaryBranch = militaryService?.branch || "army";
  if (textLower.includes("navy")) branch = "navy";
  else if (textLower.includes("air force") || textLower.includes("usaf")) branch = "air_force";
  else if (textLower.includes("marines") || textLower.includes("usmc")) branch = "marines";
  else if (textLower.includes("coast guard")) branch = "coast_guard";
  else if (textLower.includes("space force")) branch = "space_force";
  
  // Extract military education using pattern matching
  const militaryEducation: any[] = [];
  const coursePatterns = [
    // Army MOS patterns
    /([0-9]{2}[A-Z])\s*[-\s]*([A-Za-z\s]+(?:Training|Course|School))/gi,
    // Navy rating patterns  
    /([A-Z]{2,4})\s*[-\s]*(A|C|F)\s*[-\s]*School/gi,
    // Air Force AFSC patterns
    /([0-9][A-Z][0-9]X[0-9])\s*[-\s]*([A-Za-z\s]+(?:Training|Course|School))/gi,
    // Generic military course patterns
    /([A-Z0-9\-]{3,8})\s*[-\s]*([A-Za-z\s]+(?:Training|Course|School|Program))/gi
  ];
  
  const processedCourses = new Set<string>();
  
  coursePatterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(jstText)) !== null) {
      const courseCode = match[1];
      const courseTitle = match[2].trim();
      const courseKey = `${courseCode}-${courseTitle}`;
      
      if (!processedCourses.has(courseKey)) {
        processedCourses.add(courseKey);
        
        // Get ACE recommendations for this course
        const aceRecommendations = getAceRecommendation(courseCode, branch);
        const contactHours = militaryService?.primaryMos?.trainingHours || 
                           estimateContactHours(courseTitle, courseCode);
        
        militaryEducation.push({
          courseCode,
          courseTitle,
          institutionName: `${branch.replace('_', ' ').toUpperCase()} Training Command`,
          completionDate: militaryService?.separationDate || new Date().toISOString().split('T')[0],
          contactHours,
          creditHours: Math.floor(contactHours / 15), // Standard 15:1 contact hour to credit hour ratio
          grade: "Pass", // Default for military training
          branch,
          trainingLocation: "Unknown",
          certificationsEarned: [],
          aceRecommendation: aceRecommendations
        });
      }
    }
  });
  
  // If no courses found, create default entry based on MOS
  if (militaryEducation.length === 0 && militaryService?.primaryMos) {
    const mos = militaryService.primaryMos.code;
    const aceRecommendations = getAceRecommendation(mos, branch);
    const contactHours = militaryService.primaryMos.trainingHours || 400; // Default training hours
    
    militaryEducation.push({
      courseCode: mos,
      courseTitle: militaryService.primaryMos.title || `${mos} Military Training`,
      institutionName: `${branch.replace('_', ' ').toUpperCase()} Training Command`,
      completionDate: militaryService.separationDate || new Date().toISOString().split('T')[0],
      contactHours,
      creditHours: Math.floor(contactHours / 15),
      grade: "Pass",
      branch,
      trainingLocation: "Unknown",
      certificationsEarned: [],
      aceRecommendation: aceRecommendations
    });
  }
  
  // Calculate total credits
  const totalMilitaryCredits = militaryEducation.reduce((sum, course) => sum + course.creditHours, 0);
  const aceRecommendedCredits = militaryEducation.reduce((sum, course) => 
    sum + (course.aceRecommendation?.reduce((aceSum: number, rec: any) => aceSum + rec.creditHours, 0) || 0), 0);
  
  // Create credit breakdown by level
  const majorCredits = {
    lowerDivision: Math.floor(totalMilitaryCredits * 0.6),
    upperDivision: Math.floor(totalMilitaryCredits * 0.3),
    graduate: Math.floor(totalMilitaryCredits * 0.1),
    vocational: Math.floor(totalMilitaryCredits * 0.2)
  };
  
  // Create subject area breakdown
  const creditsBySubject: Record<string, number> = {};
  militaryEducation.forEach(course => {
    const subjectArea = mapMilitaryToSubjectArea(course.courseCode, course.courseTitle, branch);
    creditsBySubject[subjectArea] = (creditsBySubject[subjectArea] || 0) + course.creditHours;
  });
  
  return {
    serviceMember: {
      name: nameMatch ? nameMatch[1].trim() : militaryService?.serviceMember?.name || "Service Member",
      serviceNumber: serviceNumber ? `***-**-${serviceNumber[1]}` : "***-**-****",
      branch,
      entryDate: militaryService?.entryDate || "Unknown",
      separationDate: militaryService?.separationDate || null,
      finalRank: rankMatch ? rankMatch[1].trim() : militaryService?.finalRank || "Unknown"
    },
    militaryEducation,
    totalMilitaryCredits,
    aceRecommendedCredits,
    transferableCredits: Math.min(totalMilitaryCredits, aceRecommendedCredits),
    majorCredits,
    creditsBySubject,
    evaluationDate: new Date().toISOString().split('T')[0],
    evaluatedBy: "Deterministic Analysis System (Fallback)"
  };
}

/**
 * Estimate contact hours for military training based on course title and code
 */
function estimateContactHours(courseTitle: string, courseCode: string): number {
  const titleLower = courseTitle.toLowerCase();
  
  // Basic training estimates
  if (titleLower.includes("basic") || titleLower.includes("fundamental")) return 160;
  if (titleLower.includes("advanced") || titleLower.includes("specialist")) return 320;
  if (titleLower.includes("senior") || titleLower.includes("master")) return 480;
  if (titleLower.includes("leadership") || titleLower.includes("management")) return 240;
  if (titleLower.includes("technical") || titleLower.includes("maintenance")) return 400;
  if (titleLower.includes("medical") || titleLower.includes("health")) return 600;
  
  // Default based on course code length (rough heuristic)
  if (courseCode.length >= 6) return 400; // Complex courses
  if (courseCode.length >= 4) return 280; // Standard courses
  return 200; // Basic courses
}

/**
 * Map military course to civilian subject area
 */
function mapMilitaryToSubjectArea(courseCode: string, courseTitle: string, branch: MilitaryBranch): string {
  const titleLower = courseTitle.toLowerCase();
  
  // Technology & IT
  if (titleLower.includes("information") || titleLower.includes("computer") || 
      titleLower.includes("cyber") || titleLower.includes("network")) return "Information Technology";
  
  // Medical & Health
  if (titleLower.includes("medical") || titleLower.includes("health") || 
      titleLower.includes("medic")) return "Health Sciences";
  
  // Engineering & Technical
  if (titleLower.includes("engineer") || titleLower.includes("maintenance") || 
      titleLower.includes("technical") || titleLower.includes("mechanic")) return "Engineering Technology";
  
  // Leadership & Management
  if (titleLower.includes("leadership") || titleLower.includes("management") || 
      titleLower.includes("supervisor")) return "Leadership Studies";
  
  // Security & Law Enforcement
  if (titleLower.includes("security") || titleLower.includes("police") || 
      titleLower.includes("intelligence")) return "Criminal Justice";
  
  // Logistics & Supply
  if (titleLower.includes("supply") || titleLower.includes("logistics") || 
      titleLower.includes("transportation")) return "Business Administration";
  
  // Default based on branch
  switch (branch) {
    case "navy": case "coast_guard": return "Maritime Studies";
    case "air_force": case "space_force": return "Aerospace Studies";
    default: return "Military Studies";
  }
}

/**
 * Get ACE credit recommendations for a military course
 */
export async function getAceRecommendation(
  militaryCourseCode: string, 
  branch: MilitaryBranch
): Promise<AceRecommendation | undefined> {
  // Extract MOS/Rating code from course code (e.g., "25B-10" -> "25B")
  const mosCode = militaryCourseCode.split('-')[0];
  
  // Look up in ACE recommendations database
  const recommendations = ACE_RECOMMENDATIONS[mosCode];
  if (recommendations && recommendations.length > 0) {
    // Return the first matching recommendation
    // In production, this would be more sophisticated matching
    return recommendations[0];
  }

  // If no exact match, try to find similar recommendations based on branch
  const branchRecommendations = Object.entries(ACE_RECOMMENDATIONS)
    .filter(([key, recs]) => recs.some(rec => rec.courseCode?.includes(branch.toUpperCase())))
    .flatMap(([key, recs]) => recs);
    
  return branchRecommendations[0];
}

/**
 * Convert military training contact hours to academic credit hours
 */
export function convertMilitaryHoursToCredits(
  contactHours: number,
  branch: MilitaryBranch,
  trainingType: 'standard' | 'intensive' | 'practical' = 'standard'
): number {
  const baseRatio = MILITARY_CREDIT_CONVERSIONS[`${trainingType}Ratio`];
  const branchMultiplier = MILITARY_CREDIT_CONVERSIONS.branchMultipliers[branch];
  
  const rawCredits = (contactHours / baseRatio) * branchMultiplier;
  
  // Round to nearest 0.5 credit
  return Math.round(rawCredits * 2) / 2;
}

/**
 * Map military subject areas to civilian academic equivalents
 */
export function mapMilitarySubjectToCivilian(militarySubject: string): string[] {
  // Direct mapping lookup
  if (SUBJECT_AREA_MAPPINGS[militarySubject]) {
    return SUBJECT_AREA_MAPPINGS[militarySubject];
  }
  
  // Fuzzy matching for partial matches
  for (const [militaryArea, civilianAreas] of Object.entries(SUBJECT_AREA_MAPPINGS)) {
    if (militarySubject.toLowerCase().includes(militaryArea.toLowerCase()) ||
        militaryArea.toLowerCase().includes(militarySubject.toLowerCase())) {
      return civilianAreas;
    }
  }
  
  // Default to general elective if no match found
  return ["General Elective"];
}

/**
 * Evaluate JST credits for degree application
 */
export function evaluateJstCreditsForDegree(
  jstAnalysis: JstAnalysis,
  degreeRequirements: string[],
  institutionTransferPolicy?: {
    maxMilitaryCredits?: number;
    aceRecommendationsRequired?: boolean;
    minimumContactHours?: number;
  }
): {
  totalCredits: number;
  transferableCredits: number;
  nonTransferableCredits: number;
  creditsBySubject: Record<string, number>;
  degreeApplications: Array<{
    requirementCategory: string;
    coursesApplied: string[];
    creditsApplied: number;
  }>;
  warnings: string[];
} {
  const policy = {
    maxMilitaryCredits: 60,
    aceRecommendationsRequired: false,
    minimumContactHours: 15,
    ...institutionTransferPolicy
  };

  let totalCredits = 0;
  let transferableCredits = 0;
  let nonTransferableCredits = 0;
  const creditsBySubject: Record<string, number> = {};
  const degreeApplications: Array<{
    requirementCategory: string;
    coursesApplied: string[];
    creditsApplied: number;
  }> = [];
  const warnings: string[] = [];

  for (const course of jstAnalysis.militaryEducation) {
    const contactHours = course.contactHours || 0;
    let courseCredits = 0;

    // Determine credit value
    if (course.aceRecommendation) {
      courseCredits = course.aceRecommendation.creditHours;
    } else if (course.creditHours) {
      courseCredits = course.creditHours;
    } else if (contactHours >= policy.minimumContactHours) {
      courseCredits = convertMilitaryHoursToCredits(contactHours, course.branch);
    } else {
      warnings.push(`Course ${course.courseCode} has insufficient contact hours (${contactHours}) for credit award`);
      continue;
    }

    totalCredits += courseCredits;

    // Check transferability
    const isTransferable = !policy.aceRecommendationsRequired || course.aceRecommendation !== undefined;
    
    if (isTransferable && transferableCredits + courseCredits <= policy.maxMilitaryCredits) {
      transferableCredits += courseCredits;
      
      // Map to subject area
      const subjectArea = course.aceRecommendation?.subjectArea || 
                         mapMilitarySubjectToCivilian(course.courseTitle)[0];
      
      creditsBySubject[subjectArea] = (creditsBySubject[subjectArea] || 0) + courseCredits;
      
      // Try to apply to degree requirements
      const applicableRequirements = degreeRequirements.filter(req => 
        req.toLowerCase().includes(subjectArea.toLowerCase()) ||
        subjectArea.toLowerCase().includes(req.toLowerCase())
      );
      
      if (applicableRequirements.length > 0) {
        degreeApplications.push({
          requirementCategory: applicableRequirements[0],
          coursesApplied: [course.courseCode],
          creditsApplied: courseCredits
        });
      }
    } else {
      nonTransferableCredits += courseCredits;
      if (!isTransferable) {
        warnings.push(`Course ${course.courseCode} not transferable - no ACE recommendation`);
      } else {
        warnings.push(`Course ${course.courseCode} exceeds maximum military credit limit`);
      }
    }
  }

  return {
    totalCredits,
    transferableCredits,
    nonTransferableCredits,
    creditsBySubject,
    degreeApplications,
    warnings
  };
}

/**
 * Process JST upload and perform comprehensive credit evaluation
 */
export async function processJstUpload(request: JstUploadRequest): Promise<JstUploadResult> {
  try {
    if (!request.jstText) {
      throw new Error("JST text content is required");
    }

    // Analyze JST document
    const jstAnalysis = await analyzeJST(request.jstText, request.militaryService);
    
    // Evaluate credits for degree application
    const creditEvaluation = evaluateJstCreditsForDegree(
      jstAnalysis,
      [], // TODO: Get actual degree requirements from student record
      request.institutionTransferPolicy
    );

    // Generate next steps and recommendations
    const nextSteps = generateJstNextSteps(jstAnalysis, creditEvaluation);
    
    return {
      success: true,
      message: `Successfully processed JST for ${jstAnalysis.serviceMember.name}. Found ${jstAnalysis.militaryEducation.length} military courses with ${creditEvaluation.transferableCredits} transferable credits.`,
      jstAnalysis,
      creditEvaluation: {
        totalMilitaryCredits: creditEvaluation.totalCredits,
        aceRecommendedCredits: jstAnalysis.aceRecommendedCredits || 0,
        transferableCredits: creditEvaluation.transferableCredits,
        nonTransferableCredits: creditEvaluation.nonTransferableCredits,
        creditsBySubject: creditEvaluation.creditsBySubject,
        warnings: creditEvaluation.warnings,
        aceGaps: [] // TODO: Identify courses without ACE recommendations
      },
      degreeApplications: creditEvaluation.degreeApplications,
      nextSteps,
      warnings: creditEvaluation.warnings,
      errors: []
    };

  } catch (error) {
    console.error("Error processing JST upload:", error);
    return {
      success: false,
      message: `Failed to process JST: ${error instanceof Error ? error.message : 'Unknown error'}`,
      nextSteps: [
        "Please verify JST document format and try again",
        "Contact academic advisor for manual credit evaluation if needed"
      ],
      warnings: [],
      errors: [error instanceof Error ? error.message : 'Unknown error occurred']
    };
  }
}

/**
 * Generate personalized next steps for JST credit evaluation
 */
function generateJstNextSteps(
  jstAnalysis: JstAnalysis, 
  creditEvaluation: ReturnType<typeof evaluateJstCreditsForDegree>
): string[] {
  const nextSteps: string[] = [];
  
  if (creditEvaluation.transferableCredits > 0) {
    nextSteps.push(`Schedule meeting with academic advisor to apply ${creditEvaluation.transferableCredits} military credits to your degree`);
  }
  
  if (creditEvaluation.nonTransferableCredits > 0) {
    nextSteps.push(`Discuss ${creditEvaluation.nonTransferableCredits} non-transferable credits with registrar for possible exemption`);
  }
  
  const aceRecommendedCount = jstAnalysis.militaryEducation.filter(c => c.aceRecommendation).length;
  const totalCourses = jstAnalysis.militaryEducation.length;
  
  if (aceRecommendedCount < totalCourses) {
    nextSteps.push(`Submit ${totalCourses - aceRecommendedCount} military courses for individual credit evaluation`);
  }
  
  if (Object.keys(creditEvaluation.creditsBySubject).length > 0) {
    const subjects = Object.keys(creditEvaluation.creditsBySubject).slice(0, 3).join(", ");
    nextSteps.push(`Review how military credits apply to ${subjects} requirements in your degree plan`);
  }
  
  nextSteps.push("Update degree plan to reflect military credit transfer and remaining requirements");
  
  return nextSteps;
}

/**
 * Get military branch display information
 */
export function getMilitaryBranchInfo(branch: MilitaryBranch) {
  const branchInfo = {
    army: { name: "United States Army", abbreviation: "USA", color: "#4B5D31" },
    navy: { name: "United States Navy", abbreviation: "USN", color: "#000080" },
    air_force: { name: "United States Air Force", abbreviation: "USAF", color: "#00308F" },
    marines: { name: "United States Marine Corps", abbreviation: "USMC", color: "#CC0000" },
    coast_guard: { name: "United States Coast Guard", abbreviation: "USCG", color: "#FF8C00" },
    space_force: { name: "United States Space Force", abbreviation: "USSF", color: "#1C3F95" }
  };
  
  return branchInfo[branch];
}