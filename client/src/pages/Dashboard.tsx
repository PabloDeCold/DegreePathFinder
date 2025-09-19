import { useState, useMemo } from "react";
import StudentDashboard from "@/components/StudentDashboard";
import XpProgressBar from "@/components/XpProgressBar";
import BadgeGrid from "@/components/BadgeGrid";
import AchievementToast from "@/components/AchievementToast";
import Celebration from "@/components/Celebration";
import { AiGuidance } from "@/components/AiGuidance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingSkeleton, ErrorState, EmptyState } from "@/components/ui/query-states";
import { useStandardizedQuery, QueryKeys, QueryConfigs } from "@/hooks/use-standardized-query";
import { Trophy, Star, Bot, TrendingUp, Target, Lightbulb } from "lucide-react";
import type { Student, StudentProgress, StudentGamificationSummary, AchievementWithStatus, Achievement } from "@shared/schema";
import { getAuthContext } from "@/lib/queryClient";

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<string>("dashboard");
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);

  // SECURITY: Use authenticated student ID instead of hardcoded value (memoized to prevent infinite loops)
  const authContext = useMemo(() => getAuthContext(), []);
  const studentId = useMemo(() => authContext?.studentId || "", [authContext]);

  // Fetch student data for AI context using standardized query
  const studentQuery = useStandardizedQuery<Student>({
    queryKey: QueryKeys.students(studentId),
    ...QueryConfigs.student,
    showToastOnError: false, // Don't show toast for student data as it's handled by StudentDashboard
    errorTitle: "Failed to load student information"
  });

  // Fetch student progress data using standardized query
  const progressQuery = useStandardizedQuery<StudentProgress>({
    queryKey: QueryKeys.studentProgress(studentId),
    ...QueryConfigs.progress,
    showToastOnError: false, // Handled by StudentDashboard component
    errorTitle: "Failed to load academic progress"
  });

  // Fetch gamification data using standardized query
  const gamificationQuery = useStandardizedQuery<StudentGamificationSummary>({
    queryKey: QueryKeys.gamification(studentId),
    ...QueryConfigs.progress,
    showToastOnError: true,
    errorTitle: "Failed to load gamification data",
    emptyDataCheck: (data) => !data || data.xp === 0
  });

  // Fetch achievements for the student using standardized query
  const achievementsQuery = useStandardizedQuery<AchievementWithStatus[]>({
    queryKey: QueryKeys.achievements(studentId),
    ...QueryConfigs.progress,
    showToastOnError: true,
    errorTitle: "Failed to load achievements",
    emptyDataCheck: (data) => !data || data.length === 0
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
      {studentQuery.isLoading ? (
        <LoadingSkeleton variant="dashboard" showHeader />
      ) : studentQuery.hasError ? (
        <ErrorState 
          error={studentQuery.error!}
          onRetry={studentQuery.retryWithToast}
          title="Unable to load student dashboard"
          description="We couldn't load your student information. Please try again."
          variant="card"
        />
      ) : studentQuery.data ? (
        <StudentDashboard 
          student={studentQuery.data}
          progress={progressQuery.data}
          onViewRequirements={handleViewRequirements}
          onViewTranscript={handleViewTranscript}
          onGenerateAudit={handleGenerateAudit}
          isLoading={progressQuery.isLoading}
          error={progressQuery.error}
        />
      ) : (
        <EmptyState
          title="Student Information Not Found"
          description="We couldn't find your student profile. Please contact support if this problem persists."
          variant="card"
          actionLabel="Contact Support"
          onAction={() => window.location.href = '/support'}
        />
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
          {gamificationQuery.isLoading ? (
            <LoadingSkeleton variant="default" rows={2} />
          ) : gamificationQuery.hasError ? (
            <ErrorState 
              error={gamificationQuery.error!}
              onRetry={gamificationQuery.retryWithToast}
              variant="minimal"
              showRetry={true}
            />
          ) : gamificationQuery.isEmpty ? (
            <EmptyState
              icon={<Trophy className="w-8 h-8" />}
              title="No Progress Yet"
              description="Complete courses and achieve milestones to start earning XP and badges!"
              variant="minimal"
            />
          ) : gamificationQuery.data ? (
            <XpProgressBar 
              gamificationData={gamificationQuery.data}
              size="lg"
              className="mb-4"
            />
          ) : null}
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
          {achievementsQuery.isLoading ? (
            <div className="grid grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="w-20 h-20 bg-muted animate-pulse rounded-md" />
              ))}
            </div>
          ) : achievementsQuery.hasError ? (
            <ErrorState 
              error={achievementsQuery.error!}
              onRetry={achievementsQuery.retryWithToast}
              variant="minimal"
              showRetry={true}
            />
          ) : achievementsQuery.isEmpty ? (
            <EmptyState
              icon={<Star className="w-8 h-8" />}
              title="No Achievements Yet"
              description="Start completing courses and reaching milestones to unlock achievements!"
              variant="minimal"
            />
          ) : (
            <BadgeGrid 
              achievements={achievementsQuery.data || []}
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
                studentId={studentId}
                variant="compact"
                context={studentQuery.data && typeof studentQuery.data === 'object' && 'major' in studentQuery.data && 'degreeLevel' in studentQuery.data ? {
                  major: studentQuery.data.major as string,
                  degreeLevel: studentQuery.data.degreeLevel as string,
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