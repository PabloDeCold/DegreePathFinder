import CourseTable from '../CourseTable';
import type { Course, StudentEnrollment } from "@shared/schema";

export default function CourseTableExample() {
  // todo: remove mock functionality
  const mockCourses: Course[] = [
    {
      id: "1",
      courseCode: "BUS101",
      title: "Introduction to Business",
      description: "Fundamental concepts of business operations",
      creditHours: 3,
      prerequisites: [],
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
      prerequisites: [],
      department: "Accounting",
      level: "undergraduate",
      isActive: 1
    },
    {
      id: "3",
      courseCode: "ACCT202",
      title: "Managerial Accounting",
      description: "Cost accounting and budgeting principles",
      creditHours: 3,
      prerequisites: ["ACCT201"],
      department: "Accounting",
      level: "undergraduate",
      isActive: 1
    },
    {
      id: "4",
      courseCode: "FIN301",
      title: "Corporate Finance",
      description: "Financial management and investment decisions",
      creditHours: 3,
      prerequisites: ["ACCT201"],
      department: "Finance",
      level: "undergraduate",
      isActive: 1
    },
    {
      id: "5",
      courseCode: "MBA501",
      title: "Advanced Financial Management",
      description: "Advanced corporate finance and investment theory",
      creditHours: 3,
      prerequisites: [],
      department: "Finance",
      level: "graduate",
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
      courseId: "3",
      semester: "Spring 2024",
      year: 2024,
      grade: null,
      gradePoints: null,
      status: "in_progress",
      transferCredit: 0
    }
  ];

  const handleAddCourse = (course: Course) => {
    console.log('Add course triggered:', course.courseCode);
  };

  return (
    <CourseTable 
      courses={mockCourses}
      enrollments={mockEnrollments}
      onAddCourse={handleAddCourse}
      showActions={true}
    />
  );
}