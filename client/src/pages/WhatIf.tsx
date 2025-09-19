import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Search, 
  Calculator, 
  TrendingUp, 
  Target, 
  Zap, 
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Award,
  RefreshCw,
  Lightbulb,
  Bot,
  Sparkles
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { AiGuidance } from "@/components/AiGuidance";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import type { 
  WhatIfRequest, 
  WhatIfResult, 
  AvailableProgram, 
  Student,
  DegreeLevel,
  CreditOverlap,
  ActionableInsight 
} from "@shared/schema";

export default function WhatIf() {
  const [selectedDegreeLevel, setSelectedDegreeLevel] = useState<DegreeLevel | "">("");
  const [selectedMajor, setSelectedMajor] = useState<string>("");
  const [selectedConcentration, setSelectedConcentration] = useState<string>("");
  const [avgCreditsPerTerm, setAvgCreditsPerTerm] = useState<number>(15);
  const [analysisResult, setAnalysisResult] = useState<WhatIfResult | null>(null);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);

  // URL parameter handling for tab navigation
  const [location] = useLocation();
  const search = useSearch();
  const [activeTab, setActiveTab] = useState<string>("recommendations");

  // Parse URL parameters to set initial tab state
  useEffect(() => {
    const urlParams = new URLSearchParams(search);
    const tabParam = urlParams.get('tab');
    if (tabParam && ['recommendations', 'guidance'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [search]);

  // Fetch available programs
  const { data: programs = [], isLoading: programsLoading } = useQuery<AvailableProgram[]>({
    queryKey: ["/api/programs"],
  });

  // Fetch current student data
  const { data: students = [], error: studentsError } = useQuery<Student[]>({
    queryKey: ["/api/students"],
    retry: 3,
    retryDelay: 1000,
  });

  // Handle student data loading errors
  useEffect(() => {
    if (studentsError) {
      console.error('Failed to load students:', studentsError);
    }
  }, [studentsError]);

  // Set current student when data loads
  useEffect(() => {
    if (students.length > 0 && !currentStudent) {
      setCurrentStudent(students[0]);
    }
  }, [students, currentStudent]);

  // What-If analysis mutation
  const whatIfMutation = useMutation({
    mutationFn: async (request: WhatIfRequest) => {
      try {
        const response = await apiRequest("POST", "/api/what-if", request);
        return response.json() as Promise<WhatIfResult>;
      } catch (error) {
        // Ensure error is a proper Error object to prevent uncaught exceptions
        const errorMessage = error instanceof Error ? error.message : 'What-If analysis failed';
        throw new Error(errorMessage);
      }
    },
    onSuccess: (result) => {
      setAnalysisResult(result);
    },
    onError: (error) => {
      // Handle error properly to prevent uncaught exceptions
      console.error('What-If analysis error:', error);
    },
  });

  // Filter programs by selected criteria
  const filteredMajors = selectedDegreeLevel && programs && programs.length > 0
    ? Array.from(new Set(programs.filter(p => p && p.degreeLevel === selectedDegreeLevel).map(p => p.major).filter(Boolean)))
    : [];

  const filteredConcentrations = selectedDegreeLevel && selectedMajor && programs && programs.length > 0
    ? Array.from(new Set(programs.filter(p => 
        p && 
        p.degreeLevel === selectedDegreeLevel && 
        p.major === selectedMajor && 
        p.concentration
      ).map(p => p.concentration!).filter(Boolean)))
    : [];

  const runAnalysis = () => {
    if (!currentStudent || !selectedDegreeLevel || !selectedMajor) return;

    const request: WhatIfRequest = {
      studentId: currentStudent.id,
      targetDegreeLevel: selectedDegreeLevel,
      targetMajor: selectedMajor,
      targetConcentration: selectedConcentration && selectedConcentration !== "none" ? selectedConcentration : undefined,
      avgCreditsPerTerm,
      includeTimeline: true,
      includeInsights: true,
    };

    whatIfMutation.mutate(request);
  };

  const resetAnalysis = () => {
    setAnalysisResult(null);
    setSelectedDegreeLevel("");
    setSelectedMajor("");
    setSelectedConcentration("");
    setAvgCreditsPerTerm(15);
  };

  // Chart data for credit overlap visualization
  const creditChartData = analysisResult ? [
    { 
      name: "Transferable", 
      value: analysisResult.creditAnalysis.transferableCredits, 
      color: "hsl(var(--chart-2))" 
    },
    { 
      name: "Non-Transferable", 
      value: analysisResult.creditAnalysis.nonTransferableCredits, 
      color: "hsl(var(--chart-5))" 
    },
  ] : [];

  const requirementProgressData = analysisResult?.requirementAnalysis.remainingRequirements.map(req => ({
    category: req.category,
    remaining: req.creditHoursRemaining,
    total: req.creditHoursRequired,
    completed: req.creditHoursRequired - req.creditHoursRemaining,
  })) || [];

  return (
    <div className="container mx-auto p-6 space-y-8 animate-fade-in" data-testid="page-whatif">
      {/* Header Section */}
      <div className="text-center space-y-4 slide-up">
        <div className="flex items-center justify-center gap-3">
          <div className="p-3 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 text-white pulse-glow">
            <Calculator className="h-8 w-8" />
          </div>
          <h1 className="text-4xl font-bold gradient-text">What-If Analysis</h1>
        </div>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Explore different academic paths and see how your current progress transfers. 
          Make informed decisions about changing your major or degree level.
        </p>
        <Badge variant="secondary" className="gap-2">
          <Bot className="w-4 h-4" />
          AI-Enhanced Analysis
        </Badge>
      </div>

      {/* Program Selection Section */}
      <Card className="card-hover glass-effect slide-up" style={{animationDelay: "200ms"}} data-testid="card-program-selection">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            Target Program Selection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Degree Level Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Degree Level</label>
              <Select 
                value={selectedDegreeLevel} 
                onValueChange={(value: DegreeLevel) => {
                  setSelectedDegreeLevel(value);
                  setSelectedMajor("");
                  setSelectedConcentration("");
                }}
                data-testid="select-degree-level"
              >
                <SelectTrigger className="hover-elevate">
                  <SelectValue placeholder="Select degree level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AA">Associate of Arts (AA)</SelectItem>
                  <SelectItem value="BA">Bachelor of Arts (BA)</SelectItem>
                  <SelectItem value="BSN">Bachelor of Science in Nursing (BSN)</SelectItem>
                  <SelectItem value="MA">Master of Arts (MA)</SelectItem>
                  <SelectItem value="PhD">Doctor of Philosophy (PhD)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Major Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Major</label>
              <Select 
                value={selectedMajor} 
                onValueChange={setSelectedMajor}
                disabled={!selectedDegreeLevel}
                data-testid="select-major"
              >
                <SelectTrigger className="hover-elevate">
                  <SelectValue placeholder="Select major" />
                </SelectTrigger>
                <SelectContent>
                  {filteredMajors.length > 0 ? (
                    filteredMajors.map(major => (
                      <SelectItem key={major} value={major}>{major}</SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-majors" disabled>No majors available for this degree level</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Concentration Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Concentration (Optional)</label>
              <Select 
                value={selectedConcentration} 
                onValueChange={setSelectedConcentration}
                disabled={!selectedMajor}
                data-testid="select-concentration"
              >
                <SelectTrigger className="hover-elevate">
                  <SelectValue placeholder="Select concentration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {filteredConcentrations.length > 0 ? (
                    filteredConcentrations.map(concentration => (
                      <SelectItem key={concentration} value={concentration}>{concentration}</SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-concentrations" disabled>No concentrations available</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Credits Per Term Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Average Credits Per Term</label>
              <Badge variant="secondary" className="font-mono">
                {avgCreditsPerTerm} credits
              </Badge>
            </div>
            <Slider
              value={[avgCreditsPerTerm]}
              onValueChange={(value) => setAvgCreditsPerTerm(value[0])}
              min={6}
              max={21}
              step={1}
              className="w-full"
              data-testid="slider-credits-per-term"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>6 credits</span>
              <span>21 credits</span>
            </div>
          </div>

          {/* Analysis Controls */}
          <div className="flex gap-3 justify-center pt-4">
            <Button 
              onClick={runAnalysis}
              disabled={!currentStudent || !selectedDegreeLevel || !selectedMajor || whatIfMutation.isPending}
              className="gap-2 hover-elevate"
              data-testid="button-run-analysis"
            >
              {whatIfMutation.isPending ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Calculator className="h-4 w-4" />
              )}
              {whatIfMutation.isPending ? "Analyzing..." : "Run Analysis"}
            </Button>
            {analysisResult && (
              <Button 
                variant="outline" 
                onClick={resetAnalysis}
                className="gap-2 hover-elevate"
                data-testid="button-reset-analysis"
              >
                <RefreshCw className="h-4 w-4" />
                Reset
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI-Powered Scenario Planning */}
      <Card className="card-hover glass-effect slide-up" style={{animationDelay: "300ms"}} data-testid="card-ai-scenario-planning">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            AI Scenario Planner
            <Badge variant="secondary" className="ml-auto gap-1">
              <Sparkles className="w-3 h-3" />
              Smart
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="recommendations" className="gap-2" data-testid="tab-ai-recommendations">
                <Lightbulb className="w-4 h-4" />
                Smart Recommendations
              </TabsTrigger>
              <TabsTrigger value="guidance" className="gap-2" data-testid="tab-ai-guidance">
                <Bot className="w-4 h-4" />
                AI Guidance
              </TabsTrigger>
            </TabsList>

            {/* Smart Recommendations Tab */}
            <TabsContent value="recommendations" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Quick Scenario Questions */}
                <div className="space-y-3">
                  <h4 className="font-medium">Quick Scenario Questions</h4>
                  <div className="space-y-2">
                    {[
                      "What's the fastest path to graduate with a different major?",
                      "Which degree change maximizes my current credits?",
                      "What are the career prospects for this program?",
                      "How does this change affect my graduation timeline?",
                      "What additional skills should I develop?",
                      "Which courses should I prioritize for this switch?"
                    ].map((question, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          const guidanceTab = document.querySelector('[data-testid="tab-ai-guidance"]') as HTMLElement;
                          guidanceTab?.click();
                          setTimeout(() => {
                            const chatInput = document.querySelector('[data-testid="input-ai-chat"]') as HTMLInputElement;
                            if (chatInput) {
                              chatInput.value = `For my what-if analysis: ${question}`;
                              chatInput.focus();
                            }
                          }, 100);
                        }}
                        className="text-left text-sm p-3 bg-muted/30 hover:bg-muted rounded-lg transition-colors w-full hover-elevate"
                        data-testid={`button-scenario-question-${index}`}
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Smart Analysis Tips */}
                <div className="space-y-3">
                  <h4 className="font-medium">AI Analysis Tips</h4>
                  <div className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex gap-3">
                      <Target className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <strong>Smart Selection:</strong> AI can suggest the most strategic program changes based on your completed coursework and career goals.
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <TrendingUp className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <strong>Market Insights:</strong> Get real-time job market data and salary information for different degree paths.
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <strong>Timeline Optimization:</strong> AI analyzes course sequences to find the most efficient graduation path.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* AI Guidance Tab */}
            <TabsContent value="guidance" className="space-y-4">
              <div className="h-[400px]">
                {currentStudent && (
                  <AiGuidance
                    studentId={currentStudent.id}
                    variant="full"
                    initialQuestion={
                      selectedMajor && selectedDegreeLevel
                        ? `I'm considering switching to a ${selectedDegreeLevel} in ${selectedMajor}${selectedConcentration ? ` with a concentration in ${selectedConcentration}` : ''}. Can you help me analyze this decision and provide guidance on the best approach?`
                        : "I'm exploring different academic paths and considering changing my major or degree level. Can you help me analyze my options and make an informed decision?"
                    }
                    context={{
                      major: currentStudent.major,
                      degreeLevel: currentStudent.degreeLevel,
                      currentCourses: [],
                      scenario: selectedMajor && selectedDegreeLevel ? {
                        targetMajor: selectedMajor,
                        targetDegreeLevel: selectedDegreeLevel,
                        targetConcentration: selectedConcentration
                      } : undefined
                    }}
                  />
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisResult && (
        <div className="space-y-8 slide-up" style={{animationDelay: "400ms"}}>
          {/* Program Comparison Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Current Program */}
            <Card className="card-hover glass-effect" data-testid="card-current-program">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BookOpen className="h-5 w-5 text-blue-500" />
                  Current Program
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <h3 className="font-semibold text-xl gradient-text">
                    {analysisResult.currentProgram.degreeLevel} in {analysisResult.currentProgram.major}
                  </h3>
                  {analysisResult.currentProgram.concentration && (
                    <Badge variant="secondary" className="text-sm">
                      {analysisResult.currentProgram.concentration}
                    </Badge>
                  )}
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Progress</span>
                    <span className="text-sm font-mono">
                      {analysisResult.currentProgram.progressPercent}%
                    </span>
                  </div>
                  <Progress 
                    value={analysisResult.currentProgram.progressPercent} 
                    className="h-2"
                    data-testid="progress-current-program"
                  />
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-chart-2">
                        {analysisResult.currentProgram.creditsEarned}
                      </p>
                      <p className="text-xs text-muted-foreground">Earned</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-chart-3">
                        {analysisResult.currentProgram.creditsInProgress}
                      </p>
                      <p className="text-xs text-muted-foreground">In Progress</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-muted-foreground">
                        {analysisResult.currentProgram.totalRequired}
                      </p>
                      <p className="text-xs text-muted-foreground">Total Required</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Target Program */}
            <Card className="card-hover glass-effect" data-testid="card-target-program">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Target className="h-5 w-5 text-purple-500" />
                  Target Program
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <h3 className="font-semibold text-xl gradient-text">
                    {analysisResult.targetProgram.degreeLevel} in {analysisResult.targetProgram.major}
                  </h3>
                  {analysisResult.targetProgram.concentration && (
                    <Badge variant="secondary" className="text-sm">
                      {analysisResult.targetProgram.concentration}
                    </Badge>
                  )}
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Transfer Efficiency</span>
                    <span className="text-sm font-mono">
                      {analysisResult.creditAnalysis.transferEfficiency}%
                    </span>
                  </div>
                  <Progress 
                    value={analysisResult.creditAnalysis.transferEfficiency} 
                    className="h-2"
                    data-testid="progress-transfer-efficiency"
                  />
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-chart-2">
                        {analysisResult.creditAnalysis.transferableCredits}
                      </p>
                      <p className="text-xs text-muted-foreground">Transferable</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-chart-5">
                        {analysisResult.creditAnalysis.additionalCreditsNeeded}
                      </p>
                      <p className="text-xs text-muted-foreground">Additional Needed</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-muted-foreground">
                        {analysisResult.targetProgram.totalRequired}
                      </p>
                      <p className="text-xs text-muted-foreground">Total Required</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Analysis Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:flex">
              <TabsTrigger value="overview" className="gap-2" data-testid="tab-overview">
                <TrendingUp className="h-4 w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="credits" className="gap-2" data-testid="tab-credits">
                <BookOpen className="h-4 w-4" />
                Credits
              </TabsTrigger>
              <TabsTrigger value="timeline" className="gap-2" data-testid="tab-timeline">
                <Clock className="h-4 w-4" />
                Timeline
              </TabsTrigger>
              <TabsTrigger value="insights" className="gap-2" data-testid="tab-insights">
                <Lightbulb className="h-4 w-4" />
                Insights
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Credit Overlap Donut Chart */}
                <Card className="card-hover" data-testid="card-credit-overlap">
                  <CardHeader>
                    <CardTitle className="text-lg">Credit Transfer Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={creditChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {creditChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-4 text-center">
                      <p className="text-2xl font-bold gradient-text">
                        {analysisResult.creditAnalysis.transferEfficiency}%
                      </p>
                      <p className="text-sm text-muted-foreground">Transfer Efficiency</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Requirements Progress Chart */}
                <Card className="card-hover" data-testid="card-requirements-progress">
                  <CardHeader>
                    <CardTitle className="text-lg">Requirements Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={requirementProgressData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="category" angle={-45} textAnchor="end" height={80} />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="completed" stackId="a" fill="hsl(var(--chart-2))" name="Completed" />
                          <Bar dataKey="remaining" stackId="a" fill="hsl(var(--chart-5))" name="Remaining" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Credits Tab */}
            <TabsContent value="credits" className="space-y-6">
              <Card className="card-hover" data-testid="card-credit-details">
                <CardHeader>
                  <CardTitle className="text-lg">Credit Transfer Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96 w-full">
                    <div className="space-y-3">
                      {analysisResult.creditAnalysis.overlaps.map((overlap, index) => (
                        <div 
                          key={index} 
                          className="flex items-center justify-between p-3 rounded-lg border hover-elevate"
                          data-testid={`credit-overlap-${index}`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{overlap.courseCode}</span>
                              <Badge 
                                variant={overlap.transferable ? "default" : "destructive"}
                                className="text-xs"
                              >
                                {overlap.transferable ? "Transferable" : "Non-transferable"}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{overlap.courseTitle}</p>
                            {!overlap.transferable && overlap.reason && (
                              <p className="text-xs text-destructive">{overlap.reason}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{overlap.creditHours} credits</p>
                            <p className="text-xs text-muted-foreground">
                              {overlap.currentRequirementCategory} → {overlap.targetRequirementCategory}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Timeline Tab */}
            <TabsContent value="timeline" className="space-y-6">
              {analysisResult.timelineImpact && (
                <Card className="card-hover" data-testid="card-timeline-impact">
                  <CardHeader>
                    <CardTitle className="text-lg">Timeline Impact</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                      <div className="space-y-2">
                        <p className="text-3xl font-bold text-chart-3">
                          {analysisResult.timelineImpact.additionalSemesters}
                        </p>
                        <p className="text-sm text-muted-foreground">Additional Semesters</p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-3xl font-bold text-chart-5">
                          {analysisResult.timelineImpact.additionalCredits}
                        </p>
                        <p className="text-sm text-muted-foreground">Additional Credits</p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-3xl font-bold gradient-text">
                          {analysisResult.timelineImpact.feasibilityScore}
                        </p>
                        <p className="text-sm text-muted-foreground">Feasibility Score</p>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Current Graduation</span>
                        <Badge variant="outline">
                          {analysisResult.timelineImpact.currentGraduation}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-center">
                        <ArrowRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">New Graduation</span>
                        <Badge variant="secondary">
                          {analysisResult.timelineImpact.targetGraduation}
                        </Badge>
                      </div>
                    </div>

                    <Alert className={`border-l-4 ${
                      analysisResult.timelineImpact.recommendedPath === "feasible" ? "border-l-green-500" :
                      analysisResult.timelineImpact.recommendedPath === "challenging" ? "border-l-yellow-500" :
                      "border-l-red-500"
                    }`}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Recommendation:</strong> This path is considered{" "}
                        <span className="font-semibold">
                          {analysisResult.timelineImpact.recommendedPath.replace("_", " ")}
                        </span>
                        {analysisResult.timelineImpact.recommendedPath === "requires_summer" && 
                          ". Consider taking summer courses to minimize delay."
                        }
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Insights Tab */}
            <TabsContent value="insights" className="space-y-6">
              {analysisResult.insights && (
                <div className="space-y-4">
                  {analysisResult.insights.map((insight, index) => (
                    <Card 
                      key={index} 
                      className="card-hover" 
                      data-testid={`insight-${index}`}
                    >
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                          <div className={`p-2 rounded-lg ${
                            insight.impact === "high" ? "bg-red-100 text-red-600" :
                            insight.impact === "medium" ? "bg-yellow-100 text-yellow-600" :
                            "bg-green-100 text-green-600"
                          }`}>
                            {insight.type === "gap" && <AlertTriangle className="h-5 w-5" />}
                            {insight.type === "opportunity" && <Zap className="h-5 w-5" />}
                            {insight.type === "timeline" && <Clock className="h-5 w-5" />}
                            {insight.type === "prerequisite" && <BookOpen className="h-5 w-5" />}
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{insight.title}</h3>
                              <Badge 
                                variant={
                                  insight.impact === "high" ? "destructive" :
                                  insight.impact === "medium" ? "secondary" : "default"
                                }
                                className="text-xs"
                              >
                                {insight.impact} impact
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {insight.description}
                            </p>
                            <div className="flex items-center gap-4 text-xs">
                              <span className="flex items-center gap-1">
                                <Target className="h-3 w-3" />
                                {insight.actionRequired}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {insight.estimatedEffort} effort
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Empty State */}
      {!analysisResult && !whatIfMutation.isPending && (
        <Card className="card-hover glass-effect text-center py-12 slide-up" style={{animationDelay: "600ms"}}>
          <CardContent>
            <div className="space-y-4">
              <div className="p-6 rounded-full bg-gradient-to-r from-purple-500/10 to-cyan-400/10 w-fit mx-auto">
                <Calculator className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Ready to Explore?</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Select your target program and run the analysis to see how your current progress transfers.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}