import { useQuery } from "@tanstack/react-query";
import CourseTable from "@/components/CourseTable";
import type { Course, StudentEnrollment } from "@shared/schema";

export default function Courses() {
  // Fetch courses from API
  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  // Fetch student enrollments from API (using a mock student ID)
  const mockStudentId = "mock-student-1";
  const { data: enrollments = [] } = useQuery<StudentEnrollment[]>({
    queryKey: ["/api/students", mockStudentId, "enrollments"],
  });

  const handleAddCourse = (course: Course) => {
    console.log('Add course triggered:', course.courseCode);
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">Loading courses...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <CourseTable 
        courses={courses}
        enrollments={enrollments}
        onAddCourse={handleAddCourse}
        showActions={true}
      />
    </div>
  );
}