import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import StudentDashboard from "@/components/StudentDashboard";
import XpProgressBar from "@/components/XpProgressBar";
import BadgeGrid from "@/components/BadgeGrid";
import AchievementToast from "@/components/AchievementToast";
import Celebration from "@/components/Celebration";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Star } from "lucide-react";
import type { Student, StudentProgress, StudentGamificationSummary, AchievementWithStatus, Achievement } from "@shared/schema";

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<string>("dashboard");
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);

  // Mock student ID for API calls
  const mockStudentId = "fc376996-defd-419b-8260-1e7bc3db4749";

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

  // Mock gamification data for development
  const mockGamificationData: StudentGamificationSummary = {
    studentId: mockStudentId,
    xp: 275,
    level: 3,
    xpToNextLevel: 75,
    totalXpForNextLevel: 175,
    streakDays: 12,
    totalAchievements: 2,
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