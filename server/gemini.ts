import * as fs from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { 
  TranscriptAnalysis, 
  JstAnalysis, 
  EnhancedTranscriptAnalysis,
  MilitaryService 
} from "@shared/schema";
import { analyzeJST } from "./jst";

// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"
// - do not change this unless explicitly requested by the user

// This API key is from Gemini Developer API Key, not vertex AI API Key
const genAI = process.env.GEMINI_API_KEY ? 
  new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : 
  null;

interface ExtractedCourse {
  courseCode: string;
  title: string;
  credits: number;
  grade: string;
  gradePoints?: number;
  semester: string;
  year: number;
  department: string;
  transferCredit?: boolean;
}

export async function analyzeTranscript(transcriptText: string): Promise<TranscriptAnalysis> {
  if (!genAI) {
    throw new Error("AI service unavailable: GEMINI_API_KEY not configured. Please contact system administrator.");
  }

  const model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-pro",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const prompt = `
Analyze this academic transcript and extract structured information. Return a JSON object with the following structure:

{
  "institutionName": "University/College name",
  "studentName": "Student's full name", 
  "studentId": "Student ID number",
  "degreeLevel": "AA" | "BA" | "MA" | "PhD" | "unknown",
  "major": "Academic major/program",
  "concentration": "Concentration/minor if any",
  "gpa": "Overall GPA as number",
  "totalCredits": "Total credit hours earned",
  "graduationDate": "Graduation date if listed",
  "transferCredits": "Transfer credit hours if any",
  "courses": [
    {
      "courseCode": "Course code (e.g. BUS101)",
      "title": "Course title",
      "credits": "Credit hours as number",
      "grade": "Letter grade",
      "gradePoints": "Grade points earned",
      "semester": "Semester (Fall 2023, Spring 2024, etc)",
      "year": "Year as number",
      "department": "Academic department",
      "transferCredit": "Boolean if transfer credit"
    }
  ]
}

Important extraction guidelines:
- Extract ALL courses from the transcript
- Use standard semester format (Fall YYYY, Spring YYYY, Summer YYYY)
- Calculate grade points where possible (A=4.0, B=3.0, C=2.0, D=1.0, F=0.0)
- Identify transfer courses vs. courses taken at the institution
- Extract exact course codes and titles as they appear
- For unknown fields, use null or appropriate default values
- Be as accurate as possible with numerical data (GPA, credits, years)

Transcript text:
${transcriptText}
`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    
    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    const analysis = JSON.parse(text) as TranscriptAnalysis;
    
    // Validate required fields
    if (!analysis.institutionName || !analysis.courses || analysis.courses.length === 0) {
      throw new Error("Invalid transcript analysis - missing required fields");
    }

    return analysis;
  } catch (error) {
    console.error("Error analyzing transcript:", error);
    throw new Error(`Failed to analyze transcript: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function analyzeTranscriptImage(imagePath: string): Promise<TranscriptAnalysis> {
  if (!genAI) {
    throw new Error("AI service unavailable: GEMINI_API_KEY not configured. Please contact system administrator.");
  }

  const model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-pro",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  // Read the image file
  const imageData = fs.readFileSync(imagePath);
  const base64Image = imageData.toString('base64');

  const prompt = `
Analyze this academic transcript image and extract structured information. Return a JSON object with the following structure:

{
  "institutionName": "University/College name",
  "studentName": "Student's full name", 
  "studentId": "Student ID number",
  "degreeLevel": "AA" | "BA" | "MA" | "PhD" | "unknown",
  "major": "Academic major/program",
  "concentration": "Concentration/minor if any",
  "gpa": "Overall GPA as number",
  "totalCredits": "Total credit hours earned",
  "graduationDate": "Graduation date if listed",
  "transferCredits": "Transfer credit hours if any",
  "courses": [
    {
      "courseCode": "Course code (e.g. BUS101)",
      "title": "Course title",
      "credits": "Credit hours as number",
      "grade": "Letter grade",
      "gradePoints": "Grade points earned",
      "semester": "Semester (Fall 2023, Spring 2024, etc)",
      "year": "Year as number",
      "department": "Academic department",
      "transferCredit": "Boolean if transfer credit"
    }
  ]
}

Important extraction guidelines:
- Extract ALL courses from the transcript
- Use standard semester format (Fall YYYY, Spring YYYY, Summer YYYY)
- Calculate grade points where possible (A=4.0, B=3.0, C=2.0, D=1.0, F=0.0)
- Identify transfer courses vs. courses taken at the institution
- Extract exact course codes and titles as they appear
- For unknown fields, use null or appropriate default values
- Be as accurate as possible with numerical data (GPA, credits, years)
`;

  try {
    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Image,
        },
      },
    ]);
    
    const response = result.response;
    const text = response.text();
    
    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    const analysis = JSON.parse(text) as TranscriptAnalysis;
    
    // Validate required fields
    if (!analysis.institutionName || !analysis.courses || analysis.courses.length === 0) {
      throw new Error("Invalid transcript analysis - missing required fields");
    }

    return analysis;
  } catch (error) {
    console.error("Error analyzing transcript image:", error);
    throw new Error(`Failed to analyze transcript image: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Detect if a document is a JST (Joint Service Transcript) based on content analysis
 */
export async function detectJST(documentText: string): Promise<{
  isJST: boolean;
  confidence: number;
  indicators: string[];
}> {
  if (!genAI) {
    // Graceful fallback for missing API key - use keyword detection
    const jstKeywords = ['joint service transcript', 'jst', 'military education', 'ace recommendation', 'mos', 'military occupational specialty', 'afsc', 'navy rating'];
    const textLower = documentText.toLowerCase();
    const foundKeywords = jstKeywords.filter(keyword => textLower.includes(keyword));
    
    return {
      isJST: foundKeywords.length >= 2,
      confidence: Math.min(foundKeywords.length * 25, 85), // Max 85% confidence for keyword detection
      indicators: foundKeywords
    };
  }

  const model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash", // Use faster model for detection
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const prompt = `
Analyze this document text to determine if it is a Joint Service Transcript (JST) or military education record.

JST documents typically contain:
- Military branch identifiers (Army, Navy, Air Force, Marines, Coast Guard, Space Force)
- Military Occupational Specialty (MOS) codes like 25B, IT, 3D1X2, 0651, etc.
- Military training course codes and titles
- ACE (American Council on Education) credit recommendations
- Service member information (with privacy protections)
- Military training institutions like:
  - Fort Gordon Signal School
  - Navy Nuclear Power School
  - Sheppard Air Force Base
  - Marine Corps Communication-Electronics School
  - Coast Guard Training Center
- Terms like "Joint Service Transcript", "Military Education", "Service Member", etc.

Return JSON with:
{
  "isJST": boolean (true if this appears to be a JST document),
  "confidence": number (0-100, confidence level),
  "indicators": string[] (list of specific phrases/terms that indicate JST)
}

Document text:
${documentText.substring(0, 2000)} // First 2000 characters for analysis
`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    
    if (!text) {
      return { isJST: false, confidence: 0, indicators: [] };
    }

    const detection = JSON.parse(text);
    return detection;
  } catch (error) {
    console.error("Error detecting JST:", error);
    return { isJST: false, confidence: 0, indicators: [] };
  }
}

/**
 * Enhanced transcript analysis that handles both traditional transcripts and JST
 */
export async function analyzeEnhancedTranscript(
  transcriptText: string,
  militaryService?: MilitaryService
): Promise<EnhancedTranscriptAnalysis> {
  try {
    // First, detect if this is a JST document
    const jstDetection = await detectJST(transcriptText);
    
    if (jstDetection.isJST && jstDetection.confidence > 70) {
      // Process as JST document
      const jstAnalysis = await analyzeJST(transcriptText, militaryService);
      
      // Convert JST analysis to enhanced transcript format
      const enhancedAnalysis: EnhancedTranscriptAnalysis = {
        institutionName: "Military Education (Joint Service Transcript)",
        studentName: jstAnalysis.serviceMember.name,
        studentId: jstAnalysis.serviceMember.serviceNumber || "",
        degreeLevel: "unknown",
        major: `${jstAnalysis.serviceMember.branch.toUpperCase()} Service Member`,
        concentration: undefined,
        gpa: undefined,
        totalCredits: jstAnalysis.totalMilitaryCredits || 0,
        graduationDate: jstAnalysis.serviceMember.separationDate || undefined,
        transferCredits: jstAnalysis.transferableCredits || 0,
        courses: jstAnalysis.militaryEducation.map(course => ({
          courseCode: course.courseCode,
          title: course.courseTitle,
          credits: course.creditHours || 0,
          grade: course.grade || "P", // Default to Pass for military training
          gradePoints: undefined,
          semester: course.completionDate ? `Military Training ${new Date(course.completionDate).getFullYear()}` : "Military Training",
          year: course.completionDate ? new Date(course.completionDate).getFullYear() : 2023,
          department: course.aceRecommendation?.subjectArea || "Military Training",
          transferCredit: true
        })),
        // JST-specific fields
        jstAnalysis,
        militaryCreditsEvaluated: true,
        totalMilitaryCredits: jstAnalysis.totalMilitaryCredits || 0,
        militaryCreditsTransferred: jstAnalysis.transferableCredits || 0
      };
      
      return enhancedAnalysis;
    } else {
      // Process as traditional academic transcript
      const traditionalAnalysis = await analyzeTranscript(transcriptText);
      
      // Convert to enhanced format
      const enhancedAnalysis: EnhancedTranscriptAnalysis = {
        ...traditionalAnalysis,
        militaryCreditsEvaluated: false
      };
      
      return enhancedAnalysis;
    }
  } catch (error) {
    console.error("Error analyzing enhanced transcript:", error);
    throw new Error(`Failed to analyze transcript: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Analyze JST image document
 */
export async function analyzeJSTImage(imagePath: string, militaryService?: MilitaryService): Promise<JstAnalysis> {
  if (!genAI) {
    throw new Error("AI service unavailable: GEMINI_API_KEY not configured. JST image analysis requires AI capabilities. Please contact system administrator.");
  }

  const model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-pro",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  // Read the image file
  const imageData = fs.readFileSync(imagePath);
  const base64Image = imageData.toString('base64');

  const prompt = `
Analyze this Joint Service Transcript (JST) image and extract military education information. Return a JSON object with this structure:

{
  "serviceMember": {
    "name": "Service member's full name",
    "serviceNumber": "Partially redacted service number (last 4 digits only)",
    "branch": "army" | "navy" | "air_force" | "marines" | "coast_guard" | "space_force",
    "entryDate": "ISO date string (YYYY-MM-DD)",
    "separationDate": "ISO date string or null if still active",
    "finalRank": "Final rank achieved"
  },
  "militaryEducation": [
    {
      "courseCode": "Military course code",
      "courseTitle": "Full course title",
      "institutionName": "Military training institution",
      "completionDate": "ISO date string (YYYY-MM-DD)",
      "contactHours": "Total training hours as number",
      "creditHours": "Recommended credit hours",
      "grade": "Grade achieved",
      "branch": "Military branch",
      "trainingLocation": "Training location",
      "certificationsEarned": "Array of certifications earned"
    }
  ],
  "totalMilitaryCredits": "Total military training credits",
  "aceRecommendedCredits": "Total ACE-recommended credits",
  "creditsBySubject": "Object mapping subject areas to credit hours",
  "evaluationDate": "Date JST was generated"
}

Key JST extraction guidelines for military transcripts:
- Look for Military Occupational Specialty (MOS) codes and training
- Extract all military training courses and professional military education
- Identify ACE credit recommendations and contact hours
- Map military branch abbreviations correctly
- Extract service dates and military schools attended
- Handle redacted personal information appropriately

${militaryService ? `
Service Context:
Branch: ${militaryService.branch}
Primary MOS: ${militaryService.primaryMos.code} - ${militaryService.primaryMos.title}
Service Dates: ${militaryService.entryDate} to ${militaryService.separationDate || 'Present'}
` : ''}
`;

  try {
    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: "image/jpeg", // Assume JPEG, but could be PNG
          data: base64Image,
        },
      },
    ]);
    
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

    return jstAnalysis;
  } catch (error) {
    console.error("Error analyzing JST image:", error);
    throw new Error(`Failed to analyze JST image: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}