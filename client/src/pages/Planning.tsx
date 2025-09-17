import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { useGamification } from "@/hooks/use-gamification";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import AchievementToast from "@/components/AchievementToast";
import Celebration from "@/components/Celebration";
import ScheduleOptimizer from "@/components/ScheduleOptimizer";
import GpaCalculator from "@/components/GpaCalculator";
import WorkloadPredictor from "@/components/WorkloadPredictor";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { 
  Search, 
  Plus, 
  Calendar, 
  BookOpen, 
  GraduationCap,
  Clock,
  Users,
  Filter,
  Zap,
  Target,
  AlertTriangle,
  CheckCircle,
  Info,
  TrendingUp,
  Settings,
  Bot,
  Lightbulb,
  Sparkles,
  Calculator,
  Brain,
  BarChart3
} from "lucide-react";
import type { Course, StudentEnrollment, PlanRequest, PlanResult, PlanningScenario, PlannedTerm } from "@shared/schema";
import CourseCard from "@/components/CourseCard";
import SemesterColumn from "@/components/SemesterColumn";
import { AiGuidance } from "@/components/AiGuidance";

// Mock data - will be replaced with real API calls
const mockCourses: Course[] = [
  {
    id: "1",
    tenantId: "default-tenant",
    courseCode: "BUS101",
    title: "Introduction to Business",
    description: "Fundamental concepts of business operations",
    creditHours: 3,
    creditValue: "3",
    creditSystem: "credit_hours",
    prerequisites: null,
    corequisites: null,
    department: "Business",
    level: "undergraduate",
    catalogYear: "2024-2025",
    maxEnrollment: 30,
    currentEnrollment: 0,
    waitlistCapacity: 10,
    currentWaitlist: 0,
    instructorId: null,
    scheduleId: null,
    syllabusUrl: null,
    isActive: true,
    effectiveDate: new Date(),
    expirationDate: null,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "2",
    tenantId: "default-tenant", 
    courseCode: "ACCT201",
    title: "Financial Accounting",
    description: "Basic principles of financial accounting",
    creditHours: 3,
    creditValue: "3",
    creditSystem: "credit_hours",
    prerequisites: null,
    corequisites: null,
    department: "Accounting",
    level: "undergraduate",
    catalogYear: "2024-2025",
    maxEnrollment: 30,
    currentEnrollment: 0,
    waitlistCapacity: 10,
    currentWaitlist: 0,
    instructorId: null,
    scheduleId: null,
    syllabusUrl: null,
    isActive: true,
    effectiveDate: new Date(),
    expirationDate: null,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  // Create a helper function to generate complete course objects
  ...[
    { id: "3", courseCode: "FIN301", title: "Corporate Finance", description: "Financial management and investment decisions", creditHours: 3, prerequisites: ["ACCT201"], department: "Finance" },
    { id: "4", courseCode: "MKT301", title: "Marketing Principles", description: "Fundamentals of marketing strategy", creditHours: 3, prerequisites: null, department: "Marketing" },
    { id: "5", courseCode: "MGT401", title: "Strategic Management", description: "Business strategy and competitive analysis", creditHours: 3, prerequisites: ["BUS101", "FIN301"], department: "Management" },
    { id: "6", courseCode: "ENG101", title: "College Writing", description: "Academic writing and communication skills", creditHours: 3, prerequisites: null, department: "English" },
    { id: "7", courseCode: "MATH201", title: "Business Statistics", description: "Statistical analysis for business decisions", creditHours: 3, prerequisites: null, department: "Mathematics" },
    { id: "8", courseCode: "ECON201", title: "Microeconomics", description: "Individual and firm economic behavior", creditHours: 3, prerequisites: null, department: "Economics" }
  ].map(course => ({
    ...course,
    tenantId: "default-tenant",
    creditValue: course.creditHours.toString(),
    creditSystem: "credit_hours" as const,
    corequisites: null,
    level: "undergraduate" as const,
    catalogYear: "2024-2025",
    maxEnrollment: 30,
    currentEnrollment: 0,
    waitlistCapacity: 10,
    currentWaitlist: 0,
    instructorId: null,
    scheduleId: null,
    syllabusUrl: null,
    clinicalHours: null,
    labHours: null,
    practicum: null,
    courseType: "lecture",
    specialRequirements: null,
    isActive: true,
    effectiveDate: new Date(),
    expirationDate: null,
    createdAt: new Date(),
    updatedAt: new Date()
  }))
];

interface PlannedCourse {
  course: Course;
  semester: string;
  year: number;
}

interface SemesterPlan {
  id: string;
  title: string;
  year: number;
  season: string;
  courses: PlannedCourse[];
  maxCredits: number;
}

export default function Planning() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [availableCourses] = useState<Course[]>(mockCourses);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [newAchievements, setNewAchievements] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("comprehensive");
  const [selectedScenario, setSelectedScenario] = useState<PlanningScenario>("on_time");
  const [planningPreferences, setPlanningPreferences] = useState({
    maxCreditsPerTerm: 18,
    minCreditsPerTerm: 12,
    includeSummerTerms: false,
    avoidCourseCodes: [],
    prioritizeCourses: [],
    targetGraduation: "Spring 2028"
  });
  const [optimizedPlan, setOptimizedPlan] = useState<PlanResult | null>(null);

  // Mock student ID for API calls
  const mockStudentId = "fc376996-defd-419b-8260-1e7bc3db4749";
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // State for comprehensive planning
  const [selectedCoursesForPlanning, setSelectedCoursesForPlanning] = useState<string[]>([]);
  const [currentAcademicTerm, setCurrentAcademicTerm] = useState("Fall 2024");

  // Use centralized gamification hook
  const { triggerPlanCreated, isPending } = useGamification({
    studentId: mockStudentId,
    onAchievementUnlocked: (achievements) => {
      setNewAchievements(achievements);
      setCelebrationActive(true);
    },
    onCelebration: () => {
      setCelebrationActive(true);
    }
  });

  // Planning optimization mutation
  const optimizePlanMutation = useMutation({
    mutationFn: async (request: PlanRequest) => {
      const response = await apiRequest('POST', '/api/planning/optimize', request);
      return response.json() as Promise<PlanResult>;
    },
    onSuccess: (result) => {
      setOptimizedPlan(result);
      setActiveTab("optimized");
      toast({
        title: "Plan Optimized!",
        description: `Generated ${Object.keys(result.scenarios).length} graduation scenarios. Best option: ${result.recommendations.bestScenario} graduation.`,
      });
      // Trigger gamification event
      triggerPlanCreated({
        totalCredits: result.currentProgress.creditsRemaining,
        semestersPlanned: result.scenarios[result.recommendations.bestScenario].totalTerms
      });
    },
    onError: (error) => {
      console.error('Plan optimization failed:', error);
      toast({
        title: "Optimization Failed",
        description: "Failed to generate optimized graduation plan. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Generate optimized plan
  const handleOptimizePlan = () => {
    const request: PlanRequest = {
      studentId: mockStudentId,
      scenario: selectedScenario,
      preferences: planningPreferences,
      constraints: {
        respectPrerequisites: true,
        respectCourseOfferings: true,
        balanceWorkload: true
      }
    };
    optimizePlanMutation.mutate(request);
  };

  const handleCelebration = () => {
    setCelebrationActive(true);
  };

  const handleCelebrationComplete = () => {
    setCelebrationActive(false);
    setNewAchievements([]);
  };
  
  // Initialize semester plans for 4-year degree
  const [semesterPlans, setSemesterPlans] = useState<SemesterPlan[]>([
    { id: "fall-2024", title: "Fall 2024", year: 2024, season: "Fall", courses: [], maxCredits: 18 },
    { id: "spring-2025", title: "Spring 2025", year: 2025, season: "Spring", courses: [], maxCredits: 18 },
    { id: "fall-2025", title: "Fall 2025", year: 2025, season: "Fall", courses: [], maxCredits: 18 },
    { id: "spring-2026", title: "Spring 2026", year: 2026, season: "Spring", courses: [], maxCredits: 18 },
    { id: "fall-2026", title: "Fall 2026", year: 2026, season: "Fall", courses: [], maxCredits: 18 },
    { id: "spring-2027", title: "Spring 2027", year: 2027, season: "Spring", courses: [], maxCredits: 18 },
    { id: "fall-2027", title: "Fall 2027", year: 2027, season: "Fall", courses: [], maxCredits: 18 },
    { id: "spring-2028", title: "Spring 2028", year: 2028, season: "Spring", courses: [], maxCredits: 18 },
  ]);

  // Enhanced sensors for mobile touch interaction
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Minimum distance before drag starts
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250, // Long press activation for mobile
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor)
  );

  // Get unique departments for filter
  const departments = Array.from(new Set(availableCourses.map(course => course.department))).sort();

  // Filter available courses
  const filteredCourses = availableCourses.filter(course => {
    const matchesSearch = 
      course.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDepartment = selectedDepartment === "all" || course.department === selectedDepartment;
    
    // Don't show courses that are already planned
    const isAlreadyPlanned = semesterPlans.some(semester => 
      semester.courses.some(planned => planned.course.id === course.id)
    );
    
    return matchesSearch && matchesDepartment && !isAlreadyPlanned;
  });

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    
    // Haptic feedback for mobile devices
    if ('vibrate' in navigator) {
      navigator.vibrate(100);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    
    // Haptic feedback for mobile devices
    if ('vibrate' in navigator) {
      navigator.vibrate(over ? 200 : 100); // Different feedback for success vs cancel
    }
    
    if (!over) return;
    
    const activeId = active.id as string;
    const overId = over.id as string;
    
    // Check if dropping on a semester
    const targetSemester = semesterPlans.find(semester => semester.id === overId);
    if (!targetSemester) return;
    
    // Find the course being dragged
    let draggedCourse: Course | null = null;
    let sourceSemesterId: string | null = null;
    
    // Check if dragging from available courses
    draggedCourse = availableCourses.find(course => course.id === activeId) || null;
    
    // Check if dragging from another semester
    if (!draggedCourse) {
      for (const semester of semesterPlans) {
        const plannedCourse = semester.courses.find(pc => pc.course.id === activeId);
        if (plannedCourse) {
          draggedCourse = plannedCourse.course;
          sourceSemesterId = semester.id;
          break;
        }
      }
    }
    
    if (!draggedCourse) return;
    
    // Calculate current credits in target semester
    const currentCredits = targetSemester.courses.reduce((sum, pc) => sum + pc.course.creditHours, 0);
    
    // Check if adding this course would exceed credit limit
    if (currentCredits + draggedCourse.creditHours > targetSemester.maxCredits) {
      // You could show a toast here instead
      console.log(`Cannot add course: would exceed ${targetSemester.maxCredits} credit limit`);
      return;
    }
    
    setSemesterPlans(prev => {
      const newPlans = [...prev];
      
      // Remove from source semester if moving between semesters
      if (sourceSemesterId) {
        const sourceIndex = newPlans.findIndex(s => s.id === sourceSemesterId);
        if (sourceIndex !== -1) {
          newPlans[sourceIndex] = {
            ...newPlans[sourceIndex],
            courses: newPlans[sourceIndex].courses.filter(pc => pc.course.id !== activeId)
          };
        }
      }
      
      // Add to target semester
      const targetIndex = newPlans.findIndex(s => s.id === overId);
      if (targetIndex !== -1) {
        const plannedCourse: PlannedCourse = {
          course: draggedCourse!,
          semester: targetSemester.title,
          year: targetSemester.year
        };
        
        newPlans[targetIndex] = {
          ...newPlans[targetIndex],
          courses: [...newPlans[targetIndex].courses, plannedCourse]
        };
      }
      
      return newPlans;
    });
  };

  const removeCourseFromPlan = (courseId: string, semesterId: string) => {
    setSemesterPlans(prev => {
      const newPlans = [...prev];
      const semesterIndex = newPlans.findIndex(s => s.id === semesterId);
      
      if (semesterIndex !== -1) {
        newPlans[semesterIndex] = {
          ...newPlans[semesterIndex],
          courses: newPlans[semesterIndex].courses.filter(pc => pc.course.id !== courseId)
        };
      }
      
      return newPlans;
    });
  };

  const totalPlannedCredits = semesterPlans.reduce(
    (total, semester) => total + semester.courses.reduce((sum, pc) => sum + pc.course.creditHours, 0),
    0
  );

  return (
    <div className="p-6 space-y-6 slide-up">
      {/* Header */}
      <div className="flex items-center justify-between slide-up">
        <div>
          <h1 className="text-3xl font-bold gradient-text" data-testid="heading-course-planning">
            Intelligent Course Planning
          </h1>
          <p className="text-muted-foreground font-medium">
            AI-powered graduation timeline optimization with multiple scenarios
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="pulse-glow font-semibold" data-testid="badge-total-credits">
            {totalPlannedCredits} Credits Planned
          </Badge>
          <Button 
            variant="default" 
            size="lg"
            data-testid="button-optimize-plan"
            onClick={handleOptimizePlan}
            disabled={optimizePlanMutation.isPending}
            className="hover-elevate"
          >
            <Zap className="h-4 w-4 mr-2" />
            {optimizePlanMutation.isPending ? "Optimizing..." : "Generate Smart Plan"}
          </Button>
          <Button 
            variant="outline" 
            data-testid="button-save-plan"
            onClick={() => {
              triggerPlanCreated({
                totalCredits: totalPlannedCredits,
                semestersPlanned: semesterPlans.filter(s => s.courses.length > 0).length
              });
            }}
            disabled={isPending || totalPlannedCredits === 0}
          >
            <Calendar className="h-4 w-4 mr-2" />
            {isPending ? "Saving..." : "Save Plan"}
          </Button>
        </div>
      </div>

      {/* Planning Mode Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="comprehensive" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="schedule" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Schedule Optimizer
          </TabsTrigger>
          <TabsTrigger value="gpa" className="flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            GPA Calculator
          </TabsTrigger>
          <TabsTrigger value="workload" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Workload Predictor
          </TabsTrigger>
          <TabsTrigger value="manual" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Manual Planning
          </TabsTrigger>
        </TabsList>

        {/* Comprehensive Planning Overview Tab */}
        <TabsContent value="comprehensive" className="space-y-6">
          {/* Course Selection Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Course Selection for Planning
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Academic Term</Label>
                    <Select value={currentAcademicTerm} onValueChange={setCurrentAcademicTerm}>
                      <SelectTrigger data-testid="select-academic-term">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Fall 2024">Fall 2024</SelectItem>
                        <SelectItem value="Spring 2025">Spring 2025</SelectItem>
                        <SelectItem value="Summer 2025">Summer 2025</SelectItem>
                        <SelectItem value="Fall 2025">Fall 2025</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Selected Courses</Label>
                    <div className="text-sm text-muted-foreground">
                      {selectedCoursesForPlanning.length} course{selectedCoursesForPlanning.length !== 1 ? 's' : ''} selected
                    </div>
                  </div>
                </div>

                {/* Course Selection Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {availableCourses.slice(0, 6).map((course) => (
                    <Card
                      key={course.id}
                      className={`cursor-pointer hover-elevate transition-all duration-200 ${
                        selectedCoursesForPlanning.includes(course.id) ? 'ring-2 ring-primary bg-primary/5' : ''
                      }`}
                      onClick={() => {
                        setSelectedCoursesForPlanning(prev =>
                          prev.includes(course.id)
                            ? prev.filter(id => id !== course.id)
                            : [...prev, course.id]
                        );
                      }}
                      data-testid={`course-select-${course.id}`}
                    >
                      <CardContent className="p-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Badge variant="outline">{course.courseCode}</Badge>
                            <Badge>{course.creditHours} credits</Badge>
                          </div>
                          <div className="font-medium text-sm">{course.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {course.department}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {selectedCoursesForPlanning.length > 0 && (
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Selected courses will be used across all planning tools. Switch to the specific planning tabs to analyze schedules, GPA impact, and workload.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Planning Insights */}
          {selectedCoursesForPlanning.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Calendar className="w-4 h-4 text-primary" />
                    Schedule Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total Credits:</span>
                      <span className="font-medium">
                        {selectedCoursesForPlanning.reduce((sum, courseId) => {
                          const course = availableCourses.find(c => c.id === courseId);
                          return sum + (course?.creditHours || 0);
                        }, 0)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Courses:</span>
                      <span className="font-medium">{selectedCoursesForPlanning.length}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-3"
                      onClick={() => setActiveTab("schedule")}
                      data-testid="button-analyze-schedule"
                    >
                      Analyze Schedule
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Calculator className="w-4 h-4 text-primary" />
                    GPA Impact
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      Analyze how these courses will affect your GPA with different grade scenarios.
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setActiveTab("gpa")}
                      data-testid="button-analyze-gpa"
                    >
                      Calculate GPA Impact
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Brain className="w-4 h-4 text-primary" />
                    Workload Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      Predict study time and workload intensity for optimal academic balance.
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setActiveTab("workload")}
                      data-testid="button-analyze-workload"
                    >
                      Predict Workload
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* AI Guidance Integration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-primary" />
                AI Academic Planning Assistant
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AiGuidance
                studentId={mockStudentId}
                variant="full"
                initialQuestion="Help me create an optimal academic plan that balances my course load, maintains a strong GPA, and fits my schedule preferences."
                context={{
                  major: "Business Administration",
                  degreeLevel: "BA",
                  currentCourses: selectedCoursesForPlanning,
                  academicTerm: currentAcademicTerm
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Schedule Optimizer Tab */}
        <TabsContent value="schedule" className="space-y-0">
          <ScheduleOptimizer
            studentId={mockStudentId}
            academicTerm={currentAcademicTerm}
            courseIds={selectedCoursesForPlanning}
            onScheduleSelected={(schedule) => {
              toast({
                title: "Schedule Selected",
                description: `Applied ${schedule.name} with ${schedule.totalCredits} credits.`,
              });
            }}
          />
        </TabsContent>

        {/* GPA Calculator Tab */}
        <TabsContent value="gpa" className="space-y-0">
          <GpaCalculator studentId={mockStudentId} />
        </TabsContent>

        {/* Workload Predictor Tab */}
        <TabsContent value="workload" className="space-y-0">
          <WorkloadPredictor
            studentId={mockStudentId}
            courseIds={selectedCoursesForPlanning}
            academicTerm={currentAcademicTerm}
          />
        </TabsContent>

        {/* Optimization Settings Panel */}
        <TabsContent value="manual" className="space-y-6">
        <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Optimization Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="scenario">Graduation Target</Label>
                  <Select value={selectedScenario} onValueChange={(value: PlanningScenario) => setSelectedScenario(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="early">Early Graduation</SelectItem>
                      <SelectItem value="on_time">On-Time Graduation</SelectItem>
                      <SelectItem value="part_time">Part-Time Track</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxCredits">Max Credits/Term</Label>
                  <Input
          <Card className="mt-4 mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Optimization Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="scenario">Graduation Target</Label>
                  <Select value={selectedScenario} onValueChange={(value: PlanningScenario) => setSelectedScenario(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="early">Early Graduation</SelectItem>
                      <SelectItem value="on_time">On-Time Graduation</SelectItem>
                      <SelectItem value="part_time">Part-Time Track</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxCredits">Max Credits/Term</Label>
                  <Input
                    type="number"
                    min="12"
                    max="21"
                    value={planningPreferences.maxCreditsPerTerm}
                    onChange={(e) => setPlanningPreferences(prev => ({
                      ...prev,
                      maxCreditsPerTerm: parseInt(e.target.value) || 18
                    }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minCredits">Min Credits/Term</Label>
                  <Input
                    type="number"
                    min="6"
                    max="18"
                    value={planningPreferences.minCreditsPerTerm}
                    onChange={(e) => setPlanningPreferences(prev => ({
                      ...prev,
                      minCreditsPerTerm: parseInt(e.target.value) || 12
                    }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="summer">Include Summer</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="summer"
                      checked={planningPreferences.includeSummerTerms}
                      onCheckedChange={(checked) => setPlanningPreferences(prev => ({
                        ...prev,
                        includeSummerTerms: checked
                      }))}
                    />
                    <Label htmlFor="summer" className="text-sm">
                      Summer Terms
                    </Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <TabsContent value="optimized" className="space-y-6">
          {optimizedPlan && (
            <div className="space-y-6">
              {/* Scenario Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(optimizedPlan.scenarios).map(([scenarioKey, scenario]) => (
                  <Card key={scenarioKey} className={`card-hover ${
                    scenarioKey === optimizedPlan.recommendations.bestScenario ? 'ring-2 ring-primary' : ''
                  }`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {scenarioKey === 'early' && <TrendingUp className="h-5 w-5 text-green-500" />}
                          {scenarioKey === 'on_time' && <Target className="h-5 w-5 text-blue-500" />}
                          {scenarioKey === 'part_time' && <Clock className="h-5 w-5 text-orange-500" />}
                          {scenarioKey.replace('_', ' ').split(' ').map(word => 
                            word.charAt(0).toUpperCase() + word.slice(1)
                          ).join(' ')}
                        </CardTitle>
                        {scenarioKey === optimizedPlan.recommendations.bestScenario && (
                          <Badge variant="default" className="text-xs">
                            Recommended
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Graduation:</span>
                        <span className="font-medium">{scenario.predictedGraduation}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Terms:</span>
                        <span className="font-medium">{scenario.totalTerms}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Feasibility:</span>
                        <div className="flex items-center gap-2">
                          <Progress value={scenario.feasibilityScore} className="w-16 h-2" />
                          <span className="font-medium text-xs">{scenario.feasibilityScore}%</span>
                        </div>
                      </div>
                      {scenario.warnings.length > 0 && (
                        <Alert className="mt-2">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            {scenario.warnings.length} warning(s)
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Recommended Plan Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    Recommended Path: {optimizedPlan.recommendations.bestScenario.replace('_', ' ').split(' ').map(word => 
                      word.charAt(0).toUpperCase() + word.slice(1)
                    ).join(' ')} Graduation
                  </CardTitle>
                  <p className="text-muted-foreground">{optimizedPlan.recommendations.reasoning}</p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                    {optimizedPlan.scenarios[optimizedPlan.recommendations.bestScenario].terms
                      .slice(0, 8) // Show first 8 terms
                      .map((term) => (
                      <Card key={term.id} className="border">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">{term.name}</CardTitle>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{term.totalCredits} credits</span>
                            {term.warnings.length > 0 && (
                              <AlertTriangle className="h-3 w-3 text-orange-500" />
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="space-y-1">
                            {term.courses.map((course) => (
                              <div key={course.courseId} className="flex items-center justify-between text-xs">
                                <span className={`${!course.availableInTerm ? 'text-orange-500' : ''}`}>
                                  {course.courseCode}
                                </span>
                                <span className="text-muted-foreground">{course.creditValue}cr</span>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* AI Planning Assistant Tab */}
        <TabsContent value="ai-assistant" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {/* AI Planning Assistant */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Smart Course Sequencing
                  <Badge variant="secondary" className="ml-auto gap-1">
                    <Bot className="w-3 h-3" />
                    AI-Powered
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Get AI-powered recommendations for optimal course sequencing, prerequisite planning, and graduation timeline.
                  </p>
                  
                  <AiGuidance
                    studentId={mockStudentId}
                    variant="embedded"
                    initialQuestion="Help me create an optimal course sequence to graduate on time while managing my workload effectively."
                    context={{
                      major: "Business Administration",
                      degreeLevel: "BA",
                      currentCourses: []
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Planning Strategies */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-primary" />
                AI Academic Planning Strategies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  "What's the optimal course load for my academic goals?",
                  "How should I sequence courses with prerequisites?",
                  "Which courses pair well together each semester?",
                  "How can I balance challenging and easier courses?",
                  "What's the best summer term strategy?",
                  "How do I plan for study abroad or internships?"
                ].map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="h-auto p-3 text-left justify-start text-wrap hover-elevate"
                    onClick={() => {
                      // This would populate the AI guidance with the question
                      const aiGuidanceInput = document.querySelector('[data-testid="input-ai-chat"]') as HTMLInputElement;
                      if (aiGuidanceInput) {
                        aiGuidanceInput.value = question;
                        aiGuidanceInput.focus();
                      }
                    }}
                    data-testid={`button-planning-question-${index}`}
                  >
                    <Target className="w-4 h-4 mr-2 shrink-0 text-primary" />
                    {question}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Prerequisite Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Prerequisite Path Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    AI analyzes prerequisite chains to optimize your course progression and identify potential bottlenecks.
                  </p>
                  
                  <AiGuidance
                    studentId={mockStudentId}
                    variant="compact"
                    initialQuestion="Analyze my prerequisite requirements and suggest the most efficient path through my degree program."
                    context={{
                      major: "Business Administration",
                      degreeLevel: "BA",
                      currentCourses: []
                    }}
                  />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  Graduation Timeline Optimization
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Get personalized strategies to meet your graduation goals while maintaining academic balance.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-auto p-3 text-left justify-start hover-elevate"
                      onClick={() => window.location.href = '/what-if?tab=guidance'}
                      data-testid="button-what-if-analysis"
                    >
                      <Bot className="w-4 h-4 mr-2 text-primary" />
                      <div>
                        <div className="font-medium text-xs">What-If Analysis</div>
                        <div className="text-xs text-muted-foreground">Explore scenarios</div>
                      </div>
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-auto p-3 text-left justify-start hover-elevate"
                      onClick={() => window.location.href = '/ai-guidance?tab=career'}
                      data-testid="button-career-planning"
                    >
                      <TrendingUp className="w-4 h-4 mr-2 text-primary" />
                      <div>
                        <div className="font-medium text-xs">Career Alignment</div>
                        <div className="text-xs text-muted-foreground">Course-career fit</div>
                      </div>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="manual" className="space-y-0">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Available Courses Panel */}
          <div className="lg:col-span-1">
            <Card className="card-hover glass-effect h-[calc(100vh-200px)]" data-testid="card-available-courses">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 font-bold gradient-text">
                  <BookOpen className="h-5 w-5" />
                  Available Courses
                </CardTitle>
                
                {/* Search and Filter */}
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search courses..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 hover-elevate"
                      data-testid="input-search-courses"
                    />
                  </div>
                  
                  <select
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    className="w-full p-2 border rounded-md bg-background hover-elevate"
                    data-testid="select-department-filter"
                  >
                    <option value="all">All Departments</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
              </CardHeader>
              
              <CardContent className="p-0">
                <ScrollArea className="h-[calc(100vh-360px)]">
                  <div className="p-4 space-y-3">
                    <SortableContext items={filteredCourses.map(c => c.id)} strategy={verticalListSortingStrategy}>
                      {filteredCourses.map((course, index) => (
                        <div key={course.id} style={{animationDelay: `${index * 50}ms`}}>
                          <CourseCard course={course} isDraggable />
                        </div>
                      ))}
                    </SortableContext>
                    
                    {filteredCourses.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground" data-testid="text-no-available-courses">
                        <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No courses available</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Semester Planning Grid */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {semesterPlans.map((semester, index) => (
                <div key={semester.id} style={{animationDelay: `${index * 100}ms`}}>
                  <SemesterColumn 
                    semester={semester}
                    onRemoveCourse={removeCourseFromPlan}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeId ? (
            <div className="transform rotate-2 opacity-90">
              <CourseCard 
                course={availableCourses.find(c => c.id === activeId) || 
                       semesterPlans.flatMap(s => s.courses).find(pc => pc.course.id === activeId)?.course!} 
                isDraggable={false}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
        </TabsContent>
      </Tabs>

      {/* Achievement Toast for celebrations */}
      <AchievementToast
        achievements={newAchievements}
        onCelebrate={handleCelebration}
      />

      {/* Celebration effects */}
      <Celebration
        isActive={celebrationActive}
        onComplete={handleCelebrationComplete}
        intensity="medium"
      />
    </div>
  );
}