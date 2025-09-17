import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Calendar, 
  Target, 
  Route, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  TrendingUp, 
  MapPin,
  Loader2,
  ChevronRight,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Info,
  AlertCircle
} from "lucide-react";
import type { Course, PlanRequest, PlanResult, PlannedTerm, PlannedCourse, PlanningScenario } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

// Pathway mapping types
interface Semester {
  termName: string;
  termYear: number;
  courses: PathwayCourse[];
  totalCredits: number;
  maxCredits?: number;
  status: 'completed' | 'in_progress' | 'planned' | 'future';
}

interface PathwayCourse {
  courseId: string;
  courseCode: string;
  title: string;
  creditHours: number;
  department: string;
  status: 'completed' | 'in_progress' | 'planned' | 'available' | 'locked';
  prerequisitesMet: boolean;
  alternativeCourses?: string[];
  isElective?: boolean;
  requirementCategory?: string;
}

interface DegreePath {
  pathId: string;
  pathName: string;
  description: string;
  estimatedCompletion: string;
  totalSemesters: number;
  totalCredits: number;
  difficultyLevel: 'easy' | 'moderate' | 'challenging';
  semesters: Semester[];
  advantages: string[];
  considerations: string[];
}

interface CoursePathwayMappingProps {
  studentId: string;
  student?: any;
  progress?: any;
  requirements?: any;
  completedCourses?: string[];
  className?: string;
  isExpanded?: boolean;
  isTabActive?: boolean;
}

// Transform API response to DegreePath format
const transformApiResponseToPathways = (apiResponse: PlanResult, completedCourses: string[] = []): DegreePath[] => {
  if (!apiResponse?.scenarios) {
    return [];
  }

  const pathways: DegreePath[] = [];
  
  // Map each scenario to a pathway
  Object.entries(apiResponse.scenarios).forEach(([scenarioKey, scenarioData]) => {
    const scenario = scenarioKey as PlanningScenario;
    
    // Determine difficulty level
    let difficultyLevel: 'easy' | 'moderate' | 'challenging' = 'moderate';
    if (scenario === 'part_time') difficultyLevel = 'easy';
    if (scenario === 'early') difficultyLevel = 'challenging';
    
    // Transform terms to semesters
    const semesters: Semester[] = scenarioData.terms.map((term: PlannedTerm, index: number) => {
      // Determine semester status based on timeline
      let status: 'completed' | 'in_progress' | 'planned' | 'future' = 'planned';
      if (index === 0) {
        status = 'in_progress';
      } else if (index > 6) {
        status = 'future';
      }
      
      // Transform courses
      const courses: PathwayCourse[] = term.courses.map((course: PlannedCourse) => {
        // Determine course status
        let courseStatus: 'completed' | 'in_progress' | 'planned' | 'available' | 'locked' = 'available';
        if (completedCourses.includes(course.courseCode)) {
          courseStatus = 'completed';
        } else if (index === 0) {
          courseStatus = 'in_progress';
        } else if (course.prerequisitesMet) {
          courseStatus = 'planned';
        } else {
          courseStatus = 'locked';
        }
        
        return {
          courseId: course.courseId,
          courseCode: course.courseCode,
          title: course.title,
          creditHours: Math.round(course.creditValue),
          department: extractDepartmentFromCode(course.courseCode),
          status: courseStatus,
          prerequisitesMet: course.prerequisitesMet,
          isElective: course.priority === 'low',
          requirementCategory: course.isRequired ? 'Core' : 'Elective'
        };
      });
      
      return {
        termName: term.season,
        termYear: term.year,
        courses,
        totalCredits: term.totalCredits,
        maxCredits: term.maxCredits,
        status
      };
    });
    
    // Define pathway metadata
    const pathwayInfo = {
      standard: {
        name: 'Standard Track',
        description: 'Traditional course progression following recommended sequence',
        advantages: [
          'Follows proven sequence used by most students',
          'Balanced course load each semester',
          'Maximum flexibility for course selection'
        ],
        considerations: [
          'Takes longer than accelerated options',
          'May require summer courses if behind'
        ]
      },
      accelerated: {
        name: 'Accelerated Track', 
        description: 'Intensive course load for faster graduation',
        advantages: [
          'Graduate one semester early',
          'Reduced total cost',
          'Earlier entry into workforce'
        ],
        considerations: [
          'Higher course load each semester',
          'Limited flexibility for course changes',
          'Requires strong academic performance'
        ]
      },
      flexible: {
        name: 'Flexible Track',
        description: 'Part-time friendly with evening and online options', 
        advantages: [
          'Lower course load per semester',
          'Work-friendly schedule',
          'Many online options available'
        ],
        considerations: [
          'Takes longer to complete',
          'Limited course selection flexibility',
          'May require summer courses'
        ]
      }
    };
    
    // Map scenario names for display
    const scenarioMap = {
      'on_time': 'standard',
      'early': 'accelerated', 
      'part_time': 'flexible'
    } as const;
    
    const pathKey = scenarioMap[scenario as keyof typeof scenarioMap] || 'standard';
    const pathInfo = pathwayInfo[pathKey];
    
    pathways.push({
      pathId: pathKey,
      pathName: pathInfo.name,
      description: pathInfo.description,
      estimatedCompletion: scenarioData.predictedGraduation,
      totalSemesters: scenarioData.totalTerms,
      totalCredits: scenarioData.totalCredits,
      difficultyLevel,
      semesters,
      advantages: pathInfo.advantages,
      considerations: pathInfo.considerations
    });
  });
  
  return pathways;
};

