import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Calendar, BookOpen, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { CourseSequencePlan, SequencedSemester, SequencedCourse } from "@shared/schema";

interface CourseSequencingSectionProps {
  studentId: string;
  student: any;
  progress: any;
  requirements: any;
}

export function CourseSequencingSection({
  studentId,
  student,
  progress,
  requirements,
}: CourseSequencingSectionProps) {
  const { toast } = useToast();
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Generate course sequence from AI
  const courseSequenceMutation = useMutation({
    mutationFn: async () => {
      const completedCourses = (progress && typeof progress === 'object' && 'completedCourses' in progress) 
        ? (progress.completedCourses as any[])?.map((c: any) => c.courseCode) || []
        : [];
      const remainingCourses = (requirements && typeof requirements === 'object' && 'categories' in requirements)
        ? (requirements.categories as any[])?.flatMap((cat: any) => 
            cat.remainingCourses?.map((c: any) => c.courseCode) || []
          ) || []
        : [];

      return apiRequest("/api/ai/course-sequence", "POST", {
        studentId,
        context: {
          major: (student && typeof student === 'object' && 'major' in student) ? student.major : "Undeclared",
          degreeLevel: (student && typeof student === 'object' && 'degreeLevel' in student) ? student.degreeLevel : "undergraduate",
          completedCourses,
          remainingCourses,
          targetGraduation: "Spring 2026",
          maxCreditsPerSemester: 18,
          minCreditsPerSemester: 12,
          preferredSchedule: "balanced"
        }
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to generate course sequence",
        description: error.message || "Please try again later",
        variant: "destructive",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai/course-sequence'] });
    },
  });

  const sequencePlan = (courseSequenceMutation.data as unknown as { sequencePlan: CourseSequencePlan })?.sequencePlan;

  const getSeasonColor = (season: string) => {
    switch (season.toLowerCase()) {
      case 'fall': return 'bg-orange-500/20 text-orange-700 dark:text-orange-400';
      case 'spring': return 'bg-green-500/20 text-green-700 dark:text-green-400';  
      case 'summer': return 'bg-blue-500/20 text-blue-700 dark:text-blue-400';
      default: return 'bg-gray-500/20 text-gray-700 dark:text-gray-400';
    }
  };

  const getWorkloadColor = (workload: string) => {
    switch (workload.toLowerCase()) {
      case 'light': return 'bg-green-500/20 text-green-700 dark:text-green-400';
      case 'balanced': return 'bg-blue-500/20 text-blue-700 dark:text-blue-400';  
      case 'heavy': return 'bg-red-500/20 text-red-700 dark:text-red-400';
      default: return 'bg-gray-500/20 text-gray-700 dark:text-gray-400';
    }
  };

  return (
    <Card data-testid="card-course-sequencing">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Course Sequencing Intelligence
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => courseSequenceMutation.mutate()}
            disabled={courseSequenceMutation.isPending}
            data-testid="button-generate-sequence"
          >
            {courseSequenceMutation.isPending ? "Planning..." : "Generate Plan"}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground">
          AI-powered semester planning with optimal course sequencing, prerequisite mapping, and workload balancing.
        </div>

        {courseSequenceMutation.isPending && (
          <div className="space-y-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-20 w-full" />
              </div>
            ))}
          </div>
        )}

        {sequencePlan && (
          <div className="space-y-6">
            {/* Plan Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{sequencePlan.totalSemesters}</div>
                <div className="text-sm text-muted-foreground">Semesters</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{sequencePlan.averageCreditLoad}</div>
                <div className="text-sm text-muted-foreground">Avg Credits/Semester</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{sequencePlan.estimatedGraduation}</div>
                <div className="text-sm text-muted-foreground">Target Graduation</div>
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-4">
              <h4 className="font-semibold">Semester-by-Semester Plan</h4>
              
              <div className="space-y-4">
                {sequencePlan.semesters.slice(0, isExpanded ? sequencePlan.semesters.length : 4).map((semester: SequencedSemester, index: number) => (
                  <Card key={semester.id} className="relative" data-testid={`semester-${index}`}>
                    <CardContent className="pt-4">
                      <div className="space-y-3">
                        {/* Semester Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Badge className={getSeasonColor(semester.season)}>
                              {semester.term}
                            </Badge>
                            <div className="text-sm text-muted-foreground">
                              {semester.totalCredits} credits
                            </div>
                          </div>
                          <Badge className={getWorkloadColor(semester.workloadBalance || 'balanced')}>
                            {semester.workloadBalance || 'balanced'} workload
                          </Badge>
                        </div>

                        {/* Courses */}
                        <div className="grid gap-2">
                          {semester.courses.map((course: SequencedCourse, idx: number) => (
                            <div key={idx} className="flex items-center justify-between p-2 bg-muted/30 rounded border">
                              <div className="flex items-center gap-3">
                                <BookOpen className="w-4 h-4 text-muted-foreground" />
                                <div>
                                  <div className="font-medium text-sm">{course.courseCode} - {course.courseName}</div>
                                  {course.reason && (
                                    <div className="text-xs text-muted-foreground">{course.reason}</div>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">
                                  {course.credits} cr
                                </Badge>
                                {course.isRequired && (
                                  <Badge variant="secondary" className="text-xs">
                                    Required
                                  </Badge>
                                )}
                                <div className="text-xs text-muted-foreground">
                                  Difficulty: {course.difficultyScore}/10
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Semester Notes */}
                        {semester.notes && semester.notes.length > 0 && (
                          <div className="text-sm text-muted-foreground">
                            <strong>Notes:</strong> {semester.notes.join(', ')}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {sequencePlan.semesters.length > 4 && (
                <Button 
                  variant="ghost" 
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="w-full"
                  data-testid="button-expand-semesters"
                >
                  {isExpanded ? "Show Less" : `Show ${sequencePlan.semesters.length - 4} More Semesters`}
                </Button>
              )}
            </div>

            {/* Recommendations & Warnings */}
            {(sequencePlan.recommendations || sequencePlan.warnings) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sequencePlan.recommendations && sequencePlan.recommendations.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-medium text-sm">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      Recommendations
                    </div>
                    <ul className="text-sm space-y-1 pl-6">
                      {sequencePlan.recommendations.map((rec, idx) => (
                        <li key={idx} className="text-muted-foreground list-disc">{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {sequencePlan.warnings && sequencePlan.warnings.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-medium text-sm">
                      <AlertCircle className="w-4 h-4 text-yellow-600" />
                      Important Notes
                    </div>
                    <ul className="text-sm space-y-1 pl-6">
                      {sequencePlan.warnings.map((warning, idx) => (
                        <li key={idx} className="text-muted-foreground list-disc">{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {courseSequenceMutation.isError && (
          <div className="text-center py-8">
            <div className="text-muted-foreground text-sm">
              Failed to generate course sequence. Please try again.
            </div>
          </div>
        )}

        {!courseSequenceMutation.isPending && !sequencePlan && !courseSequenceMutation.isError && (
          <div className="text-center py-8">
            <div className="text-muted-foreground text-sm">
              Click "Generate Plan" to create an AI-optimized semester-by-semester course sequence.
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}