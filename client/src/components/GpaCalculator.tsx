import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Calculator,
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  BookOpen,
  Award,
  BarChart3,
  Plus,
  X,
  Save,
  Eye,
  RefreshCw,
  Info
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type {
  GpaCalculationRequest,
  GpaCalculationResult,
  WhatIfScenarioRequest,
  WhatIfScenarioResult,
  GpaScenario
} from "@shared/schema";

interface GpaCalculatorProps {
  studentId: string;
  className?: string;
}

interface CourseGradeInput {
  courseId: string;
  courseCode: string;
  courseName: string;
  creditHours: number;
  currentGrade?: string;
  projectedGrade: string;
}

interface WhatIfScenario {
  id: string;
  name: string;
  courseChanges: Array<{
    action: 'add' | 'remove' | 'change_grade' | 'retake';
    courseId: string;
    newGrade?: string;
    creditHours?: number;
  }>;
  projectedGpa?: number;
  gpaChange?: number;
}

const GRADE_POINTS: Record<string, number> = {
  'A+': 4.0, 'A': 4.0, 'A-': 3.7,
  'B+': 3.3, 'B': 3.0, 'B-': 2.7,
  'C+': 2.3, 'C': 2.0, 'C-': 1.7,
  'D+': 1.3, 'D': 1.0, 'D-': 0.7,
  'F': 0.0, 'W': 0.0, 'I': 0.0, 'P': 0.0
};

const GRADE_OPTIONS = Object.keys(GRADE_POINTS);

