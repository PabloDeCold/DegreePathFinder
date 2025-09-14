import CourseTable from "@/components/CourseTable";
import type { Course, StudentEnrollment } from "@shared/schema";

export default function Courses() {
  // todo: remove mock functionality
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
      courseCode: "ACCT202",
      title: "Managerial Accounting",
      description: "Cost accounting and budgeting principles",
      creditHours: 3,
      prerequisites: null,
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
      prerequisites: null,
      department: "Finance",
      level: "undergraduate",
      isActive: 1
    },
    {
      id: "5",
      courseCode: "MKT301",
      title: "Marketing Principles",
      description: "Fundamentals of marketing strategy",
      creditHours: 3,
      prerequisites: null,
      department: "Marketing",
      level: "undergraduate",
      isActive: 1
    },
    {
      id: "6",
      courseCode: "ECON201",
      title: "Microeconomics",
      description: "Individual and firm economic behavior",
      creditHours: 3,
      prerequisites: null,
      department: "Economics",
      level: "undergraduate",
      isActive: 1
    },
    {
      id: "7",
      courseCode: "MBA501",
      title: "Advanced Financial Management",
      description: "Advanced corporate finance and investment theory",
      creditHours: 3,
      prerequisites: null,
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
      courseId: "5",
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
    <div className="p-6">
      <CourseTable 
        courses={mockCourses}
        enrollments={mockEnrollments}
        onAddCourse={handleAddCourse}
        showActions={true}
      />
    </div>
  );
}