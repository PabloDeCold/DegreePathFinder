import DegreeRequirements from '../DegreeRequirements';
import type { DegreeRequirement, Course, StudentEnrollment } from "@shared/schema";

export default function DegreeRequirementsExample() {
  // todo: remove mock functionality
  const mockRequirements: DegreeRequirement[] = [
    {
      id: "1",
      degreeLevel: "BA",
      major: "Business Administration",
      concentration: null,
      requirementType: "core",
      requiredCourses: ["BUS101", "ACCT201", "FIN301", "MKT301", "MGT401", "STAT201"],
      creditHoursRequired: 18,
      description: "Essential business courses",
      category: "Core Business"
    },
    {
      id: "2",
      degreeLevel: "BA",
      major: "Business Administration",
      concentration: null,
      requirementType: "general_ed",
      requiredCourses: ["ENG101", "MATH201", "ECON201", "ECON202"],
      creditHoursRequired: 39,
      description: "Liberal arts and sciences",
      category: "General Education"
    },
    {
      id: "3",
      degreeLevel: "BA",
      major: "Business Administration",
      concentration: null,
      requirementType: "major",
      requiredCourses: null,
      creditHoursRequired: 15,
      description: "Business concentration courses",
      category: "Major Electives"
    },
    {
      id: "4",
      degreeLevel: "BA",
      major: "Business Administration",
      concentration: null,
      requirementType: "elective",
      requiredCourses: null,
      creditHoursRequired: 48,
      description: "Additional courses of student's choice",
      category: "Free Electives"
    }
  ];

  const mockCourses: Course[] = [
    {
      id: "1",
      courseCode: "BUS101",
      title: "Introduction to Business",
      description: "Fundamental concepts of business operations",
      creditHours: 3,
      prerequisites: null,
      department: "Business",
      level: "undergraduate",
      isActive: 1
    },
    {
      id: "2",
      courseCode: "ACCT201",
      title: "Financial Accounting",
      description: "Basic principles of financial accounting",
      creditHours: 3,
      prerequisites: null,
      department: "Accounting",
      level: "undergraduate",
      isActive: 1
    },
    {
      id: "3",
      courseCode: "FIN301",
      title: "Corporate Finance",
      description: "Financial management and investment decisions",
      creditHours: 3,
      prerequisites: null,
      department: "Finance",
      level: "undergraduate",
      isActive: 1
    },
    {
      id: "4",
      courseCode: "ENG101",
      title: "College Writing",
      description: "Academic writing and communication skills",
      creditHours: 3,
      prerequisites: null,
      department: "English",
      level: "undergraduate",
      isActive: 1
    }
  ];

  const mockEnrollments: StudentEnrollment[] = [
    {
      id: "1",
      studentId: "student1",
      courseId: "1",
      semester: "Fall 2023",
      year: 2023,
      grade: "A",
      gradePoints: "4.0",
      status: "completed",
      transferCredit: 0
    },
    {
      id: "2",
      studentId: "student1",
      courseId: "2",
      semester: "Fall 2023",
      year: 2023,
      grade: "B+",
      gradePoints: "3.3",
      status: "completed",
      transferCredit: 0
    },
    {
      id: "3",
      studentId: "student1",
      courseId: "4",
      semester: "Spring 2024",
      year: 2024,
      grade: null,
      gradePoints: null,
      status: "in_progress",
      transferCredit: 0
    }
  ];

  const handleAddCourse = (courseCode: string) => {
    console.log('Add course triggered:', courseCode);
  };

  return (
    <DegreeRequirements 
      requirements={mockRequirements}
      courses={mockCourses}
      enrollments={mockEnrollments}
      onAddCourse={handleAddCourse}
    />
  );
}