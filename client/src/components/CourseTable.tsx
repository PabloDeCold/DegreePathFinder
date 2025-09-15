import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter } from "lucide-react";
import type { Course, StudentEnrollment } from "@shared/schema";

interface CourseTableProps {
  courses: Course[];
  enrollments?: StudentEnrollment[];
  onAddCourse?: (course: Course) => void;
  showActions?: boolean;
}

export default function CourseTable({ 
  courses, 
  enrollments = [], 
  onAddCourse, 
  showActions = true 
}: CourseTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");

  // Get unique departments for filter
  const departments = Array.from(new Set(courses.map(course => course.department))).sort();

  // Filter courses based on search and filters
  const filteredCourses = courses.filter(course => {
    const matchesSearch = 
      course.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDepartment = departmentFilter === "all" || course.department === departmentFilter;
    const matchesLevel = levelFilter === "all" || course.level === levelFilter;

    return matchesSearch && matchesDepartment && matchesLevel;
  });

  // Get enrollment status for a course
  const getEnrollmentStatus = (courseId: string) => {
    const enrollment = enrollments.find(e => e.courseId === courseId);
    return enrollment?.status || null;
  };

  const getStatusBadge = (status: string | null, grade?: string) => {
    if (!status) return null;
    
    switch (status) {
      case "completed":
        return <Badge variant="default" data-testid={`badge-completed`}>Completed {grade ? `(${grade})` : ''}</Badge>;
      case "enrolled":
      case "in_progress":
        return <Badge variant="secondary" data-testid={`badge-enrolled`}>In Progress</Badge>;
      case "dropped":
        return <Badge variant="destructive" data-testid={`badge-dropped`}>Dropped</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card data-testid="card-course-table" className="card-hover glass-effect slide-up">
      <CardHeader>
        <CardTitle className="text-xl font-bold gradient-text">Course Catalog</CardTitle>
        
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 slide-up">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-primary" />
            <Input
              placeholder="Search courses by code, title, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 hover-elevate font-medium"
              data-testid="input-course-search"
            />
          </div>
          
          <div className="flex gap-2">
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger className="w-40 hover-elevate font-medium" data-testid="select-department-filter">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="w-36 hover-elevate font-medium" data-testid="select-level-filter">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="undergraduate">Undergraduate</SelectItem>
                <SelectItem value="graduate">Graduate</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course Code</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Credits</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Status</TableHead>
                {showActions && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCourses.map((course) => {
                const status = getEnrollmentStatus(course.id);
                const enrollment = enrollments.find(e => e.courseId === course.id);
                
                return (
                  <TableRow key={course.id} className="hover-elevate" data-testid={`row-course-${course.courseCode}`}>
                    <TableCell className="font-mono font-medium" data-testid={`text-course-code-${course.courseCode}`}>
                      {course.courseCode}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium" data-testid={`text-course-title-${course.courseCode}`}>
                          {course.title}
                        </div>
                        {course.prerequisites && course.prerequisites.length > 0 && (
                          <div className="text-sm text-muted-foreground">
                            Prerequisites: {course.prerequisites.join(", ")}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell data-testid={`text-department-${course.courseCode}`}>
                      {course.department}
                    </TableCell>
                    <TableCell data-testid={`text-credits-${course.courseCode}`}>
                      {course.creditHours}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" data-testid={`badge-level-${course.courseCode}`}>
                        {course.level}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(status, enrollment?.grade || undefined)}
                    </TableCell>
                    {showActions && (
                      <TableCell>
                        {!status && onAddCourse && (
                          <Button 
                            size="sm" 
                            onClick={() => onAddCourse(course)}
                            data-testid={`button-add-course-${course.courseCode}`}
                          >
                            Add Course
                          </Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          
          {filteredCourses.length === 0 && (
            <div className="text-center py-8 text-muted-foreground" data-testid="text-no-courses">
              No courses found matching your criteria.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}