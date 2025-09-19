import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import BadgeGrid from "@/components/BadgeGrid";
import XpProgressBar from "@/components/XpProgressBar";
import AchievementToast from "@/components/AchievementToast";
import Celebration from "@/components/Celebration";
import { useGamification } from "@/hooks/use-gamification";
import { useQuery } from "@tanstack/react-query";
import { apiRequest, getAuthContext } from "@/lib/queryClient";
import { 
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  TrendingUp,
  GraduationCap,
  Target,
  Award,
  Zap,
  RefreshCw,
  AlertTriangle
} from "lucide-react";
import type { Course, StudentEnrollment, Achievement, PlanResult, StudentProgress } from "@shared/schema";

// Mock data for timeline visualization
const mockTimelineData = {
  student: {
    startYear: 2024,
    expectedGraduation: "Spring 2028",
    currentSemester: "Fall 2024",
    totalCreditsRequired: 120,
    totalCreditsEarned: 12,
    currentGPA: 3.67
  },
  semesters: [
    {
      id: "fall-2024",
      title: "Fall 2024",
      year: 2024,
      season: "Fall",
      status: "current",
      courses: [
        { courseCode: "BUS101", title: "Introduction to Business", credits: 3, grade: null, status: "in_progress" },
        { courseCode: "ENG101", title: "College Writing", credits: 3, grade: null, status: "in_progress" },
        { courseCode: "MATH201", title: "Business Statistics", credits: 3, grade: null, status: "in_progress" },
        { courseCode: "ECON201", title: "Microeconomics", credits: 3, grade: null, status: "in_progress" }
      ]
    },
    {
      id: "spring-2025",
      title: "Spring 2025",
      year: 2025,
      season: "Spring",
      status: "planned",
      courses: [
        { courseCode: "ACCT201", title: "Financial Accounting", credits: 3, grade: null, status: "planned" },
        { courseCode: "MKT301", title: "Marketing Principles", credits: 3, grade: null, status: "planned" },
        { courseCode: "ECON202", title: "Macroeconomics", credits: 3, grade: null, status: "planned" },
        { courseCode: "SOC101", title: "Introduction to Sociology", credits: 3, grade: null, status: "planned" }
      ]
    },
    {
      id: "fall-2025",
      title: "Fall 2025", 
      year: 2025,
      season: "Fall",
      status: "planned",
      courses: [
        { courseCode: "FIN301", title: "Corporate Finance", credits: 3, grade: null, status: "planned" },
        { courseCode: "MGT301", title: "Principles of Management", credits: 3, grade: null, status: "planned" },
        { courseCode: "HIST201", title: "World History", credits: 3, grade: null, status: "planned" },
        { courseCode: "BUS210", title: "Business Ethics", credits: 3, grade: null, status: "planned" }
      ]
    },
    {
      id: "spring-2026",
      title: "Spring 2026",
      year: 2026, 
      season: "Spring",
      status: "planned",
      courses: [
        { courseCode: "MGT401", title: "Strategic Management", credits: 3, grade: null, status: "planned" },
        { courseCode: "BUS401", title: "Business Capstone", credits: 3, grade: null, status: "planned" },
        { courseCode: "PHIL201", title: "Business Ethics", credits: 3, grade: null, status: "planned" },
        { courseCode: "COMM301", title: "Business Communication", credits: 3, grade: null, status: "planned" }
      ]
    }
  ],
  milestones: [
    {
      id: "orientation",
      title: "Orientation Complete",
      date: "August 2024",
      status: "completed",
      description: "Successfully completed new student orientation"
    },
    {
      id: "first-semester",
      title: "First Semester",
      date: "December 2024",
      status: "current",
      description: "Complete first semester with 12 credits"
    },
    {
      id: "sophomore-standing",
      title: "Sophomore Standing",
      date: "May 2025",
      status: "upcoming",
      description: "Achieve 30 credit hours for sophomore status"
    },
    {
      id: "major-declaration",
      title: "Major Declaration",
      date: "Fall 2025",
      status: "upcoming",
      description: "Officially declare Business Administration major"
    },
    {
      id: "junior-standing",
      title: "Junior Standing", 
      date: "May 2026",
      status: "upcoming",
      description: "Achieve 60 credit hours for junior status"
    },
    {
      id: "internship",
      title: "Internship Complete",
      date: "Summer 2027",
      status: "future",
      description: "Complete professional internship requirement"
    },
    {
      id: "senior-standing",
      title: "Senior Standing",
      date: "Fall 2027", 
      status: "future",
      description: "Achieve 90 credit hours for senior status"
    },
    {
      id: "graduation",
      title: "Graduation",
      date: "May 2028",
      status: "future", 
      description: "Bachelor of Arts in Business Administration"
    }
  ]
};

