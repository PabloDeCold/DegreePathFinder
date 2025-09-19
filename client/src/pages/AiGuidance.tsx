import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { AiGuidance } from "@/components/AiGuidance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bot, Brain, Target, Lightbulb, BookOpen, GraduationCap, TrendingUp, Users, Briefcase, MapPin, DollarSign } from "lucide-react";
import { queryClient, getAuthContext } from "@/lib/queryClient";

export default function AiGuidancePage() {
  // SECURITY: Use authenticated student ID instead of hardcoded value
  const authContext = useMemo(() => getAuthContext(), []);
  const studentId = useMemo(() => authContext?.studentId || "", [authContext]);

  // Fetch student data
  const { data: student } = useQuery({
    queryKey: ["/api/students", studentId],
  });

  // Fetch student progress
  const { data: progress } = useQuery({
    queryKey: ["/api/students", studentId, "progress"],
  });

  // Fetch remaining requirements
  const { data: requirements } = useQuery({
    queryKey: ["/api/students", studentId, "remaining-requirements"],
  });

  const studentContext = (student && typeof student === 'object' && 'major' in student && 'degreeLevel' in student) ? {
    major: student.major as string,
    degreeLevel: student.degreeLevel as string,
    currentCourses: [], // Would be derived from current enrollments
  } : undefined;

  const completedCourses = (progress && typeof progress === 'object' && 'completedCourses' in progress) 
    ? (progress.completedCourses as any[])?.map((c: any) => c.courseCode) || []
    : [];
  const remainingRequirements = (requirements && typeof requirements === 'object' && 'categories' in requirements)
    ? (requirements.categories as any[])?.flatMap((cat: any) => 
        cat.remainingCourses?.map((c: any) => c.courseCode) || []
      ) || []
    : [];

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="page-ai-guidance">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Bot className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold gradient-text">AI Academic Guidance</h1>
            <p className="text-muted-foreground">
              Get personalized academic advice powered by real-time data and AI insights
            </p>
          </div>
        </div>
        
        <div className="flex items-center justify-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Brain className="w-3 h-3" />
            Powered by Perplexity AI
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Lightbulb className="w-3 h-3" />
            Real-time insights
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      {student && progress && typeof student === 'object' && typeof progress === 'object' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <GraduationCap className="w-8 h-8 mx-auto mb-2 text-primary" />
              <div className="text-lg font-semibold">{(student && typeof student === 'object' && 'major' in student) ? student.major as string : 'Not Available'}</div>
              <div className="text-sm text-muted-foreground">{(student && typeof student === 'object' && 'degreeLevel' in student) ? student.degreeLevel as string : 'N/A'} Program</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <BookOpen className="w-8 h-8 mx-auto mb-2 text-primary" />
              <div className="text-lg font-semibold">{(progress && typeof progress === 'object' && 'totalCreditsEarned' in progress) ? (progress.totalCreditsEarned as number) || 0 : 0}</div>
              <div className="text-sm text-muted-foreground">Credits Completed</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <Target className="w-8 h-8 mx-auto mb-2 text-primary" />
              <div className="text-lg font-semibold">{(progress && typeof progress === 'object' && 'overallCompletionPercentage' in progress) ? Math.round((progress.overallCompletionPercentage as number) || 0) : 0}%</div>
              <div className="text-sm text-muted-foreground">Degree Progress</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs defaultValue="chat" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="chat" className="gap-2" data-testid="tab-chat">
            <Bot className="w-4 h-4" />
            AI Chat
          </TabsTrigger>
          <TabsTrigger value="courses" className="gap-2" data-testid="tab-courses">
            <Target className="w-4 h-4" />
            Course Recommendations
          </TabsTrigger>
          <TabsTrigger value="career" className="gap-2" data-testid="tab-career">
            <TrendingUp className="w-4 h-4" />
            Career Insights
          </TabsTrigger>
          <TabsTrigger value="resources" className="gap-2" data-testid="tab-resources">
            <Lightbulb className="w-4 h-4" />
            Study Resources
          </TabsTrigger>
        </TabsList>

        {/* AI Chat Tab */}
        <TabsContent value="chat" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <div className="h-[600px]">
                <AiGuidance 
                  studentId={studentId}
                  variant="full"
                  context={studentContext}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Course Recommendations Tab */}
        <TabsContent value="courses" className="space-y-4">
          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Prerequisite Planner
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Get AI-powered recommendations for course sequencing and prerequisite planning.
                  </p>
                  
                  <AiGuidance 
                    studentId={studentId}
                    variant="embedded"
                    initialQuestion="What prerequisites do I need for my upcoming courses?"
                    context={studentContext}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Course Planning Help */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Course Planning Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  "What electives best prepare me for my career?",
                  "How should I sequence my remaining courses?",
                  "What summer courses would help me graduate early?",
                  "Which courses will challenge me appropriately?",
                  "What courses align with current industry demands?",
                  "How can I balance my course load each semester?"
                ].map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="h-auto p-3 text-left justify-start text-wrap"
                    onClick={() => {
                      // Switch to chat tab and populate question
                      const chatTab = document.querySelector('[data-testid="tab-chat"]') as HTMLElement;
                      chatTab?.click();
                      setTimeout(() => {
                        const input = document.querySelector('[data-testid="input-ai-chat"]') as HTMLInputElement;
                        if (input) {
                          input.value = question;
                          input.focus();
                        }
                      }, 100);
                    }}
                    data-testid={`button-quick-question-${index}`}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Career Insights Tab */}
        <TabsContent value="career" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-primary" />
                  Career Path Explorer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Explore career opportunities and pathways in your field with AI-powered insights.
                  </p>
                  
                  <AiGuidance 
                    studentId={studentId}
                    variant="embedded"
                    initialQuestion="What career paths are available for my major and what do they typically involve?"
                    context={studentContext}
                  />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Industry & Market Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Get real-time insights on job market trends, salary outlooks, and industry demands.
                  </p>
                  
                  <AiGuidance 
                    studentId={studentId}
                    variant="embedded"
                    initialQuestion="What are the current job market trends and salary expectations for my field?"
                    context={studentContext}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  Professional Development
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Build essential skills and credentials for career success.
                  </p>
                  
                  <AiGuidance 
                    studentId={studentId}
                    variant="embedded"
                    initialQuestion="What skills and certifications should I develop to advance my career prospects?"
                    context={studentContext}
                  />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Networking & Opportunities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Discover networking strategies, internship opportunities, and industry connections.
                  </p>
                  
                  <AiGuidance 
                    studentId={studentId}
                    variant="embedded"
                    initialQuestion="How can I build professional networks and find relevant internship opportunities?"
                    context={studentContext}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Career Planning Questions */}
          <Card>
            <CardHeader>
              <CardTitle>Career Planning Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  "What career opportunities are available in my field?",
                  "What skills are most in-demand for my major?",
                  "How can I build a competitive professional portfolio?",
                  "What internships align with my career goals?",
                  "What's the salary outlook for my degree path?",
                  "How do I transition between related career fields?",
                  "What professional certifications should I pursue?",
                  "How can I gain experience while still in school?",
                  "What entry-level positions should I target?"
                ].map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="h-auto p-3 text-left justify-start text-wrap"
                    onClick={() => {
                      // Switch to chat tab and populate question
                      const chatTab = document.querySelector('[data-testid="tab-chat"]') as HTMLElement;
                      chatTab?.click();
                      setTimeout(() => {
                        const input = document.querySelector('[data-testid="input-ai-chat"]') as HTMLInputElement;
                        if (input) {
                          input.value = question;
                          input.focus();
                        }
                      }, 100);
                    }}
                    data-testid={`button-career-question-${index}`}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Industry Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                Salary & Industry Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Get up-to-date information about compensation trends, industry growth, and career progression opportunities.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className="text-sm font-medium">Market Trends</div>
                    <div className="text-xs text-muted-foreground">Industry growth analysis</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <DollarSign className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className="text-sm font-medium">Salary Insights</div>
                    <div className="text-xs text-muted-foreground">Compensation benchmarks</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <Briefcase className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className="text-sm font-medium">Career Paths</div>
                    <div className="text-xs text-muted-foreground">Progression opportunities</div>
                  </div>
                </div>

                <AiGuidance 
                  studentId={studentId}
                  variant="embedded"
                  initialQuestion="What are the current salary ranges and career progression opportunities in my field?"
                  context={studentContext}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Study Resources Tab */}
        <TabsContent value="resources" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-primary" />
                  Study Strategies
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Get personalized study strategies and academic success tips.
                  </p>
                  
                  <AiGuidance 
                    studentId={studentId}
                    variant="embedded"
                    initialQuestion="What study strategies work best for my major and learning style?"
                    context={studentContext}
                  />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-primary" />
                  Academic Resources
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Discover resources, tools, and support services to enhance your academic journey.
                  </p>
                  
                  <AiGuidance 
                    studentId={studentId}
                    variant="embedded"
                    initialQuestion="What academic resources and support services are available for my success?"
                    context={studentContext}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Academic Success Questions */}
          <Card>
            <CardHeader>
              <CardTitle>Academic Success Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  "How can I improve my GPA this semester?",
                  "What time management strategies work best?",
                  "How do I prepare for comprehensive exams?",
                  "What research opportunities should I pursue?",
                  "How can I get the most from office hours?",
                  "What academic support services are available?"
                ].map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="h-auto p-3 text-left justify-start text-wrap"
                    onClick={() => {
                      // Switch to chat tab and populate question
                      const chatTab = document.querySelector('[data-testid="tab-chat"]') as HTMLElement;
                      chatTab?.click();
                      setTimeout(() => {
                        const input = document.querySelector('[data-testid="input-ai-chat"]') as HTMLInputElement;
                        if (input) {
                          input.value = question;
                          input.focus();
                        }
                      }, 100);
                    }}
                    data-testid={`button-academic-question-${index}`}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}