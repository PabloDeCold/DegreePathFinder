import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import StudentDashboard from "@/components/StudentDashboard";
import XpProgressBar from "@/components/XpProgressBar";
import BadgeGrid from "@/components/BadgeGrid";
import AchievementToast from "@/components/AchievementToast";
import Celebration from "@/components/Celebration";
import { AiGuidance } from "@/components/AiGuidance";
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
  const { data: studentProgress, isLoading: isLoadingProgress, error: progressError } = useQuery<StudentProgress>({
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


  const handleCelebration = () => {
    setCelebrationActive(true);
  };

  const handleCelebrationComplete = () => {
    setCelebrationActive(false);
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
      {/* Student Section - First */}
      {student ? (
        <StudentDashboard 
          student={student as Student}
          progress={studentProgress}
          onViewRequirements={handleViewRequirements}
          onViewTranscript={handleViewTranscript}
          onGenerateAudit={handleGenerateAudit}
          isLoading={isLoadingProgress}
          error={progressError as Error | null}
        />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-8 w-64 bg-muted animate-pulse rounded" />
              <div className="h-4 w-48 bg-muted animate-pulse rounded" />
            </div>
            <div className="h-6 w-16 bg-muted animate-pulse rounded" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="p-6 border rounded-lg">
                <div className="h-4 w-24 bg-muted animate-pulse rounded mb-2" />
                <div className="h-8 w-16 bg-muted animate-pulse rounded mb-3" />
                <div className="h-2 w-full bg-muted animate-pulse rounded" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Academic Progress Section - Second */}
      <Card className="card-hover glass-effect slide-up" data-testid="card-gamification">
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
          ) : gamificationData ? (
            <XpProgressBar 
              gamificationData={gamificationData}
              size="lg"
              className="mb-4"
            />
          ) : (
            <div className="text-center text-muted-foreground py-4">
              <p className="text-sm">Gamification data not available</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Achievements Section - Third */}
      <Card className="card-hover glass-effect slide-up" data-testid="card-achievements">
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
              achievements={achievements || []}
              maxDisplay={8}
              size="md"
              onBadgeClick={(achievement) => {
                console.log('Badge clicked:', achievement.title);
              }}
            />
          )}
        </CardContent>
      </Card>

      {/* AI Academic Assistant Section - Fourth/Last */}
      <div className="grid grid-cols-1 gap-6 mb-6">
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
                context={student && typeof student === 'object' && 'major' in student && 'degreeLevel' in student ? {
                  major: student.major as string,
                  degreeLevel: student.degreeLevel as string,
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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