interface TimelineCourse {
  courseCode: string;
  title: string;
  credits: number;
  grade: string | null;
  status: "completed" | "in_progress" | "planned" | "at_risk";
}

interface TimelineSemester {
  id: string;
  title: string;
  year: number;
  season: string;
  status: "completed" | "current" | "planned" | "future";
  courses: TimelineCourse[];
}

interface Milestone {
  id: string;
  title: string;
  date: string;
  status: "completed" | "current" | "upcoming" | "future";
  description: string;
}

export default function Timeline() {
  const [selectedView, setSelectedView] = useState<"timeline" | "milestones">("timeline");
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);
  
  // SECURITY: Use authenticated user ID instead of hardcoded value (memoized to prevent infinite loops)
  const authContext = useMemo(() => getAuthContext(), []);
  const studentId = useMemo(() => authContext?.studentId || "", [authContext]);
  
  // Use centralized gamification hook
  const { triggerCourseCompleted, triggerCreditsmilestone, triggerPerfectTerm } = useGamification({
    studentId,
    onAchievementUnlocked: (achievements) => {
      setNewAchievements(achievements);
      setCelebrationActive(true);
    },
    onCelebration: () => {
      setCelebrationActive(true);
    }
  });

  // Fetch student progress
  const { data: studentProgress, isLoading: progressLoading, error: progressError } = useQuery({
    queryKey: [`/api/students/${studentId}/progress`],
    enabled: !!studentId
  });

  // Fetch optimized graduation plans  
  const { data: optimizedPlan, isLoading: planLoading, refetch: refetchPlan } = useQuery({
    queryKey: ['/api/planning/optimize', studentId],
    queryFn: async () => {
      const response = await apiRequest('POST', '/api/planning/optimize', {
        studentId,
        scenario: "on_time",
        preferences: {
          maxCreditsPerTerm: 18,
          minCreditsPerTerm: 12,
          includeSummerTerms: false,
          targetGraduation: "Spring 2028"
        },
        constraints: {
          respectPrerequisites: true,
          respectCourseOfferings: true,
          balanceWorkload: true
        }
      });
      return response.json() as Promise<PlanResult>;
    },
    enabled: !!studentId && !!studentProgress,
    retry: 1
  });
  
  const handleCelebrationComplete = () => {
    setCelebrationActive(false);
    setNewAchievements([]);
  };
  
  const handleCourseCompleted = (courseId: string, grade: string) => {
    triggerCourseCompleted(courseId, grade);
  };
  
  const handleCreditMilestone = (credits: number) => {
    triggerCreditsmilestone(credits);
  };
  
  const handlePerfectTerm = (semester: string, gpa: number) => {
    triggerPerfectTerm(semester, gpa);
  };
  
  // Use real data if available, fallback to mock data
  
  const student = studentProgress?.progress ? {
    startYear: 2024,
    currentSemester: "Fall 2024",
    totalCreditsRequired: studentProgress.progress.totalCreditsRequired || 120,
    totalCreditsEarned: studentProgress.progress.totalCreditsEarned || 0,
    currentGPA: studentProgress.progress.gpa || 0,
    expectedGraduation: studentProgress.progress.estimatedGraduation || "Spring 2026"
  } : mockTimelineData.student;

  const { semesters, milestones } = mockTimelineData;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "current":
      case "in_progress":
        return <Clock className="h-4 w-4 text-blue-500 pulse-glow" />;
      case "upcoming":
      case "planned":
        return <Target className="h-4 w-4 text-purple-500" />;
      case "at_risk":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Calendar className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      "completed": "border-green-500 bg-green-500/10",
      "current": "border-blue-500 bg-blue-500/10 ring-2 ring-blue-500/20",
      "in_progress": "border-blue-500 bg-blue-500/10",
      "upcoming": "border-purple-500 bg-purple-500/10", 
      "planned": "border-purple-500 bg-purple-500/10",
      "future": "border-muted bg-muted/20",
      "at_risk": "border-red-500 bg-red-500/10"
    };
    return colors[status] || "border-muted bg-muted/20";
  };

  const getSeasonGradient = (season: string) => {
    const gradients: Record<string, string> = {
      "Fall": "from-orange-500 to-red-500",
      "Spring": "from-green-500 to-blue-500",
      "Summer": "from-yellow-500 to-orange-500",
      "Winter": "from-blue-500 to-purple-500"
    };
    return gradients[season] || "from-gray-500 to-gray-600";
  };

  // Use real API data when available, fallback to calculated values for display purposes
  const totalEarnedCredits = student.totalCreditsEarned || 0;
  const overallProgress = Math.round((totalEarnedCredits / student.totalCreditsRequired) * 100);
  
  // Calculate semester credits for display consistency
  const completedCredits = semesters
    .filter(s => s.status === "completed")
    .reduce((total, semester) => total + semester.courses.reduce((sum, course) => sum + course.credits, 0), 0);

  const currentSemesterCredits = semesters
    .filter(s => s.status === "current") 
    .reduce((total, semester) => total + semester.courses.reduce((sum, course) => sum + course.credits, 0), 0);

  const completedMilestones = milestones.filter(m => m.status === "completed").length;
  const totalMilestones = milestones.length;

  return (
    <div className="p-6 space-y-6 slide-up">
      {/* Header */}
      <div className="flex items-center justify-between slide-up">
        <div>
          <h1 className="text-3xl font-bold gradient-text bounce-gentle" data-testid="heading-timeline">
            Academic Timeline
          </h1>
          <p className="text-muted-foreground font-medium">
            Visual roadmap to graduation • {student.expectedGraduation}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="pulse-glow font-semibold" data-testid="badge-overall-progress">
            {overallProgress}% Complete
          </Badge>
          <div className="flex rounded-lg border overflow-hidden">
            <Button
              variant={selectedView === "timeline" ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedView("timeline")}
              data-testid="button-timeline-view"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Timeline
            </Button>
            <Button
              variant={selectedView === "milestones" ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedView("milestones")}
              data-testid="button-milestones-view"
            >
              <Award className="h-4 w-4 mr-2" />
              Milestones
            </Button>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="card-hover gradient-bg border-0" data-testid="card-overall-progress">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-white">Overall Progress</h3>
              <GraduationCap className="h-5 w-5 text-white/80" />
            </div>
            <div className="text-3xl font-bold text-white bounce-gentle" data-testid="text-overall-percentage">
              {overallProgress}%
            </div>
            <Progress value={overallProgress} className="mt-3 progress-glow" />
            <p className="text-xs text-white/80 mt-2 font-medium">
              {totalEarnedCredits} of {student.totalCreditsRequired} credits
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover hover-elevate" data-testid="card-current-gpa">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-foreground">Current GPA</h3>
              <TrendingUp className="h-5 w-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-foreground" data-testid="text-current-gpa">
              {student.currentGPA}
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-medium">
              Dean's List Eligible
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover hover-elevate" data-testid="card-milestones-progress">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-foreground">Milestones</h3>
              <Award className="h-5 w-5 text-purple-500" />
            </div>
            <div className="text-3xl font-bold text-foreground" data-testid="text-milestones-completed">
              {completedMilestones}/{totalMilestones}
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-medium">
              Achievements Unlocked
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover hover-elevate" data-testid="card-time-remaining">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-foreground">Time Remaining</h3>
              <Zap className="h-5 w-5 text-yellow-500" />
            </div>
            <div className="text-3xl font-bold text-foreground" data-testid="text-semesters-remaining">
              3.5
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-medium">
              Years to Graduation
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Graduation Predictions Section */}
      {(optimizedPlan || planLoading) && (
        <Card className="card-hover" data-testid="card-graduation-predictions">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                Graduation Predictions
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetchPlan()}
                disabled={planLoading}
                data-testid="button-refresh-predictions"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${planLoading ? 'animate-spin' : ''}`} />
                {planLoading ? 'Updating...' : 'Refresh'}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {planLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : optimizedPlan ? (
              <>
                {/* Scenario Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(optimizedPlan.scenarios).map(([scenarioKey, scenario]) => (
                    <Card key={scenarioKey} className={`border ${
                      scenarioKey === optimizedPlan.recommendations.bestScenario 
                        ? 'ring-2 ring-primary border-primary' 
                        : ''
                    }`} data-testid={`card-scenario-${scenarioKey}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          {scenarioKey === 'early' && <TrendingUp className="h-4 w-4 text-green-500" />}
                          {scenarioKey === 'on_time' && <Target className="h-4 w-4 text-blue-500" />}
                          {scenarioKey === 'part_time' && <Clock className="h-4 w-4 text-orange-500" />}
                          <span className="font-medium text-sm">
                            {scenarioKey.replace('_', ' ').split(' ').map(word => 
                              word.charAt(0).toUpperCase() + word.slice(1)
                            ).join(' ')}
                          </span>
                          {scenarioKey === optimizedPlan.recommendations.bestScenario && (
                            <Badge variant="default" className="text-xs">Best</Badge>
                          )}
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Graduation:</span>
                            <span className="font-medium" data-testid={`text-graduation-${scenarioKey}`}>
                              {scenario.predictedGraduation}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Terms:</span>
                            <span className="font-medium">{scenario.totalTerms}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Feasibility:</span>
                            <div className="flex items-center gap-1">
                              <Progress value={scenario.feasibilityScore} className="w-12 h-1.5" />
                              <span className="font-medium">{scenario.feasibilityScore}%</span>
                            </div>
                          </div>
                          {scenario.warnings.length > 0 && (
                            <div className="flex items-center gap-1 text-orange-500 mt-2">
                              <AlertTriangle className="h-3 w-3" />
                              <span>{scenario.warnings.length} warning(s)</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Bottlenecks Alert */}
                {optimizedPlan.scenarios[optimizedPlan.recommendations.bestScenario].bottlenecks.length > 0 && (
                  <Alert data-testid="alert-bottlenecks">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Potential Bottlenecks:</strong>
                      <ul className="mt-1 text-sm">
                        {optimizedPlan.scenarios[optimizedPlan.recommendations.bestScenario].bottlenecks.map((bottleneck, index) => (
                          <li key={index} className="ml-4">
                            <strong>{bottleneck.term}:</strong> {bottleneck.issues.join(', ')}
                          </li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                {/* Current Progress Summary */}
                <div className="mt-4 p-4 bg-muted/50 rounded-lg" data-testid="section-current-progress">
                  <h4 className="font-medium mb-2">Current Progress Summary</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Credits Earned:</span>
                      <div className="font-medium" data-testid="text-credits-earned">
                        {optimizedPlan.currentProgress.creditsEarned}
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">In Progress:</span>
                      <div className="font-medium" data-testid="text-credits-in-progress">
                        {optimizedPlan.currentProgress.creditsInProgress}
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Remaining:</span>
                      <div className="font-medium" data-testid="text-credits-remaining">
                        {optimizedPlan.currentProgress.creditsRemaining}
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Requirements:</span>
                      <div className="font-medium" data-testid="text-requirements-remaining">
                        {optimizedPlan.currentProgress.requirementsRemaining.length} remaining
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <GraduationCap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No graduation predictions available</p>
                <p className="text-sm mt-1">Generate an optimized plan to see predictions</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Error Display */}
      {progressError && (
        <Alert variant="destructive" data-testid="alert-progress-error">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Failed to load student progress. Please try refreshing the page.
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content */}
      {selectedView === "timeline" ? (
        <Card className="card-hover glass-effect" data-testid="card-timeline-view">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-bold gradient-text">
              <Calendar className="h-5 w-5" />
              Semester Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              <div className="space-y-6">
                {semesters.map((semester, semesterIndex) => (
                  <div 
                    key={semester.id} 
                    className="relative"
                    style={{animationDelay: `${semesterIndex * 150}ms`}}
                  >
                    {/* Timeline Line */}
                    {semesterIndex < semesters.length - 1 && (
                      <div className="absolute left-6 top-16 w-0.5 h-20 bg-gradient-to-b from-muted-foreground/30 to-transparent"></div>
                    )}
                    
                    <div className={`flex gap-6 p-4 rounded-lg border-2 transition-all duration-200 slide-up ${getStatusColor(semester.status)}`}>
                      {/* Timeline Dot */}
                      <div className="flex-shrink-0 relative">
                        <div className={`w-12 h-12 rounded-full border-4 border-background flex items-center justify-center ${getStatusColor(semester.status)}`}>
                          {getStatusIcon(semester.status)}
                        </div>
                      </div>
                      
                      {/* Semester Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className={`text-xl font-bold bg-gradient-to-r ${getSeasonGradient(semester.season)} bg-clip-text text-transparent`}>
                            {semester.title}
                          </h3>
                          <div className="flex items-center gap-2">
                            <Badge 
                              variant={semester.status === "current" ? "default" : "outline"}
                              className={semester.status === "current" ? "pulse-glow" : ""}
                              data-testid={`badge-semester-status-${semester.id}`}
                            >
                              {semester.status.charAt(0).toUpperCase() + semester.status.slice(1)}
                            </Badge>
                            <Badge variant="secondary" className="font-medium" data-testid={`badge-semester-credits-${semester.id}`}>
                              {semester.courses.reduce((sum, course) => sum + course.credits, 0)} Credits
                            </Badge>
                          </div>
                        </div>
                        
                        {/* Course Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                          {semester.courses.map((course, courseIndex) => (
                            <div 
                              key={course.courseCode}
                              className="bg-background/60 backdrop-blur-sm rounded-lg p-3 border hover-elevate"
                              style={{animationDelay: `${(semesterIndex * 4 + courseIndex) * 50}ms`}}
                              data-testid={`course-${course.courseCode}-${semester.id}`}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-bold text-sm gradient-text">{course.courseCode}</h4>
                                  <p className="text-xs text-muted-foreground font-medium leading-tight">{course.title}</p>
                                </div>
                                {getStatusIcon(course.status)}
                              </div>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-xs font-medium">{course.credits} credits</span>
                                {course.grade && (
                                  <Badge variant="outline" className="text-xs">
                                    {course.grade}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      ) : (
        <Card className="card-hover glass-effect" data-testid="card-milestones-view">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-bold gradient-text">
              <Award className="h-5 w-5" />
              Academic Milestones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              <div className="space-y-4">
                {milestones.map((milestone, index) => (
                  <div 
                    key={milestone.id}
                    className="relative"
                    style={{animationDelay: `${index * 100}ms`}}
                  >
                    {/* Timeline Line */}
                    {index < milestones.length - 1 && (
                      <div className="absolute left-6 top-16 w-0.5 h-12 bg-gradient-to-b from-muted-foreground/30 to-transparent"></div>
                    )}
                    
                    <div className={`flex gap-4 p-4 rounded-lg border-2 transition-all duration-200 slide-up hover-elevate ${getStatusColor(milestone.status)}`}>
                      {/* Milestone Icon */}
                      <div className="flex-shrink-0">
                        <div className={`w-12 h-12 rounded-full border-4 border-background flex items-center justify-center ${getStatusColor(milestone.status)}`}>
                          {getStatusIcon(milestone.status)}
                        </div>
                      </div>
                      
                      {/* Milestone Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-bold gradient-text" data-testid={`milestone-title-${milestone.id}`}>
                              {milestone.title}
                            </h3>
                            <p className="text-sm text-muted-foreground font-medium">{milestone.description}</p>
                          </div>
                          <div className="text-right">
                            <Badge 
                              variant={milestone.status === "completed" ? "default" : "outline"}
                              className={milestone.status === "current" ? "pulse-glow" : ""}
                              data-testid={`badge-milestone-status-${milestone.id}`}
                            >
                              {milestone.status.charAt(0).toUpperCase() + milestone.status.slice(1)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1 font-medium">{milestone.date}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
      
      {/* Achievement Toast for celebrations */}
      <AchievementToast
        achievements={newAchievements}
        onCelebrate={() => setCelebrationActive(true)}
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