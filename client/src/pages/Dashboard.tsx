import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import StudentDashboard from "@/components/StudentDashboard";
import XpProgressBar from "@/components/XpProgressBar";
import BadgeGrid from "@/components/BadgeGrid";
import AchievementToast from "@/components/AchievementToast";
import Celebration from "@/components/Celebration";
import { CareerInsightsCard, AiGuidance } from "@/components/AiGuidance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Bot, TrendingUp, Target, Lightbulb } from "lucide-react";
import type { Student, StudentProgress, StudentGamificationSummary, AchievementWithStatus, Achievement } from "@shared/schema";

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<string>("dashboard");
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);

  // Mock student ID for API calls
  const mockStudentId = "fc376996-defd-419b-8260-1e7bc3db4749";

  // Fetch student data for AI context
  const { data: student } = useQuery({
    queryKey: ["/api/students", mockStudentId],
  });

  // Fetch student progress data
  const { data: studentProgress } = useQuery<StudentProgress>({
    queryKey: ['/api/students', mockStudentId, 'progress'],
  });

  // Fetch gamification data
  const { data: gamificationData, isLoading: isLoadingGamification } = useQuery<StudentGamificationSummary>({
    queryKey: ['/api/gamification', mockStudentId],
  });

  // Fetch achievements for the student
  const { data: achievements, isLoading: isLoadingAchievements } = useQuery<AchievementWithStatus[]>({
    queryKey: ['/api/achievements', mockStudentId],
  });

  // Mock gamification data for development - showing achievements in action!
  const mockGamificationData: StudentGamificationSummary = {
    studentId: mockStudentId,
    xp: 500, // Increased XP from all the new achievements!
    level: 5, // Leveled up from achievement bonuses!
    xpToNextLevel: 125,
    totalXpForNextLevel: 275,
    streakDays: 12,
    totalAchievements: 6, // Now showing 6 total achievements
    recentAchievements: [],
  };

  const mockAchievements: AchievementWithStatus[] = [
    {
      id: "1",
      code: "first_steps",
      title: "First Steps",
      description: "Complete your first course",
      icon: "Star",
      color: "#4CAF50",
      points: 10,
      rarity: "common",
      criteriaType: "course_completion",
      threshold: 1,
      metadata: {},
      isActive: 1,
      unlocked: true,
      progress: 100,
      unlockedAt: new Date(Date.now() - 86400000), // 1 day ago
    },
    {
      id: "2", 
      code: "core_conqueror",
      title: "Core Conqueror",
      description: "Complete all core business requirements",
      icon: "Trophy",
      color: "#FF9800",
      points: 50,
      rarity: "rare",
      criteriaType: "category_completion",
      threshold: 1,
      metadata: { category: "core" },
      isActive: 1,
      unlocked: true,
      progress: 100,
      unlockedAt: new Date(Date.now() - 3600000), // 1 hour ago
    },
    // NEW GPA ACHIEVEMENTS IN ACTION!
    {
      id: "7",
      code: "deans_list", 
      title: "Dean's List",
      description: "Maintain a GPA of 3.5 or higher",
      icon: "Award",
      color: "from-yellow-300 to-yellow-500",
      points: 40,
      rarity: "epic",
      criteriaType: "gpa_milestone",
      threshold: 3.5,
      metadata: {},
      isActive: 1,
      unlocked: true,
      progress: 100,
      unlockedAt: new Date(Date.now() - 7200000), // 2 hours ago
    },
    {
      id: "8",
      code: "academic_excellence",
      title: "Academic Excellence", 
      description: "Consistently maintain high academic standards above 3.6 GPA",
      icon: "BookOpenCheck",
      color: "from-blue-400 to-indigo-500",
      points: 50,
      rarity: "epic",
      criteriaType: "gpa_milestone",
      threshold: 3.6,
      metadata: {},
      isActive: 1,
      unlocked: true,
      progress: 100,
      unlockedAt: new Date(Date.now() - 3600000), // 1 hour ago  
    },
    {
      id: "9",
      code: "magna_cum_laude",
      title: "Magna Cum Laude",
      description: "Achieve academic excellence with a GPA of 3.7 or higher", 
      icon: "Medal",
      color: "from-amber-400 to-yellow-500",
      points: 60,
      rarity: "epic", 
      criteriaType: "gpa_milestone",
      threshold: 3.7,
      metadata: {},
      isActive: 1,
      unlocked: true,
      progress: 100,
      unlockedAt: new Date(Date.now() - 1800000), // 30 minutes ago
    },
    {
      id: "10",
      code: "presidents_list",
      title: "President's List",
      description: "Reach the highest academic honors with a GPA of 3.8 or higher",
      icon: "Crown", 
      color: "from-purple-400 to-pink-500",
      points: 75,
      rarity: "legendary",
      criteriaType: "gpa_milestone", 
      threshold: 3.8,
      metadata: {},
      isActive: 1,
      unlocked: true,
      progress: 100,
      unlockedAt: new Date(Date.now() - 600000), // 10 minutes ago - JUST UNLOCKED!
    },
    {
      id: "3",
      code: "halfway_there",
      title: "Halfway There",
      description: "Earn 60+ credit hours",
      icon: "Target",
      color: "#9C27B0",
      points: 50,
      rarity: "epic",
      criteriaType: "credits_milestone",
      threshold: 60,
      metadata: {},
      isActive: 1,
      unlocked: false,
      progress: 78,
      unlockedAt: undefined,
    },
    {
      id: "4",
      code: "deans_list",
      title: "Dean's List",
      description: "Maintain a GPA of 3.5 or higher",
      icon: "Award",
      color: "#FFC107",
      points: 40,
      rarity: "legendary",
      criteriaType: "gpa_threshold",
      threshold: 3.5,
      metadata: {},
      isActive: 1,
      unlocked: false,
      progress: 98,
      unlockedAt: undefined,
    },
  ];

  const handleCelebration = () => {
    setCelebrationActive(true);
  };

  const handleCelebrationComplete = () => {
    setCelebrationActive(false);
  };

  // todo: remove mock functionality
  const mockStudent: Student = {
    id: "1",
    firstName: "Alex",
    lastName: "Johnson",
    email: "alex.johnson@university.edu",
    studentId: "STU001",
    degreeLevel: "BA",
    major: "Business Administration",
    concentration: null,
    enrollmentYear: 2022,
    expectedGraduation: "Spring 2026",
    academicStatus: "active",
    gpa: "3.45",
    createdAt: new Date()
  };

  const mockProgress: StudentProgress = {
    totalCreditsRequired: 120,
    totalCreditsEarned: 78,
    totalCreditsInProgress: 12,
    gpa: 3.45,
    requirementProgress: {
      "core-Core Business": {
        required: 18,
        completed: 15,
        inProgress: 3,
        courses: ["BUS101", "ACCT201", "FIN301"]
      },
      "general_ed-General Education": {
        required: 39,
        completed: 36,
        inProgress: 3,
        courses: ["ENG101", "MATH201", "ECON201", "ECON202"]
      },
      "major-Major Electives": {
        required: 15,
        completed: 12,
        inProgress: 3,
        courses: ["MKT301", "MGT401"]
      },
      "elective-Free Electives": {
        required: 48,
        completed: 15,
        inProgress: 3,
        courses: []
      }
    },
    estimatedGraduation: "Spring 2026"
  };

  const handleViewRequirements = () => {
    console.log('Navigating to requirements page');
    setCurrentView("requirements");
  };

  const handleViewTranscript = () => {
    console.log('Navigating to transcript page');
    setCurrentView("transcript");
  };

  const handleGenerateAudit = () => {
    console.log('Navigating to audit report page');
    setCurrentView("audit");
  };

  return (
    <div className="p-6 space-y-6">
      {/* Gamification Section */}
      <div className="space-y-4 slide-up">
        {/* XP Progress Bar */}
        <Card className="card-hover glass-effect" data-testid="card-gamification">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-bold gradient-text">
              <Trophy className="h-5 w-5" />
              Academic Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingGamification ? (
              <div className="space-y-2">
                <div className="h-4 bg-muted animate-pulse rounded" />
                <div className="h-6 bg-muted animate-pulse rounded" />
              </div>
            ) : (
              <XpProgressBar 
                gamificationData={gamificationData || mockGamificationData}
                size="lg"
                className="mb-4"
              />
            )}
          </CardContent>
        </Card>

        {/* Recent Achievements */}
        <Card className="card-hover glass-effect" data-testid="card-achievements">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-bold gradient-text">
              <Star className="h-5 w-5" />
              Recent Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingAchievements ? (
              <div className="grid grid-cols-4 gap-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="w-20 h-20 bg-muted animate-pulse rounded-md" />
                ))}
              </div>
            ) : (
              <BadgeGrid 
                achievements={achievements || mockAchievements}
                maxDisplay={8}
                size="md"
                onBadgeClick={(achievement) => {
                  console.log('Badge clicked:', achievement.title);
                }}
              />
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI-Powered Career Insights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Career Insights */}
        {student && (
          <CareerInsightsCard
            major={student.major}
            degreeLevel={student.degreeLevel}
          />
        )}

        {/* AI Quick Help */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-primary" />
              AI Academic Assistant
              <Badge variant="secondary" className="ml-auto gap-1">
                <Lightbulb className="w-3 h-3" />
                Smart
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Get instant AI-powered guidance for your academic journey.
              </p>
              
              <AiGuidance
                studentId={mockStudentId}
                variant="compact"
                context={student ? {
                  major: student.major,
                  degreeLevel: student.degreeLevel,
                  currentCourses: []
                } : undefined}
              />
              
              <div className="pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.href = '/ai-guidance'}
                  className="w-full gap-2"
                  data-testid="button-open-ai-guidance"
                >
                  <Target className="w-4 h-4" />
                  Open Full AI Guidance
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick AI Actions */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Quick AI Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = '/courses?tab=recommendations'}
              className="h-auto p-4 text-left justify-start gap-3 hover-elevate"
              data-testid="button-course-recommendations"
            >
              <Target className="w-5 h-5 text-primary shrink-0" />
              <div>
                <div className="font-medium text-sm">Course Recommendations</div>
                <div className="text-xs text-muted-foreground">AI-powered course suggestions</div>
              </div>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = '/ai-guidance?tab=career'}
              className="h-auto p-4 text-left justify-start gap-3 hover-elevate"
              data-testid="button-career-insights"
            >
              <TrendingUp className="w-5 h-5 text-primary shrink-0" />
              <div>
                <div className="font-medium text-sm">Career Insights</div>
                <div className="text-xs text-muted-foreground">Job market and salary analysis</div>
              </div>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = '/what-if'}
              className="h-auto p-4 text-left justify-start gap-3 hover-elevate"
              data-testid="button-ai-whatif"
            >
              <Bot className="w-5 h-5 text-primary shrink-0" />
              <div>
                <div className="font-medium text-sm">AI What-If Analysis</div>
                <div className="text-xs text-muted-foreground">Smart scenario planning</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      <StudentDashboard 
        student={mockStudent}
        progress={studentProgress || mockProgress}
        onViewRequirements={handleViewRequirements}
        onViewTranscript={handleViewTranscript}
        onGenerateAudit={handleGenerateAudit}
      />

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