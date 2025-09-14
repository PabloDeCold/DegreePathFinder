import { useState } from "react";
import StudentDashboard from "@/components/StudentDashboard";
import type { Student, StudentProgress } from "@shared/schema";

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<string>("dashboard");

  // todo: remove mock functionality
  const mockStudent: Student = {
    id: "1",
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
  };

  const mockProgress: StudentProgress = {
    totalCreditsRequired: 120,
    totalCreditsEarned: 78,
    totalCreditsInProgress: 12,
    gpa: 3.45,
    requirementProgress: {
      "core-Core Business": {
        required: 18,
        completed: 15,
        inProgress: 3,
        courses: ["BUS101", "ACCT201", "FIN301"]
      },
      "general_ed-General Education": {
        required: 39,
        completed: 36,
        inProgress: 3,
        courses: ["ENG101", "MATH201", "ECON201", "ECON202"]
      },
      "major-Major Electives": {
        required: 15,
        completed: 12,
        inProgress: 3,
        courses: ["MKT301", "MGT401"]
      },
      "elective-Free Electives": {
        required: 48,
        completed: 15,
        inProgress: 3,
        courses: []
      }
    },
    estimatedGraduation: "Spring 2026"
  };

  const handleViewRequirements = () => {
    console.log('Navigating to requirements page');
    setCurrentView("requirements");
  };

  const handleViewTranscript = () => {
    console.log('Navigating to transcript page');
    setCurrentView("transcript");
  };

  const handleGenerateAudit = () => {
    console.log('Navigating to audit report page');
    setCurrentView("audit");
  };

  return (
    <div className="p-6">
      <StudentDashboard 
        student={mockStudent}
        progress={mockProgress}
        onViewRequirements={handleViewRequirements}
        onViewTranscript={handleViewTranscript}
        onGenerateAudit={handleGenerateAudit}
      />
    </div>
  );
}