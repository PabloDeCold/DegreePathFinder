import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { StudentEnrollment, Course } from "@shared/schema";

export default function Transcript() {
  // todo: remove mock functionality
  const mockEnrollments: StudentEnrollment[] = [
    {
      id: "1",
      studentId: "student1",
      courseId: "1",
      semester: "Fall 2022",
      year: 2022,
      grade: "A",
      gradePoints: "4.0",
      status: "completed",
      transferCredit: 0
    },
    {
      id: "2",
      studentId: "student1",
      courseId: "2",
      semester: "Fall 2022",
      year: 2022,
      grade: "B+",
      gradePoints: "3.3",
      status: "completed",
      transferCredit: 0
    },
    {
      id: "3",
      studentId: "student1",
      courseId: "3",
      semester: "Spring 2023",
      year: 2023,
      grade: "A-",
      gradePoints: "3.7",
      status: "completed",
      transferCredit: 0
    },
    {
      id: "4",
      studentId: "student1",
      courseId: "4",
      semester: "Spring 2023",
      year: 2023,
      grade: "B",
      gradePoints: "3.0",
      status: "completed",
      transferCredit: 0
    },
    {
      id: "5",
      studentId: "student1",
      courseId: "5",
      semester: "Fall 2023",
      year: 2023,
      grade: "A",
      gradePoints: "4.0",
      status: "completed",
      transferCredit: 0
    },
    {
      id: "6",
      studentId: "student1",
      courseId: "6",
      semester: "Spring 2024",
      year: 2024,
      grade: null,
      gradePoints: null,
      status: "in_progress",
      transferCredit: 0
    }
  ];

  const mockCourses: Course[] = [
    { id: "1", courseCode: "BUS101", title: "Introduction to Business", creditHours: 3, department: "Business", level: "undergraduate", description: null, prerequisites: null, isActive: 1 },
    { id: "2", courseCode: "ENG101", title: "College Writing", creditHours: 3, department: "English", level: "undergraduate", description: null, prerequisites: null, isActive: 1 },
    { id: "3", courseCode: "MATH201", title: "Business Mathematics", creditHours: 3, department: "Mathematics", level: "undergraduate", description: null, prerequisites: null, isActive: 1 },
    { id: "4", courseCode: "ECON201", title: "Microeconomics", creditHours: 3, department: "Economics", level: "undergraduate", description: null, prerequisites: null, isActive: 1 },
    { id: "5", courseCode: "ACCT201", title: "Financial Accounting", creditHours: 3, department: "Accounting", level: "undergraduate", description: null, prerequisites: null, isActive: 1 },
    { id: "6", courseCode: "STAT201", title: "Business Statistics", creditHours: 3, department: "Statistics", level: "undergraduate", description: null, prerequisites: null, isActive: 1 }
  ];

  // Group enrollments by semester and year
  const groupedEnrollments = mockEnrollments.reduce((groups, enrollment) => {
    const key = `${enrollment.semester} ${enrollment.year}`;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(enrollment);
    return groups;
  }, {} as Record<string, StudentEnrollment[]>);

  const getCourse = (courseId: string) => {
    return mockCourses.find(course => course.id === courseId);
  };

  const calculateSemesterGPA = (enrollments: StudentEnrollment[]) => {
    const completedCourses = enrollments.filter(e => e.status === "completed" && e.gradePoints);
    if (completedCourses.length === 0) return "N/A";
    
    const totalPoints = completedCourses.reduce((sum, e) => {
      const course = getCourse(e.courseId);
      return sum + (parseFloat(e.gradePoints!) * (course?.creditHours || 0));
    }, 0);
    
    const totalCredits = completedCourses.reduce((sum, e) => {
      const course = getCourse(e.courseId);
      return sum + (course?.creditHours || 0);
    }, 0);
    
    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : "N/A";
  };

  return (
    <div className="p-6 space-y-6 slide-up">
      <div>
        <h1 className="text-2xl font-bold gradient-text" data-testid="heading-transcript">Academic Transcript</h1>
        <p className="text-muted-foreground">Complete academic history and course records</p>
      </div>

      {Object.entries(groupedEnrollments)
        .sort((a, b) => {
          const [semesterA, yearA] = a[0].split(' ');
          const [semesterB, yearB] = b[0].split(' ');
          
          if (yearA !== yearB) return parseInt(yearA) - parseInt(yearB);
          
          const semesterOrder = { 'Spring': 1, 'Summer': 2, 'Fall': 3 };
          return (semesterOrder[semesterA as keyof typeof semesterOrder] || 0) - 
                 (semesterOrder[semesterB as keyof typeof semesterOrder] || 0);
        })
        .map(([semester, enrollments], index) => (
          <Card key={semester} className="card-hover hover-elevate" style={{animationDelay: `${index * 100}ms`}} data-testid={`card-semester-${semester.replace(' ', '-')}`}>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle data-testid={`title-semester-${semester.replace(' ', '-')}`}>{semester}</CardTitle>
                <div className="flex gap-4 text-sm">
                  <span>Semester GPA: <strong>{calculateSemesterGPA(enrollments)}</strong></span>
                  <span>Credits: <strong>
                    {enrollments.reduce((sum, e) => {
                      const course = getCourse(e.courseId);
                      return sum + (course?.creditHours || 0);
                    }, 0)}
                  </strong></span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course Code</TableHead>
                    <TableHead>Course Title</TableHead>
                    <TableHead>Credits</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrollments.map((enrollment) => {
                    const course = getCourse(enrollment.courseId);
                    return (
                      <TableRow key={enrollment.id} data-testid={`row-enrollment-${enrollment.id}`}>
                        <TableCell className="font-mono font-medium" data-testid={`cell-course-code-${enrollment.id}`}>
                          {course?.courseCode}
                        </TableCell>
                        <TableCell data-testid={`cell-course-title-${enrollment.id}`}>
                          {course?.title}
                        </TableCell>
                        <TableCell data-testid={`cell-credits-${enrollment.id}`}>
                          {course?.creditHours}
                        </TableCell>
                        <TableCell data-testid={`cell-grade-${enrollment.id}`}>
                          {enrollment.grade ? (
                            <span className="font-semibold">{enrollment.grade}</span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={enrollment.status === "completed" ? "default" : "secondary"}
                            data-testid={`badge-status-${enrollment.id}`}
                          >
                            {enrollment.status === "completed" ? "Completed" : "In Progress"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}