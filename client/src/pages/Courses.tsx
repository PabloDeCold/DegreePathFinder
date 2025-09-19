import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CourseTable from "@/components/CourseTable";
import { AiGuidance } from "@/components/AiGuidance";
import { SmartRecommendationsSection } from "@/components/SmartRecommendationsSection";
import { CourseSequencingSection } from "@/components/CourseSequencingSection";
import { Badge } from "@/components/ui/badge";
import { Bot, BookOpen, Target, Lightbulb } from "lucide-react";
import type { Course, StudentEnrollment } from "@shared/schema";
import { getAuthContext } from "@/lib/queryClient";

export default function Courses() {
  // SECURITY: Use authenticated student ID instead of hardcoded value (memoized to prevent infinite loops)
  const authContext = useMemo(() => getAuthContext(), []);
  const studentId = useMemo(() => authContext?.studentId || "", [authContext]);

  // Remove basic courses fetch - CourseTable now handles its own data fetching with advanced search

  // Fetch student data for AI context
  const { data: student } = useQuery({
    queryKey: ["/api/students", studentId],
  });

  // Fetch student progress for recommendations
  const { data: progress } = useQuery({
    queryKey: ["/api/students", studentId, "progress"],
  });

  // Fetch remaining requirements for recommendations
  const { data: requirements } = useQuery({
    queryKey: ["/api/students", studentId, "remaining-requirements"],
  });

  // Fetch student enrollments from API
  const { data: enrollments = [] } = useQuery<StudentEnrollment[]>({
    queryKey: ["/api/students", studentId, "enrollments"],
  });

  const handleAddCourse = (course: Course) => {
    console.log('Add course triggered:', course.courseCode);
  };

  // Prepare data for AI recommendations
  const completedCourses = (progress && typeof progress === 'object' && 'completedCourses' in progress) 
    ? (progress.completedCourses as any[])?.map((c: any) => c.courseCode) || []
    : [];
  const remainingRequirements = (requirements && typeof requirements === 'object' && 'categories' in requirements)
    ? (requirements.categories as any[])?.flatMap((cat: any) => 
        cat.remainingCourses?.map((c: any) => c.courseCode) || []
      ) || []
    : [];

  // Remove page-level loading state - CourseTable handles its own loading

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="page-courses">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Course Catalog</h1>
          <p className="text-muted-foreground">
            Advanced search with smart autocomplete, filtering, and AI-powered recommendations
          </p>
        </div>
        <Badge variant="secondary" className="gap-1">
          <Bot className="w-3 h-3" />
          AI Enhanced
        </Badge>
      </div>

      <Tabs defaultValue="catalog" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="catalog" className="gap-2" data-testid="tab-catalog">
            <BookOpen className="w-4 h-4" />
            Course Catalog
          </TabsTrigger>
          <TabsTrigger value="recommendations" className="gap-2" data-testid="tab-recommendations">
            <Target className="w-4 h-4" />
            AI Recommendations
          </TabsTrigger>
          <TabsTrigger value="guidance" className="gap-2" data-testid="tab-guidance">
            <Lightbulb className="w-4 h-4" />
            Course Guidance
          </TabsTrigger>
        </TabsList>

        {/* Course Catalog Tab */}
        <TabsContent value="catalog" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Available Courses
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <CourseTable 
                enrollments={enrollments}
                onAddCourse={handleAddCourse}
                showActions={true}
                enableAdvancedSearch={true}
                studentId={studentId}
                student={student}
                progress={progress}
                requirements={requirements}
                completedCourses={completedCourses}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-4">
          <div className="grid grid-cols-1 gap-6">
            {/* Smart Course Recommendations */}
            <SmartRecommendationsSection 
              studentId={studentId}
              student={student}
              progress={progress}
              requirements={requirements}
            />
            
            {/* Course Sequencing Intelligence */}
            <CourseSequencingSection
              studentId={studentId}
              student={student}
              progress={progress}
              requirements={requirements}
            />
            
            {/* Course Planning Help */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-primary" />
                  Course Planning Assistant
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Get AI help with course sequencing and scheduling decisions.
                  </p>
                  
                  <AiGuidance 
                    studentId={studentId}
                    variant="embedded"
                    initialQuestion="How should I plan my course schedule for optimal progress?"
                    context={(student && typeof student === 'object' && 'major' in student && 'degreeLevel' in student) ? {
                      major: student.major as string,
                      degreeLevel: student.degreeLevel as string,
                      currentCourses: []
                    } : undefined}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Course Questions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Course Planning Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  "Which courses should I prioritize this semester?",
                  "What electives best complement my major?", 
                  "How do I balance difficult and easy courses?",
                  "Which courses prepare me for graduate school?",
                  "What courses boost my career prospects?",
                  "How should I handle prerequisite chains?"
                ].map((question, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      // Switch to guidance tab and populate question
                      const guidanceTab = document.querySelector('[data-testid="tab-guidance"]') as HTMLElement;
                      guidanceTab?.click();
                      setTimeout(() => {
                        const input = document.querySelector('[data-testid="input-ai-chat"]') as HTMLInputElement;
                        if (input) {
                          input.value = question;
                          input.focus();
                        }
                      }, 100);
                    }}
                    className="p-3 text-sm text-left bg-muted/30 hover:bg-muted rounded-lg transition-colors hover-elevate"
                    data-testid={`button-course-question-${index}`}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Course Guidance Tab */}
        <TabsContent value="guidance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-primary" />
                AI Course Advisor
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-[500px]">
                <AiGuidance 
                  studentId={studentId}
                  variant="full"
                  initialQuestion="I need help choosing courses. Can you recommend courses based on my degree requirements and career goals?"
                  context={(student && typeof student === 'object' && 'major' in student && 'degreeLevel' in student) ? {
                    major: student.major as string,
                    degreeLevel: student.degreeLevel as string,
                    currentCourses: []
                  } : undefined}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}