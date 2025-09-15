import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronRight, CheckCircle, Circle, Clock } from "lucide-react";
import { useState } from "react";
import type { DegreeRequirement, Course, StudentEnrollment } from "@shared/schema";

interface DegreeRequirementsProps {
  requirements: DegreeRequirement[];
  courses: Course[];
  enrollments: StudentEnrollment[];
  onAddCourse?: (courseCode: string) => void;
}

export default function DegreeRequirements({ 
  requirements, 
  courses, 
  enrollments, 
  onAddCourse 
}: DegreeRequirementsProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Group requirements by category and type
  const groupedRequirements = requirements.reduce((groups, req) => {
    const key = `${req.requirementType}-${req.category || 'general'}`;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(req);
    return groups;
  }, {} as Record<string, DegreeRequirement[]>);

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  // Get course by code
  const getCourseByCode = (courseCode: string) => {
    return courses.find(course => course.courseCode === courseCode);
  };

  // Get enrollment status for course
  const getEnrollmentStatus = (courseCode: string) => {
    const course = getCourseByCode(courseCode);
    if (!course) return null;
    
    const enrollment = enrollments.find(e => e.courseId === course.id);
    return enrollment?.status || null;
  };

  // Calculate progress for a requirement group
  const calculateProgress = (reqGroup: DegreeRequirement[]) => {
    const totalRequired = reqGroup.reduce((sum, req) => sum + (req.creditHoursRequired || 0), 0);
    let completed = 0;
    let inProgress = 0;

    reqGroup.forEach(req => {
      if (req.requiredCourses) {
        req.requiredCourses.forEach(courseCode => {
          const course = getCourseByCode(courseCode);
          if (!course) return;

          const enrollment = enrollments.find(e => e.courseId === course.id);
          if (enrollment?.status === "completed") {
            completed += course.creditHours;
          } else if (enrollment?.status === "enrolled" || enrollment?.status === "in_progress") {
            inProgress += course.creditHours;
          }
        });
      }
    });

    return { totalRequired, completed, inProgress };
  };

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-chart-2" />;
      case "enrolled":
      case "in_progress":
        return <Clock className="h-4 w-4 text-chart-3" />;
      default:
        return <Circle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Card data-testid="card-degree-requirements" className="card-hover glass-effect slide-up">
      <CardHeader>
        <CardTitle className="text-xl font-bold gradient-text">Degree Requirements</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {Object.entries(groupedRequirements).map(([categoryKey, reqGroup]) => {
          const isExpanded = expandedCategories.has(categoryKey);
          const progress = calculateProgress(reqGroup);
          const progressPercent = progress.totalRequired > 0 
            ? Math.round((progress.completed / progress.totalRequired) * 100) 
            : 0;
          
          const categoryName = categoryKey.split('-')[1] || categoryKey;
          const requirementType = categoryKey.split('-')[0];

          return (
            <div key={categoryKey} className="border rounded-lg p-4 hover-elevate slide-up" style={{animationDelay: `${Object.keys(groupedRequirements).indexOf(categoryKey) * 100}ms`}} data-testid={`requirement-category-${categoryKey}`}>
              <Collapsible open={isExpanded} onOpenChange={() => toggleCategory(categoryKey)}>
                <CollapsibleTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-between p-0 h-auto"
                    data-testid={`button-toggle-${categoryKey}`}
                  >
                    <div className="flex items-center gap-3">
                      {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      <div className="text-left">
                        <h3 className="font-bold gradient-text" data-testid={`text-category-name-${categoryKey}`}>
                          {categoryName}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {progress.completed}/{progress.totalRequired} credits completed
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge 
                        variant={progressPercent === 100 ? "default" : "secondary"}
                        className={progressPercent === 100 ? "pulse-glow" : ""}
                        data-testid={`badge-progress-${categoryKey}`}
                      >
                        {progressPercent}%
                      </Badge>
                    </div>
                  </Button>
                </CollapsibleTrigger>

                {/* Progress bar */}
                <div className="mt-3 space-y-2">
                  <Progress value={progressPercent} className="progress-glow" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Completed: {progress.completed} credits</span>
                    {progress.inProgress > 0 && <span>In Progress: {progress.inProgress} credits</span>}
                    <span>Required: {progress.totalRequired} credits</span>
                  </div>
                </div>

                <CollapsibleContent className="mt-4">
                  <div className="space-y-4">
                    {reqGroup.map((req) => (
                      <div key={req.id} className="bg-muted/30 rounded-lg p-4 hover-elevate" data-testid={`requirement-${req.id}`}>
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-medium" data-testid={`text-requirement-description-${req.id}`}>
                              {req.description}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {req.creditHoursRequired} credits required
                            </p>
                          </div>
                          <Badge variant="outline" data-testid={`badge-requirement-type-${req.id}`}>
                            {requirementType.replace('_', ' ')}
                          </Badge>
                        </div>

                        {req.requiredCourses && req.requiredCourses.length > 0 && (
                          <div className="space-y-2">
                            <h5 className="text-sm font-medium">Required Courses:</h5>
                            <div className="grid gap-2">
                              {req.requiredCourses.map((courseCode) => {
                                const course = getCourseByCode(courseCode);
                                const status = getEnrollmentStatus(courseCode);
                                
                                return (
                                  <div 
                                    key={courseCode} 
                                    className="flex items-center justify-between p-2 bg-background rounded border"
                                    data-testid={`required-course-${courseCode}`}
                                  >
                                    <div className="flex items-center gap-3">
                                      {getStatusIcon(status)}
                                      <div>
                                        <span className="font-mono font-medium" data-testid={`text-required-course-code-${courseCode}`}>
                                          {courseCode}
                                        </span>
                                        {course && (
                                          <>
                                            <span className="ml-2" data-testid={`text-required-course-title-${courseCode}`}>
                                              {course.title}
                                            </span>
                                            <span className="ml-2 text-sm text-muted-foreground">
                                              ({course.creditHours} credits)
                                            </span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                    
                                    {!status && onAddCourse && course && (
                                      <Button 
                                        size="sm" 
                                        onClick={() => onAddCourse(courseCode)}
                                        data-testid={`button-add-required-course-${courseCode}`}
                                      >
                                        Add Course
                                      </Button>
                                    )}
                                    
                                    {status && (
                                      <Badge 
                                        variant={status === "completed" ? "default" : "secondary"}
                                        data-testid={`badge-course-status-${courseCode}`}
                                      >
                                        {status === "completed" ? "Completed" : "In Progress"}
                                      </Badge>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}