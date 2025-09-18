import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { 
  Trophy, 
  Target, 
  Calendar, 
  AlertTriangle, 
  TrendingUp, 
  BookOpen,
  Clock,
  Award,
  GraduationCap,
  Star,
  CheckCircle2,
  Circle,
  PlayCircle,
  XCircle,
  RefreshCw
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { 
  ProgressChartData,
  TimelineData,
  AchievementVisualizationData,
  RiskAnalysisData
} from "@shared/schema";

interface DegreeProgressVisualizationProps {
  studentId: string;
}

export function DegreeProgressVisualization({ studentId }: DegreeProgressVisualizationProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const queryClient = useQueryClient();

  // Fetch individual data sets for better performance - only fetch active tab data
  const { data: chartData, isLoading: isChartLoading, error: chartError, refetch: refetchChart } = useQuery({
    queryKey: ['/api/students', studentId, 'progress', 'chart-data'],
    enabled: !!studentId && activeTab === "overview"
  });

  const { data: timelineData, isLoading: isTimelineLoading, error: timelineError, refetch: refetchTimeline } = useQuery({
    queryKey: ['/api/students', studentId, 'progress', 'timeline'],
    enabled: !!studentId && activeTab === "timeline"
  });

  const { data: achievementData, isLoading: isAchievementLoading, error: achievementError, refetch: refetchAchievements } = useQuery({
    queryKey: ['/api/students', studentId, 'progress', 'achievements'],
    enabled: !!studentId && activeTab === "achievements"
  });

  const { data: riskData, isLoading: isRiskLoading, error: riskError, refetch: refetchRisk } = useQuery({
    queryKey: ['/api/students', studentId, 'progress', 'risk-analysis'],
    enabled: !!studentId && activeTab === "analysis"
  });

  // Error UI component
  const ErrorDisplay = ({ error, onRetry, title }: { error: any; onRetry: () => void; title: string }) => (
    <Card className="mx-auto max-w-md">
      <CardContent className="pt-6">
        <div className="text-center space-y-4">
          <AlertTriangle className="w-12 h-12 text-destructive mx-auto" />
          <div>
            <h3 className="text-lg font-semibold">Failed to Load {title}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {error?.message || 'An unexpected error occurred'}
            </p>
          </div>
          <Button onClick={onRetry} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  // Loading skeleton component
  const LoadingSkeleton = ({ type }: { type: 'overview' | 'timeline' | 'achievements' | 'analysis' }) => {
    switch (type) {
      case 'overview':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-72" />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="text-center space-y-2">
                      <Skeleton className="w-24 h-24 rounded-full mx-auto" />
                      <Skeleton className="h-6 w-16 mx-auto" />
                      <Skeleton className="h-4 w-20 mx-auto" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-[300px] w-full" />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-[300px] w-full" />
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case 'timeline':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-64" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="w-8 h-8 rounded-full" />
                      <div className="flex-1">
                        <Skeleton className="h-5 w-32 mb-2" />
                        <Skeleton className="h-4 w-48" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'achievements':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="text-center space-y-3">
                      <Skeleton className="w-12 h-12 rounded-full mx-auto" />
                      <Skeleton className="h-5 w-24 mx-auto" />
                      <Skeleton className="h-4 w-32 mx-auto" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      case 'analysis':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="space-y-2">
                        <Skeleton className="h-5 w-40" />
                        <Skeleton className="h-3 w-full" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-[200px] w-full" />
                </CardContent>
              </Card>
            </div>
          </div>
        );
      default:
        return <Skeleton className="h-[400px] w-full" />;
    }
  };

  return (
    <div className="space-y-6" data-testid="progress-visualization">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Degree Progress</h1>
          <p className="text-muted-foreground">
            Track your academic journey and visualize your path to graduation
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <GraduationCap className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="timeline" data-testid="tab-timeline">
            <Calendar className="w-4 h-4 mr-2" />
            Timeline
          </TabsTrigger>
          <TabsTrigger value="achievements" data-testid="tab-achievements">
            <Trophy className="w-4 h-4 mr-2" />
            Achievements
          </TabsTrigger>
          <TabsTrigger value="analysis" data-testid="tab-analysis">
            <TrendingUp className="w-4 h-4 mr-2" />
            Analysis
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {isChartLoading ? (
            <LoadingSkeleton type="overview" />
          ) : chartError ? (
            <ErrorDisplay error={chartError} onRetry={refetchChart} title="Overview Data" />
          ) : (
            <OverviewTab chartData={(chartData as any)?.chartData} />
          )}
        </TabsContent>

        <TabsContent value="timeline" className="space-y-6">
          {isTimelineLoading ? (
            <LoadingSkeleton type="timeline" />
          ) : timelineError ? (
            <ErrorDisplay error={timelineError} onRetry={refetchTimeline} title="Timeline Data" />
          ) : (
            <TimelineTab timelineData={(timelineData as any)?.timeline} />
          )}
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          {isAchievementLoading ? (
            <LoadingSkeleton type="achievements" />
          ) : achievementError ? (
            <ErrorDisplay error={achievementError} onRetry={refetchAchievements} title="Achievements Data" />
          ) : (
            <AchievementsTab achievementData={(achievementData as any)?.achievements} />
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          {isRiskLoading ? (
            <LoadingSkeleton type="analysis" />
          ) : riskError ? (
            <ErrorDisplay error={riskError} onRetry={refetchRisk} title="Risk Analysis Data" />
          ) : (
            <AnalysisTab riskData={(riskData as any)?.riskAnalysis} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function OverviewTab({ chartData }: { chartData?: ProgressChartData }) {
  if (!chartData) return null;

  const COLORS = ['#10B981', '#3B82F6', '#EF4444', '#6B7280', '#F59E0B'];

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <Card data-testid="overall-progress-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Overall Progress
          </CardTitle>
          <CardDescription>
            Your progress towards degree completion
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex flex-col items-center">
              <div className="w-24 h-24">
                <CircularProgressbar
                  value={chartData.overall.percentage}
                  text={`${chartData.overall.percentage}%`}
                  styles={buildStyles({
                    textColor: "hsl(var(--foreground))",
                    pathColor: "#10B981",
                    trailColor: "hsl(var(--muted))"
                  })}
                />
              </div>
              <h3 className="text-2xl font-bold mt-2" data-testid="overall-percentage">
                {chartData.overall.percentage}%
              </h3>
              <p className="text-sm text-muted-foreground">Complete</p>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600" data-testid="credits-earned">
                {chartData.overall.creditsEarned}
              </div>
              <p className="text-sm text-muted-foreground">Credits Earned</p>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold" data-testid="credits-required">
                {chartData.overall.creditsRequired}
              </div>
              <p className="text-sm text-muted-foreground">Credits Required</p>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600" data-testid="credits-remaining">
                {chartData.overall.creditsRemaining}
              </div>
              <p className="text-sm text-muted-foreground">Credits Remaining</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="category-progress-chart">
          <CardHeader>
            <CardTitle>Progress by Category</CardTitle>
            <CardDescription>
              Credit completion across different requirement areas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.categories}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={12}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="percentage" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card data-testid="category-pie-chart">
          <CardHeader>
            <CardTitle>Credit Distribution</CardTitle>
            <CardDescription>
              Distribution of completed credits by category
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData.categories}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="creditsEarned"
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                >
                  {chartData.categories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Category Details */}
      <Card data-testid="category-details">
        <CardHeader>
          <CardTitle>Requirement Categories</CardTitle>
          <CardDescription>
            Detailed breakdown of each requirement category
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {chartData.categories.map((category) => (
              <div key={category.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">{category.name}</h3>
                  <Badge 
                    variant={category.status === 'completed' ? 'default' : 
                            category.status === 'in_progress' ? 'secondary' : 'outline'}
                    data-testid={`category-status-${category.id}`}
                  >
                    {category.status === 'completed' && <CheckCircle2 className="w-4 h-4 mr-1" />}
                    {category.status === 'in_progress' && <PlayCircle className="w-4 h-4 mr-1" />}
                    {category.status === 'not_started' && <Circle className="w-4 h-4 mr-1" />}
                    {category.status === 'at_risk' && <XCircle className="w-4 h-4 mr-1" />}
                    {category.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Badge>
                </div>
                <Progress value={category.percentage} className="mb-2" />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{category.creditsEarned} of {category.creditsRequired} credits</span>
                  <span>{category.percentage}% complete</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TimelineTab({ timelineData }: { timelineData?: TimelineData }) {
  if (!timelineData) return null;

  return (
    <div className="space-y-6">
      <Card data-testid="timeline-overview">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Academic Timeline
          </CardTitle>
          <CardDescription>
            Your academic journey and upcoming milestones
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Current Term */}
            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="font-semibold text-lg">Current Term</h3>
              <p className="text-muted-foreground">
                {timelineData.currentTerm.name} {timelineData.currentTerm.year}
              </p>
              <Badge variant="secondary" className="mt-2">Active</Badge>
            </div>

            {/* Milestones */}
            <div>
              <h3 className="font-semibold text-lg mb-4">Academic Milestones</h3>
              <div className="space-y-4">
                {timelineData.milestones.map((milestone) => (
                  <div 
                    key={milestone.id} 
                    className={`flex items-center gap-4 p-4 border rounded-lg ${
                      milestone.completed ? 'bg-green-50 border-green-200' : 'bg-gray-50'
                    }`}
                    data-testid={`milestone-${milestone.id}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      milestone.completed ? 'bg-green-500' : 'bg-gray-300'
                    }`}>
                      {milestone.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      ) : (
                        <Clock className="w-5 h-5 text-gray-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{milestone.name}</h4>
                      <p className="text-sm text-muted-foreground">{milestone.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Target: {new Date(milestone.targetDate).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge 
                      variant={milestone.type === 'academic' ? 'default' : 'secondary'}
                    >
                      {milestone.type}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AchievementsTab({ achievementData }: { achievementData?: AchievementVisualizationData }) {
  if (!achievementData) return null;

  return (
    <div className="space-y-6">
      <Card data-testid="gamification-overview">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Academic Achievements
          </CardTitle>
          <CardDescription>
            Your progress and accomplishments in the gamified learning system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600" data-testid="student-level">
                {achievementData.level}
              </div>
              <p className="text-sm text-muted-foreground">Level</p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600" data-testid="student-xp">
                {achievementData.xp.toLocaleString()}
              </div>
              <p className="text-sm text-muted-foreground">XP Points</p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600" data-testid="streak-days">
                {achievementData.streakDays}
              </div>
              <p className="text-sm text-muted-foreground">Day Streak</p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600" data-testid="total-achievements">
                {achievementData.statistics.totalAchievements}
              </div>
              <p className="text-sm text-muted-foreground">Achievements</p>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="font-semibold mb-2">Progress to Next Level</h3>
            <Progress 
              value={(achievementData.xp / (achievementData.xp + achievementData.xpToNextLevel)) * 100} 
              className="mb-2"
            />
            <p className="text-sm text-muted-foreground">
              {achievementData.xpToNextLevel} XP needed for Level {achievementData.level + 1}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AnalysisTab({ riskData }: { riskData?: RiskAnalysisData }) {
  if (!riskData) return null;

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'high': return 'text-orange-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'low': return <CheckCircle2 className="w-5 h-5" />;
      case 'medium': return <AlertTriangle className="w-5 h-5" />;
      case 'high': return <AlertTriangle className="w-5 h-5" />;
      case 'critical': return <XCircle className="w-5 h-5" />;
      default: return <Circle className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card data-testid="risk-overview">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Risk Analysis & Predictions
          </CardTitle>
          <CardDescription>
            Analysis of potential risks and academic predictions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Overall Risk Level */}
            <div className="text-center">
              <div className={`text-3xl font-bold ${getRiskColor(riskData.overallRiskLevel)}`}>
                <div className="flex items-center justify-center gap-2">
                  {getRiskIcon(riskData.overallRiskLevel)}
                  {riskData.overallRiskLevel.toUpperCase()}
                </div>
              </div>
              <p className="text-muted-foreground mt-2">Overall Risk Level</p>
            </div>

            {/* Predictions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-2">Graduation Prediction</h3>
                <div className="text-2xl font-bold text-blue-600">
                  {Math.round(riskData.predictions.graduationOnTime.probability * 100)}%
                </div>
                <p className="text-sm text-muted-foreground">
                  Probability of graduating on time
                </p>
                <Badge variant="outline" className="mt-2">
                  {riskData.predictions.graduationOnTime.confidence} confidence
                </Badge>
              </div>

              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-2">GPA Projection</h3>
                <div className="text-2xl font-bold text-green-600">
                  {riskData.predictions.gpaProjection.estimatedFinalGpa.toFixed(2)}
                </div>
                <p className="text-sm text-muted-foreground">
                  Estimated final GPA
                </p>
                <Badge 
                  variant={riskData.predictions.gpaProjection.trajectory === 'improving' ? 'default' : 'outline'}
                  className="mt-2"
                >
                  {riskData.predictions.gpaProjection.trajectory}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default DegreeProgressVisualization;