// Helper function to extract department from course code
const extractDepartmentFromCode = (courseCode: string): string => {
  const match = courseCode.match(/^([A-Z]+)/);
  if (!match) return 'General';
  
  const deptMap: Record<string, string> = {
    'CS': 'Computer Science',
    'MATH': 'Mathematics',
    'ENG': 'English',
    'HIST': 'History',
    'PHYS': 'Physics',
    'CHEM': 'Chemistry',
    'BIO': 'Biology',
    'PSY': 'Psychology',
    'SOC': 'Sociology',
    'ECON': 'Economics',
    'ACCT': 'Accounting',
    'BUS': 'Business',
    'ART': 'Art',
    'MUS': 'Music',
    'PE': 'Physical Education'
  };
  
  return deptMap[match[1]] || match[1];
};

// Loading skeleton component
const PathwayLoadingSkeleton = () => (
  <div className="space-y-4">
    <div className="flex gap-2">
      <Skeleton className="h-10 w-32" />
      <Skeleton className="h-10 w-32" />
      <Skeleton className="h-10 w-32" />
    </div>
    
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-5 w-20" />
            </div>
            <Skeleton className="h-4 w-96" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((j) => (
                <div key={j} className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <div className="space-y-1">
                    {[1, 2, 3].map((k) => (
                      <Skeleton key={k} className="h-8 w-full" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

const getCourseStatusColor = (status: string) => {
  const colors = {
    completed: "text-green-600 bg-green-100",
    in_progress: "text-orange-600 bg-orange-100",
    planned: "text-blue-600 bg-blue-100",
    available: "text-primary bg-primary/10",
    locked: "text-muted-foreground bg-muted"
  };
  return colors[status as keyof typeof colors] || colors.available;
};

const getCourseStatusIcon = (status: string) => {
  switch (status) {
    case 'completed':
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    case 'in_progress':
      return <Clock className="w-4 h-4 text-orange-600" />;
    case 'planned':
      return <Target className="w-4 h-4 text-blue-600" />;
    case 'locked':
      return <AlertTriangle className="w-4 h-4 text-muted-foreground" />;
    default:
      return <BookOpen className="w-4 h-4 text-primary" />;
  }
};

const getDifficultyBadgeVariant = (difficulty: string) => {
  switch (difficulty) {
    case 'easy':
      return 'default';
    case 'moderate':
      return 'secondary';
    case 'challenging':
      return 'destructive';
    default:
      return 'outline';
  }
};

export default function CoursePathwayMapping({
  studentId,
  student,
  progress,
  requirements,
  completedCourses = [],
  className,
  isExpanded = true,
  isTabActive = true
}: CoursePathwayMappingProps) {
  const [selectedPath, setSelectedPath] = useState<string>("standard");
  const [viewMode, setViewMode] = useState<"pathway" | "timeline" | "critical">("pathway");

  // Build plan request parameters based on selected path
  const buildPlanRequest = useCallback((pathType: string): PlanRequest => {
    const baseRequest: PlanRequest = {
      studentId,
      scenario: 'on_time' as PlanningScenario,
      preferences: {
        maxCreditsPerTerm: 18,
        minCreditsPerTerm: 12,
        includeSummerTerms: false,
        avoidCourseCodes: [],
        prioritizeCourses: []
      },
      constraints: {
        respectPrerequisites: true,
        respectCourseOfferings: true,
        balanceWorkload: true
      }
    };
    
    // Adjust parameters based on selected path
    switch (pathType) {
      case 'accelerated':
        return {
          ...baseRequest,
          scenario: 'early',
          preferences: {
            ...baseRequest.preferences,
            maxCreditsPerTerm: 21,
            minCreditsPerTerm: 15,
            includeSummerTerms: true
          }
        };
      case 'flexible':
        return {
          ...baseRequest,
          scenario: 'part_time',
          preferences: {
            ...baseRequest.preferences,
            maxCreditsPerTerm: 12,
            minCreditsPerTerm: 6,
            includeSummerTerms: false
          }
        };
      default:
        return baseRequest;
    }
  }, [studentId]);

  // Fetch pathway data from real API endpoint with lazy loading
  const { data: pathwayData, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/planning/optimize', studentId, selectedPath, {
      completedCourses: completedCourses.join(','),
      programId: student?.currentProgramId,
      timestamp: Date.now() // Cache bust when needed
    }],
    queryFn: async () => {
      const planRequest = buildPlanRequest(selectedPath);
      const response = await apiRequest(`/api/planning/optimize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(planRequest)
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch pathways: ${response.status}`);
      }
      
      return response.json() as Promise<PlanResult>;
    },
    enabled: !!studentId && !!student && isExpanded && isTabActive,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Transform API data into pathway format
  const pathways = pathwayData ? transformApiResponseToPathways(pathwayData, completedCourses) : [];

  // Update selected path when pathways change
  useEffect(() => {
    if (pathways.length > 0 && !pathways.find(p => p.pathId === selectedPath)) {
      setSelectedPath(pathways[0].pathId);
    }
  }, [pathways, selectedPath]);

  // Early return if component is not active (lazy loading)
  if (!isExpanded || !isTabActive) {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="text-center text-muted-foreground py-8">
          <Info className="w-8 h-8 mx-auto mb-2" />
          <p>Pathway mapping will load when this section is expanded</p>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="flex items-center gap-2 mb-4">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm text-muted-foreground">Generating pathway analysis...</span>
        </div>
        <PathwayLoadingSkeleton />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={`space-y-4 ${className}`}>
        <Alert variant="destructive">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>
              Failed to load pathway analysis. 
              {error instanceof Error ? error.message : 'Please try again.'}
            </span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => refetch()}
              data-testid="button-retry-pathways"
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // No data state
  if (!pathways.length) {
    return (
      <div className={`space-y-4 ${className}`}>
        <Alert>
          <Info className="w-4 h-4" />
          <AlertDescription>
            No pathway data available for this student. This may be because:
            <ul className="mt-2 ml-4 list-disc text-sm">
              <li>Student program requirements are not yet configured</li>
              <li>Insufficient course completion data</li>
              <li>No remaining courses to plan</li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const selectedPathway = pathways.find(p => p.pathId === selectedPath) || pathways[0];

  // Calculate pathway statistics
  const completedCredits = progress?.totalCreditsEarned || 45;
  const totalCredits = selectedPathway.totalCredits;
  const progressPercentage = (completedCredits / totalCredits) * 100;
  
  const completedSemesters = selectedPathway.semesters.filter(s => s.status === 'completed').length;
  const remainingSemesters = selectedPathway.semesters.length - completedSemesters;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with pathway selection */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-xl" data-testid="text-pathway-title">Degree Pathway Planning</h3>
          <p className="text-muted-foreground">
            Visualize different paths to graduation with course sequencing
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={selectedPath} onValueChange={setSelectedPath} data-testid="select-pathway">
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Select pathway" />
            </SelectTrigger>
            <SelectContent>
              {pathways.map(pathway => (
                <SelectItem key={pathway.pathId} value={pathway.pathId}>
                  {pathway.pathName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Tabs value={viewMode} onValueChange={(value: any) => setViewMode(value)} data-testid="tabs-pathway-view">
            <TabsList>
              <TabsTrigger value="pathway" data-testid="tab-pathway">Pathway</TabsTrigger>
              <TabsTrigger value="timeline" data-testid="tab-timeline">Timeline</TabsTrigger>
              <TabsTrigger value="critical" data-testid="tab-critical">Critical Path</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Pathway overview */}
      <Card>
        <CardHeader>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Route className="w-5 h-5 text-primary" />
                <span data-testid="text-pathway-name">{selectedPathway.pathName}</span>
                <Badge variant={getDifficultyBadgeVariant(selectedPathway.difficultyLevel)}>
                  {selectedPathway.difficultyLevel}
                </Badge>
              </CardTitle>
              <p className="text-muted-foreground mt-1" data-testid="text-pathway-description">
                {selectedPathway.description}
              </p>
            </div>
            
            <div className="flex gap-6 text-sm">
              <div className="text-center">
                <div className="font-semibold text-lg" data-testid="text-estimated-completion">
                  {selectedPathway.estimatedCompletion}
                </div>
                <div className="text-muted-foreground">Est. Completion</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-lg" data-testid="text-semesters-left">{remainingSemesters}</div>
                <div className="text-muted-foreground">Semesters Left</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-lg" data-testid="text-credits-left">
                  {totalCredits - completedCredits}
                </div>
                <div className="text-muted-foreground">Credits Left</div>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            {/* Progress bar */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Degree Progress</span>
                <span data-testid="text-progress-fraction">
                  {completedCredits}/{totalCredits} credits ({Math.round(progressPercentage)}%)
                </span>
              </div>
              <Progress value={progressPercentage} className="h-2" data-testid="progress-degree" />
            </div>
            
            {/* Advantages and considerations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-sm text-green-700 mb-2 flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  Advantages
                </h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {selectedPathway.advantages.map((advantage, index) => (
                    <li key={index} className="flex items-start gap-2" data-testid={`text-advantage-${index}`}>
                      <span className="w-1 h-1 bg-green-600 rounded-full mt-2 flex-shrink-0"></span>
                      {advantage}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-sm text-orange-700 mb-2 flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4" />
                  Considerations
                </h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {selectedPathway.considerations.map((consideration, index) => (
                    <li key={index} className="flex items-start gap-2" data-testid={`text-consideration-${index}`}>
                      <span className="w-1 h-1 bg-orange-600 rounded-full mt-2 flex-shrink-0"></span>
                      {consideration}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pathway visualization based on view mode */}
      <TabsContent value="pathway" className="mt-0">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Semester-by-Semester Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              <div className="space-y-6">
                {selectedPathway.semesters.map((semester, semesterIndex) => (
                  <div key={`${semester.termName}-${semester.termYear}`} className="relative">
                    {/* Semester header */}
                    <div className="flex items-center gap-4 mb-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        semester.status === 'completed' ? 'bg-green-100 text-green-700' :
                        semester.status === 'in_progress' ? 'bg-orange-100 text-orange-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {semesterIndex + 1}
                      </div>
                      <div>
                        <h4 className="font-medium" data-testid={`text-semester-${semesterIndex}`}>
                          {semester.termName} {semester.termYear}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {semester.totalCredits} credits 
                          {semester.maxCredits && ` • Max: ${semester.maxCredits}`}
                        </p>
                      </div>
                      <Badge variant="outline" className="ml-auto">
                        {semester.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    
                    {/* Courses in semester */}
                    <div className="ml-12 space-y-3">
                      {semester.courses.map((course, courseIndex) => (
                        <div 
                          key={course.courseId}
                          className="flex items-center gap-3 p-3 rounded-lg border hover-elevate cursor-pointer"
                          data-testid={`course-${semester.termName}-${semester.termYear}-${courseIndex}`}
                        >
                          <div className="flex-shrink-0">
                            {getCourseStatusIcon(course.status)}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm" data-testid={`text-course-code-${courseIndex}`}>
                                {course.courseCode}
                              </span>
                              <span className="text-xs text-muted-foreground">•</span>
                              <span className="text-xs text-muted-foreground">
                                {course.creditHours} credits
                              </span>
                              {course.isElective && (
                                <Badge variant="outline" className="text-xs">Elective</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground truncate" data-testid={`text-course-title-${courseIndex}`}>
                              {course.title}
                            </p>
                            <p className="text-xs text-muted-foreground">{course.requirementCategory}</p>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={`text-xs ${getCourseStatusColor(course.status)}`}>
                              {course.status.replace('_', ' ')}
                            </Badge>
                            {!course.prerequisitesMet && (
                              <AlertTriangle className="w-4 h-4 text-orange-500" title="Prerequisites not met" />
                            )}
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {/* Connection line to next semester */}
                    {semesterIndex < selectedPathway.semesters.length - 1 && (
                      <div className="flex items-center justify-center mt-6">
                        <div className="w-px h-6 bg-border"></div>
                        <ArrowRight className="w-4 h-4 text-muted-foreground mx-2" />
                        <div className="w-px h-6 bg-border"></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Timeline View */}
      <TabsContent value="timeline" className="mt-0">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Timeline View
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {selectedPathway.semesters.map((semester, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-24 text-sm font-medium">
                    {semester.termName} {semester.termYear}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-muted-foreground mb-1">
                      {semester.totalCredits} credits • {semester.courses.length} courses
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {semester.courses.map(c => c.courseCode).join(', ')}
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {semester.status.replace('_', ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Critical Path View */}
      <TabsContent value="critical" className="mt-0">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Critical Path Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert>
              <Info className="w-4 h-4" />
              <AlertDescription>
                Critical path analysis helps identify courses that are essential for staying on track. 
                Focus on prerequisite chains and high-priority courses.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </TabsContent>
    </div>
  );
}