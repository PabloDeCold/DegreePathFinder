import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Target,
  Brain,
  Zap,
  Users,
  BookOpen,
  BarChart3,
  Calendar,
  RefreshCw,
  Info,
  Lightbulb,
  Battery,
  Timer,
  Award
} from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type {
  WorkloadPredictionRequest,
  WorkloadPredictionResult,
  CourseDifficultyProfile
} from "@shared/schema";

interface WorkloadPredictorProps {
  studentId: string;
  courseIds: string[];
  academicTerm: string;
  scheduleId?: string;
  className?: string;
}

interface PersonalFactors {
  workHours: number;
  commute: boolean;
  familyCommitments: string;
  healthFactors: string[];
  studyPreferences: string[];
  timeManagementSkill: number; // 1-10 scale
}

const WORKLOAD_COLORS = {
  light: '#22c55e',    // green
  moderate: '#3b82f6', // blue  
  heavy: '#f59e0b',    // yellow
  critical: '#ef4444'  // red
};

const DIFFICULTY_COLORS = ['#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444'];

export default function WorkloadPredictor({
  studentId,
  courseIds,
  academicTerm,
  scheduleId,
  className = ""
}: WorkloadPredictorProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [personalFactors, setPersonalFactors] = useState<PersonalFactors>({
    workHours: 0,
    commute: false,
    familyCommitments: "none",
    healthFactors: [],
    studyPreferences: [],
    timeManagementSkill: 7
  });

  const [predictionResult, setPredictionResult] = useState<WorkloadPredictionResult | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch workload prediction
  const workloadPredictionMutation = useMutation({
    mutationFn: async (request: WorkloadPredictionRequest) => {
      const response = await apiRequest('POST', '/api/planning/workload/predict', request);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to predict workload');
      }
      return response.json() as Promise<{ success: boolean } & WorkloadPredictionResult>;
    },
    onSuccess: (result) => {
      setPredictionResult(result);
      toast({
        title: "Workload Predicted!",
        description: `Estimated ${result.totalWorkloadHours} hours/week. Risk level: ${result.overloadRisk}`,
      });
    },
    onError: (error) => {
      console.error('Workload prediction failed:', error);
      toast({
        title: "Prediction Failed",
        description: error.message || "Failed to predict workload. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Fetch course difficulty profiles
  const { data: difficultyProfiles } = useQuery<Array<{ success: boolean; difficultyProfile: CourseDifficultyProfile }>>({
    queryKey: ['/api/planning/workload/difficulty', courseIds],
    enabled: courseIds && courseIds.length > 0,
    queryFn: async () => {
      const results = await Promise.all(
        courseIds.map(async (courseId) => {
          const response = await apiRequest('GET', `/api/planning/workload/difficulty/${courseId}`, {});
          return response.json();
        })
      );
      return results.filter(result => result.success);
    }
  });

  // Fetch workload balance analysis
  const { data: balanceAnalysis } = useQuery<{ success: boolean; isBalanced: boolean; recommendations: string[]; riskFactors: string[] }>({
    queryKey: ['/api/planning/workload/balance', courseIds, studentId],
    enabled: courseIds && courseIds.length > 0 && !!studentId,
    queryFn: async () => {
      const response = await apiRequest('POST', '/api/planning/workload/balance', {
        courseIds,
        studentId
      });
      return response.json();
    }
  });

  const handlePredictWorkload = () => {
    if (!courseIds || courseIds.length === 0) {
      toast({
        title: "No Courses Selected",
        description: "Please select courses to analyze workload.",
        variant: "destructive",
      });
      return;
    }

    const request: WorkloadPredictionRequest = {
      studentId,
      courseIds,
      academicTerm,
      scheduleId,
      personalFactors: {
        workHours: personalFactors.workHours,
        commute: personalFactors.commute,
        familyCommitments: personalFactors.familyCommitments,
        healthFactors: personalFactors.healthFactors
      }
    };

    workloadPredictionMutation.mutate(request);
  };

  // Auto-predict when courses change
  useEffect(() => {
    if (courseIds && courseIds.length > 0) {
      handlePredictWorkload();
    }
  }, [courseIds]);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-500';
      case 'medium': return 'text-yellow-500';
      case 'high': return 'text-orange-500';
      case 'critical': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  const getRiskBadgeVariant = (risk: string) => {
    switch (risk) {
      case 'low': return 'default';
      case 'medium': return 'secondary';
      case 'high': return 'destructive';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const getWorkloadDistributionData = () => {
    if (!predictionResult?.dailyWorkloadDistribution) return [];
    
    return Object.entries(predictionResult.dailyWorkloadDistribution).map(([day, hours]) => ({
      day: day.charAt(0).toUpperCase() + day.slice(1),
      hours: hours,
      fill: hours > 8 ? WORKLOAD_COLORS.critical : 
            hours > 6 ? WORKLOAD_COLORS.heavy :
            hours > 4 ? WORKLOAD_COLORS.moderate : WORKLOAD_COLORS.light
    }));
  };

  const getDifficultyDistributionData = () => {
    if (!predictionResult?.courseBreakdown) return [];
    
    const difficultyRanges = [
      { range: '1-2', count: 0, label: 'Very Easy' },
      { range: '3-4', count: 0, label: 'Easy' },
      { range: '5-6', count: 0, label: 'Moderate' },
      { range: '7-8', count: 0, label: 'Hard' },
      { range: '9-10', count: 0, label: 'Very Hard' }
    ];

    predictionResult.courseBreakdown.forEach(course => {
      const score = course.difficultyScore;
      if (score <= 2) difficultyRanges[0].count++;
      else if (score <= 4) difficultyRanges[1].count++;
      else if (score <= 6) difficultyRanges[2].count++;
      else if (score <= 8) difficultyRanges[3].count++;
      else difficultyRanges[4].count++;
    });

    return difficultyRanges.map((range, index) => ({
      ...range,
      fill: DIFFICULTY_COLORS[index]
    }));
  };

  const selectedCourse = predictionResult?.courseBreakdown?.find(c => c.courseId === selectedCourseId);

  return (
    <div className={`space-y-6 ${className}`} data-testid="workload-predictor">
      {/* Personal Factors Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Personal Factors
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Work Hours */}
            <div className="space-y-2">
              <Label>Work Hours per Week</Label>
              <div className="space-y-2">
                <Slider
                  value={[personalFactors.workHours]}
                  onValueChange={(value) => setPersonalFactors(prev => ({ ...prev, workHours: value[0] }))}
                  max={40}
                  min={0}
                  step={5}
                  className="w-full"
                  data-testid="slider-work-hours"
                />
                <div className="text-sm text-muted-foreground text-center">
                  {personalFactors.workHours} hours
                </div>
              </div>
            </div>

            {/* Commute */}
            <div className="space-y-2">
              <Label>Daily Commute</Label>
              <Select
                value={personalFactors.commute ? "yes" : "no"}
                onValueChange={(value) => setPersonalFactors(prev => ({ ...prev, commute: value === "yes" }))}
              >
                <SelectTrigger data-testid="select-commute">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="no">No commute</SelectItem>
                  <SelectItem value="yes">Daily commute</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Family Commitments */}
            <div className="space-y-2">
              <Label>Family Commitments</Label>
              <Select
                value={personalFactors.familyCommitments}
                onValueChange={(value) => setPersonalFactors(prev => ({ ...prev, familyCommitments: value }))}
              >
                <SelectTrigger data-testid="select-family-commitments">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="minimal">Minimal</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="significant">Significant</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Time Management Skill */}
            <div className="space-y-2">
              <Label>Time Management Skill</Label>
              <div className="space-y-2">
                <Slider
                  value={[personalFactors.timeManagementSkill]}
                  onValueChange={(value) => setPersonalFactors(prev => ({ ...prev, timeManagementSkill: value[0] }))}
                  max={10}
                  min={1}
                  step={1}
                  className="w-full"
                  data-testid="slider-time-management"
                />
                <div className="text-sm text-muted-foreground text-center">
                  {personalFactors.timeManagementSkill}/10
                </div>
              </div>
            </div>
          </div>

          <Button
            onClick={handlePredictWorkload}
            disabled={workloadPredictionMutation.isPending || !courseIds?.length}
            className="w-full hover-elevate"
            data-testid="button-predict-workload"
          >
            {workloadPredictionMutation.isPending ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Analyzing Workload...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4 mr-2" />
                Predict Workload
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Workload Prediction Results */}
      {predictionResult && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-workload-overview">Overview</TabsTrigger>
            <TabsTrigger value="distribution" data-testid="tab-workload-distribution">Distribution</TabsTrigger>
            <TabsTrigger value="courses" data-testid="tab-course-breakdown">Courses</TabsTrigger>
            <TabsTrigger value="recommendations" data-testid="tab-recommendations">Tips</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <Clock className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className="text-2xl font-bold">{predictionResult.totalWorkloadHours}</div>
                    <div className="text-sm text-muted-foreground">Hours/Week</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <Battery className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className="text-2xl font-bold">{predictionResult.weeklyPeakLoad}</div>
                    <div className="text-sm text-muted-foreground">Peak Load</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <AlertTriangle className={`w-8 h-8 mx-auto mb-2 ${getRiskColor(predictionResult.overloadRisk)}`} />
                    <div className={`text-2xl font-bold capitalize ${getRiskColor(predictionResult.overloadRisk)}`}>
                      {predictionResult.overloadRisk}
                    </div>
                    <div className="text-sm text-muted-foreground">Risk Level</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <Target className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className="text-2xl font-bold">{(predictionResult.successProbability * 100).toFixed(0)}%</div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Risk Assessment */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-primary" />
                  Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Overload Risk</span>
                    <Badge variant={getRiskBadgeVariant(predictionResult.overloadRisk) as any}>
                      {predictionResult.overloadRisk.toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Burnout Probability</span>
                      <span>{(predictionResult.burnoutProbability * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={predictionResult.burnoutProbability * 100} className="h-2" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Success Probability</span>
                      <span>{(predictionResult.successProbability * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={predictionResult.successProbability * 100} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Balance Analysis */}
            {balanceAnalysis && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" />
                    Workload Balance Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className={`w-5 h-5 ${balanceAnalysis.isBalanced ? 'text-green-500' : 'text-red-500'}`} />
                      <span className="font-medium">
                        {balanceAnalysis.isBalanced ? 'Well Balanced' : 'Imbalanced Workload'}
                      </span>
                    </div>

                    {balanceAnalysis.riskFactors && balanceAnalysis.riskFactors.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Risk Factors:</h4>
                        <div className="space-y-1">
                          {balanceAnalysis.riskFactors.map((factor, index) => (
                            <Alert key={index} variant="destructive">
                              <AlertTriangle className="h-4 w-4" />
                              <AlertDescription>{factor}</AlertDescription>
                            </Alert>
                          ))}
                        </div>
                      </div>
                    )}

                    {balanceAnalysis.recommendations && balanceAnalysis.recommendations.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Balance Recommendations:</h4>
                        <div className="space-y-1">
                          {balanceAnalysis.recommendations.map((rec, index) => (
                            <Alert key={index}>
                              <Lightbulb className="h-4 w-4" />
                              <AlertDescription>{rec}</AlertDescription>
                            </Alert>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Distribution Tab */}
          <TabsContent value="distribution" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Daily Workload Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Daily Workload Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getWorkloadDistributionData()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`${value} hours`, 'Study Time']} />
                        <Bar dataKey="hours" fill="hsl(var(--primary))" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Difficulty Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Course Difficulty Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={getDifficultyDistributionData()}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          dataKey="count"
                          label={({ label, count }) => count > 0 ? `${label}: ${count}` : ''}
                        >
                          {getDifficultyDistributionData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Course Breakdown Tab */}
          <TabsContent value="courses" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Course Workload Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {predictionResult.courseBreakdown?.map((course) => (
                    <Card
                      key={course.courseId}
                      className={`cursor-pointer hover-elevate transition-all duration-200 ${
                        selectedCourseId === course.courseId ? 'ring-2 ring-primary bg-primary/5' : ''
                      }`}
                      onClick={() => setSelectedCourseId(course.courseId)}
                      data-testid={`course-workload-${course.courseId}`}
                    >
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-medium">{course.courseCode}</h4>
                            <div className="text-sm text-muted-foreground">
                              Weekly: {course.weeklyHours}h
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Difficulty</span>
                              <span className="font-medium">{course.difficultyScore.toFixed(1)}/10</span>
                            </div>
                            <Progress value={course.difficultyScore * 10} className="h-1" />
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Overload Factor</span>
                              <span className={`font-medium ${course.contributionToOverload > 0.3 ? 'text-red-500' : 'text-green-500'}`}>
                                {(course.contributionToOverload * 100).toFixed(0)}%
                              </span>
                            </div>
                            <Progress value={course.contributionToOverload * 100} className="h-1" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Selected Course Details */}
                {selectedCourse && (
                  <Card className="mt-6">
                    <CardHeader>
                      <CardTitle>{selectedCourse.courseCode} - Detailed Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center">
                          <Timer className="w-8 h-8 mx-auto mb-2 text-primary" />
                          <div className="text-2xl font-bold">{selectedCourse.weeklyHours}</div>
                          <div className="text-sm text-muted-foreground">Hours/Week</div>
                        </div>

                        <div className="text-center">
                          <TrendingUp className="w-8 h-8 mx-auto mb-2 text-primary" />
                          <div className="text-2xl font-bold">{selectedCourse.difficultyScore.toFixed(1)}</div>
                          <div className="text-sm text-muted-foreground">Difficulty Score</div>
                        </div>

                        <div className="text-center">
                          <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-primary" />
                          <div className="text-2xl font-bold">{(selectedCourse.contributionToOverload * 100).toFixed(0)}%</div>
                          <div className="text-sm text-muted-foreground">Overload Risk</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-primary" />
                  Personalized Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {predictionResult.recommendations?.map((rec, index) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-full ${
                            rec.priority === 'high' ? 'bg-red-100 text-red-600' :
                            rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-blue-100 text-blue-600'
                          }`}>
                            {rec.type === 'schedule_adjustment' ? <Calendar className="w-4 h-4" /> :
                             rec.type === 'study_strategy' ? <Brain className="w-4 h-4" /> :
                             rec.type === 'resource_recommendation' ? <BookOpen className="w-4 h-4" /> :
                             <Zap className="w-4 h-4" />}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant={rec.priority === 'high' ? 'destructive' : rec.priority === 'medium' ? 'secondary' : 'default'}>
                                {rec.priority.toUpperCase()}
                              </Badge>
                              <span className="text-sm text-muted-foreground capitalize">
                                {rec.type.replace('_', ' ')}
                              </span>
                            </div>
                            <div className="font-medium mb-1">{rec.description}</div>
                            <div className="text-sm text-muted-foreground">
                              Expected impact: {rec.expectedImpact}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {predictionResult.alternativePlans && predictionResult.alternativePlans.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="font-medium">Alternative Course Combinations:</h4>
                      {predictionResult.alternativePlans.map((plan, index) => (
                        <Card key={index}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium">Alternative Plan {index + 1}</div>
                                <div className="text-sm text-muted-foreground">
                                  {plan.modifiedCourseIds.length} courses • {plan.projectedWorkload} hours/week
                                </div>
                              </div>
                              <div className="text-right">
                                <Badge variant="outline">
                                  +{plan.feasibilityImprovement.toFixed(1)}% better
                                </Badge>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}