export default function GpaCalculator({ studentId, className = "" }: GpaCalculatorProps) {
  const [activeTab, setActiveTab] = useState("current");
  const [calculationType, setCalculationType] = useState<'current' | 'projected'>('current');
  const [academicTerm, setAcademicTerm] = useState<string>("");
  const [courseScope, setCourseScope] = useState<string>("all");
  const [projectedCourses, setProjectedCourses] = useState<CourseGradeInput[]>([]);
  const [whatIfScenarios, setWhatIfScenarios] = useState<WhatIfScenario[]>([]);
  const [newScenarioName, setNewScenarioName] = useState("");
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch student enrollments for current GPA calculation
  const { data: enrollments } = useQuery({
    queryKey: ['/api/students', studentId, 'enrollments'],
    enabled: !!studentId,
  });

  // Fetch GPA trends
  const { data: trendsData } = useQuery<{ success: boolean; trends: Array<{ term: string; gpa: number; credits: number }>; analysis: string }>({
    queryKey: ['/api/planning/gpa', studentId, 'trends'],
    enabled: !!studentId,
  });

  // GPA calculation mutation
  const gpaCalculationMutation = useMutation({
    mutationFn: async (request: GpaCalculationRequest) => {
      const response = await apiRequest('POST', '/api/planning/gpa/calculate', request);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to calculate GPA');
      }
      return response.json() as Promise<{ success: boolean } & GpaCalculationResult>;
    },
    onError: (error) => {
      toast({
        title: "Calculation Failed",
        description: error.message || "Failed to calculate GPA. Please try again.",
        variant: "destructive",
      });
    }
  });

  // What-if scenario mutation
  const whatIfMutation = useMutation({
    mutationFn: async (request: WhatIfScenarioRequest) => {
      const response = await apiRequest('POST', '/api/planning/gpa/what-if', request);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to analyze scenario');
      }
      return response.json() as Promise<{ success: boolean } & WhatIfScenarioResult>;
    },
    onSuccess: (result) => {
      toast({
        title: "Scenario Analyzed!",
        description: `Projected GPA: ${result.projectedGpa?.toFixed(3)} (${result.gpaChange && result.gpaChange > 0 ? '+' : ''}${result.gpaChange?.toFixed(3)} change)`,
      });
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze what-if scenario. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleCalculateGpa = () => {
    const projectedGrades: Record<string, string> = {};
    projectedCourses.forEach(course => {
      if (course.projectedGrade) {
        projectedGrades[course.courseId] = course.projectedGrade;
      }
    });

    const request: GpaCalculationRequest = {
      studentId,
      calculationType,
      academicTerm: academicTerm || undefined,
      courseScope: courseScope === "all" ? undefined : courseScope,
      projectedGrades: Object.keys(projectedGrades).length > 0 ? projectedGrades : undefined,
      includeInProgress: true
    };

    gpaCalculationMutation.mutate(request);
  };

  const addProjectedCourse = () => {
    const newCourse: CourseGradeInput = {
      courseId: `projected-${Date.now()}`,
      courseCode: "",
      courseName: "",
      creditHours: 3,
      projectedGrade: "A"
    };
    setProjectedCourses(prev => [...prev, newCourse]);
  };

  const updateProjectedCourse = (index: number, field: keyof CourseGradeInput, value: any) => {
    setProjectedCourses(prev => prev.map((course, i) => 
      i === index ? { ...course, [field]: value } : course
    ));
  };

  const removeProjectedCourse = (index: number) => {
    setProjectedCourses(prev => prev.filter((_, i) => i !== index));
  };

  const createWhatIfScenario = () => {
    if (!newScenarioName.trim()) {
      toast({
        title: "Scenario Name Required",
        description: "Please enter a name for your what-if scenario.",
        variant: "destructive",
      });
      return;
    }

    const courseChanges = projectedCourses.map(course => ({
      action: 'add' as const,
      courseId: course.courseId,
      newGrade: course.projectedGrade,
      creditHours: course.creditHours
    }));

    const request: WhatIfScenarioRequest = {
      studentId,
      scenarioName: newScenarioName,
      courseChanges,
      gradeAssumptions: projectedCourses.reduce((acc, course) => {
        acc[course.courseId] = course.projectedGrade;
        return acc;
      }, {} as Record<string, string>)
    };

    whatIfMutation.mutate(request);
    setNewScenarioName("");
  };

  const result = gpaCalculationMutation.data;
  const trends = trendsData?.trends || [];

  const getGpaTrendIcon = () => {
    if (trends.length < 2) return <Minus className="w-4 h-4 text-muted-foreground" />;
    const recent = trends[trends.length - 1];
    const previous = trends[trends.length - 2];
    if (recent.gpa > previous.gpa) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (recent.gpa < previous.gpa) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-muted-foreground" />;
  };

  const getGpaColor = (gpa: number) => {
    if (gpa >= 3.5) return 'text-green-500';
    if (gpa >= 3.0) return 'text-blue-500';
    if (gpa >= 2.5) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getGradeColor = (grade: string) => {
    const points = GRADE_POINTS[grade] || 0;
    if (points >= 3.5) return 'bg-green-500';
    if (points >= 3.0) return 'bg-blue-500';
    if (points >= 2.0) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className={`space-y-6 ${className}`} data-testid="gpa-calculator">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="current" data-testid="tab-current-gpa">Current GPA</TabsTrigger>
          <TabsTrigger value="projected" data-testid="tab-projected-gpa">Projected GPA</TabsTrigger>
          <TabsTrigger value="what-if" data-testid="tab-what-if">What-If Analysis</TabsTrigger>
        </TabsList>

        {/* Current GPA Tab */}
        <TabsContent value="current" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary" />
                Current GPA Calculation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Academic Term (Optional)</Label>
                  <Select value={academicTerm} onValueChange={setAcademicTerm}>
                    <SelectTrigger data-testid="select-academic-term">
                      <SelectValue placeholder="All terms" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All terms</SelectItem>
                      <SelectItem value="Fall 2024">Fall 2024</SelectItem>
                      <SelectItem value="Spring 2025">Spring 2025</SelectItem>
                      <SelectItem value="Summer 2025">Summer 2025</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Course Scope</Label>
                  <Select value={courseScope} onValueChange={setCourseScope}>
                    <SelectTrigger data-testid="select-course-scope">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All courses</SelectItem>
                      <SelectItem value="degree_requirements">Degree requirements only</SelectItem>
                      <SelectItem value="major_only">Major courses only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={() => {
                  setCalculationType('current');
                  handleCalculateGpa();
                }}
                disabled={gpaCalculationMutation.isPending}
                className="w-full hover-elevate"
                data-testid="button-calculate-current-gpa"
              >
                {gpaCalculationMutation.isPending ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Calculating...
                  </>
                ) : (
                  <>
                    <Calculator className="w-4 h-4 mr-2" />
                    Calculate Current GPA
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* GPA Results */}
          {result && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Award className="w-8 h-8 text-primary" />
                      {getGpaTrendIcon()}
                    </div>
                    <div className={`text-3xl font-bold ${getGpaColor(result.gpaValue)}`}>
                      {result.gpaValue.toFixed(3)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      GPA (Scale: {result.gpaScale})
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <Target className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className="text-3xl font-bold">{result.qualityPoints.toFixed(1)}</div>
                    <div className="text-sm text-muted-foreground">Quality Points</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <BookOpen className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className="text-3xl font-bold">{result.creditHours.toFixed(1)}</div>
                    <div className="text-sm text-muted-foreground">Credit Hours</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Grade Distribution */}
          {result && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Grade Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {Object.entries(result.gradeBreakdown).map(([grade, count]) => (
                    <div key={grade} className="text-center">
                      <div className={`w-8 h-8 rounded-full ${getGradeColor(grade)} text-white text-sm font-bold flex items-center justify-center mx-auto mb-1`}>
                        {grade}
                      </div>
                      <div className="text-lg font-semibold">{count}</div>
                      <div className="text-xs text-muted-foreground">courses</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Course Breakdown */}
          {result && result.includedCourses && (
            <Card>
              <CardHeader>
                <CardTitle>Included Courses</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {result.includedCourses.map((course, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{course.courseCode}</div>
                          <div className="text-sm text-muted-foreground">{course.title}</div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2">
                            <Badge className={getGradeColor(course.grade)}>{course.grade}</Badge>
                            <span className="text-sm">{course.creditHours} credits</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {course.qualityPoints.toFixed(1)} quality points
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Projected GPA Tab */}
        <TabsContent value="projected" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Projected GPA Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Add future courses with expected grades to see how they'll impact your GPA.
                </AlertDescription>
              </Alert>

              {/* Add Course Button */}
              <Button
                onClick={addProjectedCourse}
                variant="outline"
                className="w-full hover-elevate"
                data-testid="button-add-projected-course"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Projected Course
              </Button>

              {/* Projected Courses */}
              {projectedCourses.length > 0 && (
                <div className="space-y-3">
                  {projectedCourses.map((course, index) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                          <div className="space-y-1">
                            <Label className="text-xs">Course Code</Label>
                            <Input
                              placeholder="e.g., BUS301"
                              value={course.courseCode}
                              onChange={(e) => updateProjectedCourse(index, 'courseCode', e.target.value)}
                              data-testid={`input-course-code-${index}`}
                            />
                          </div>
                          
                          <div className="space-y-1">
                            <Label className="text-xs">Course Name</Label>
                            <Input
                              placeholder="Course title"
                              value={course.courseName}
                              onChange={(e) => updateProjectedCourse(index, 'courseName', e.target.value)}
                              data-testid={`input-course-name-${index}`}
                            />
                          </div>
                          
                          <div className="space-y-1">
                            <Label className="text-xs">Credits</Label>
                            <Input
                              type="number"
                              min="1"
                              max="6"
                              value={course.creditHours}
                              onChange={(e) => updateProjectedCourse(index, 'creditHours', parseInt(e.target.value) || 3)}
                              data-testid={`input-credits-${index}`}
                            />
                          </div>
                          
                          <div className="space-y-1">
                            <Label className="text-xs">Expected Grade</Label>
                            <Select
                              value={course.projectedGrade}
                              onValueChange={(value) => updateProjectedCourse(index, 'projectedGrade', value)}
                            >
                              <SelectTrigger data-testid={`select-grade-${index}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {GRADE_OPTIONS.map(grade => (
                                  <SelectItem key={grade} value={grade}>{grade}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => removeProjectedCourse(index)}
                            data-testid={`button-remove-course-${index}`}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Calculate Projected GPA */}
              {projectedCourses.length > 0 && (
                <Button
                  onClick={() => {
                    setCalculationType('projected');
                    handleCalculateGpa();
                  }}
                  disabled={gpaCalculationMutation.isPending}
                  className="w-full hover-elevate"
                  data-testid="button-calculate-projected-gpa"
                >
                  {gpaCalculationMutation.isPending ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Calculating...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Calculate Projected GPA
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* What-If Analysis Tab */}
        <TabsContent value="what-if" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                What-If Scenario Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Create scenarios with course changes to see potential GPA impacts.
                </AlertDescription>
              </Alert>

              {/* Create New Scenario */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Input
                    placeholder="Scenario name (e.g., 'Retake Math 101')"
                    value={newScenarioName}
                    onChange={(e) => setNewScenarioName(e.target.value)}
                    data-testid="input-scenario-name"
                  />
                  <Button
                    onClick={createWhatIfScenario}
                    disabled={!newScenarioName.trim() || whatIfMutation.isPending || projectedCourses.length === 0}
                    className="hover-elevate"
                    data-testid="button-create-scenario"
                  >
                    {whatIfMutation.isPending ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Create Scenario
                      </>
                    )}
                  </Button>
                </div>

                {projectedCourses.length === 0 && (
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Add projected courses above to create what-if scenarios.
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              {/* Scenario Results */}
              {whatIfMutation.data && (
                <Card>
                  <CardHeader>
                    <CardTitle>Scenario Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-500">
                          {whatIfMutation.data.currentGpa?.toFixed(3)}
                        </div>
                        <div className="text-sm text-muted-foreground">Current GPA</div>
                      </div>
                      
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${getGpaColor(whatIfMutation.data.projectedGpa || 0)}`}>
                          {whatIfMutation.data.projectedGpa?.toFixed(3)}
                        </div>
                        <div className="text-sm text-muted-foreground">Projected GPA</div>
                      </div>
                      
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${
                          (whatIfMutation.data.gpaChange || 0) > 0 ? 'text-green-500' : 
                          (whatIfMutation.data.gpaChange || 0) < 0 ? 'text-red-500' : 'text-muted-foreground'
                        }`}>
                          {(whatIfMutation.data.gpaChange || 0) > 0 ? '+' : ''}{whatIfMutation.data.gpaChange?.toFixed(3)}
                        </div>
                        <div className="text-sm text-muted-foreground">GPA Change</div>
                      </div>
                    </div>

                    <Separator className="my-4" />

                    <div className="space-y-3">
                      <div>
                        <h4 className="font-medium mb-2">Impact Analysis</h4>
                        {whatIfMutation.data.impactAnalysis?.mostImpactfulChanges?.map((change, index) => (
                          <div key={index} className="text-sm p-2 bg-muted rounded">
                            <strong>{change.courseCode}:</strong> {change.action} - 
                            <span className={change.gpaImpact > 0 ? 'text-green-600' : 'text-red-600'}>
                              {change.gpaImpact > 0 ? '+' : ''}{change.gpaImpact.toFixed(3)} GPA impact
                            </span>
                          </div>
                        ))}
                      </div>

                      {whatIfMutation.data.impactAnalysis?.recommendations && (
                        <div>
                          <h4 className="font-medium mb-2">Recommendations</h4>
                          <div className="space-y-1">
                            {whatIfMutation.data.impactAnalysis.recommendations.map((rec, index) => (
                              <div key={index} className="text-sm p-2 border-l-2 border-blue-500 bg-blue-50">
                                {rec}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* GPA Trends Chart */}
      {trends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              GPA Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="term" />
                  <YAxis domain={[0, 4]} />
                  <Tooltip 
                    formatter={(value: number) => [value.toFixed(3), 'GPA']}
                    labelFormatter={(label) => `Term: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="gpa" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}