import * as fs from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { TranscriptAnalysis } from "@shared/schema";

// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"
// - do not change this unless explicitly requested by the user

// This API key is from Gemini Developer API Key, not vertex AI API Key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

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