import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import { TrendingUp, TrendingDown, Minus, Brain, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { CourseRiskAssessment, Course } from "@shared/schema";

interface RiskAssessmentIndicatorProps {
  course: Course;
  studentId: string;
  student?: any;
  progress?: any;
}

export function RiskAssessmentIndicator({ 
  course, 
  studentId, 
  student, 
  progress 
}: RiskAssessmentIndicatorProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  // Get risk assessment from AI
  const riskAssessmentMutation = useMutation({
    mutationFn: async () => {
      const completedCourses = (progress && typeof progress === 'object' && 'completedCourses' in progress) 
        ? (progress.completedCourses as any[])?.map((c: any) => c.courseCode) || []
        : [];

      return apiRequest("POST", "/api/ai/risk-assessment", {
        studentId,
        courseId: course.id,
        context: {
          major: (student && typeof student === 'object' && 'major' in student) ? student.major : "Undeclared",
          degreeLevel: (student && typeof student === 'object' && 'degreeLevel' in student) ? student.degreeLevel : "undergraduate", 
          completedCourses,
          gpa: (progress && typeof progress === 'object' && 'gpa' in progress) ? progress.gpa : undefined,
          studyHoursPerWeek: 20, // Default estimate
        }
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to get risk assessment",
        description: error.message || "Please try again later",
        variant: "destructive",
      });
    },
  });

  const riskData = (riskAssessmentMutation.data as unknown as { riskAssessment: CourseRiskAssessment })?.riskAssessment;

  const getRiskColor = (riskLevel?: string) => {
    switch (riskLevel?.toLowerCase()) {
      case 'low': return 'bg-green-500/20 text-green-700 dark:text-green-400 border-green-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border-yellow-500/30';  
      case 'high': return 'bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-700 dark:text-gray-400 border-gray-500/30';
    }
  };

  const getRiskIcon = (riskLevel?: string) => {
    switch (riskLevel?.toLowerCase()) {
      case 'low': return <CheckCircle2 className="w-3 h-3" />;
      case 'medium': return <Clock className="w-3 h-3" />;
      case 'high': return <AlertTriangle className="w-3 h-3" />;
      default: return <Brain className="w-3 h-3" />;
    }
  };

  const getSuccessProbabilityIcon = (probability?: number) => {
    if (!probability) return <Minus className="w-4 h-4 text-muted-foreground" />;
    if (probability >= 80) return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (probability >= 60) return <Minus className="w-4 h-4 text-yellow-600" />;
    return <TrendingDown className="w-4 h-4 text-red-600" />;
  };

  // Auto-trigger assessment when hovered for the first time
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open && !riskAssessmentMutation.data && !riskAssessmentMutation.isPending) {
      riskAssessmentMutation.mutate();
    }
  };

  return (
    <HoverCard open={isOpen} onOpenChange={handleOpenChange}>
      <HoverCardTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs hover-elevate"
          data-testid={`risk-indicator-${course.courseCode}`}
        >
          <Brain className="w-3 h-3 mr-1" />
          AI Risk
        </Button>
      </HoverCardTrigger>
      <HoverCardContent className="w-96" data-testid={`risk-assessment-${course.courseCode}`}>
        <div className="space-y-4">
          {/* Header */}
          <div>
            <h4 className="font-semibold flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" />
              AI Risk Assessment: {course.courseCode}
            </h4>
            <p className="text-xs text-muted-foreground mt-1">
              Success prediction based on your academic profile
            </p>
          </div>

          {riskAssessmentMutation.isPending && (
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          )}

          {riskData && (
            <div className="space-y-4">
              {/* Risk Overview */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge className={`gap-1 ${getRiskColor(riskData.riskLevel)}`}>
                    {getRiskIcon(riskData.riskLevel)}
                    {riskData.riskLevel} risk
                  </Badge>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {getSuccessProbabilityIcon(riskData.successProbability)}
                  <span className="font-medium">{riskData.successProbability}% success</span>
                </div>
              </div>

              {/* Time Commitment */}
              {riskData.timeCommitment && (
                <div className="text-sm">
                  <span className="font-medium text-muted-foreground">Study Time:</span>{" "}
                  {riskData.timeCommitment} hours/week
                </div>
              )}

              {/* Risk Factors */}
              {riskData.riskFactors && riskData.riskFactors.length > 0 && (
                <div className="space-y-2">
                  <div className="font-medium text-sm">Risk Factors:</div>
                  <div className="space-y-1">
                    {riskData.riskFactors.slice(0, 3).map((factor, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-sm">
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                          factor.impact === 'high' ? 'bg-red-500' : 
                          factor.impact === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                        }`} />
                        <div className="space-y-1">
                          <div className="font-medium">{factor.factor}</div>
                          <div className="text-xs text-muted-foreground">{factor.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prerequisites Status */}
              {riskData.prerequisites && (
                <div className="space-y-2">
                  <div className="font-medium text-sm">Prerequisites:</div>
                  <div className="grid grid-cols-1 gap-1 text-xs">
                    {riskData.prerequisites.completed && riskData.prerequisites.completed.length > 0 && (
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-green-600" />
                        <span className="text-muted-foreground">Completed:</span>
                        <span>{riskData.prerequisites.completed.slice(0, 3).join(', ')}</span>
                      </div>
                    )}
                    {riskData.prerequisites.missing && riskData.prerequisites.missing.length > 0 && (
                      <div className="flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-red-600" />
                        <span className="text-muted-foreground">Missing:</span>
                        <span className="text-red-700 dark:text-red-400">{riskData.prerequisites.missing.slice(0, 2).join(', ')}</span>
                      </div>
                    )}
                    {riskData.prerequisites.weak && riskData.prerequisites.weak.length > 0 && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-yellow-600" />
                        <span className="text-muted-foreground">Needs Review:</span>
                        <span className="text-yellow-700 dark:text-yellow-400">{riskData.prerequisites.weak.slice(0, 2).join(', ')}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {riskData.mitigationStrategies && riskData.mitigationStrategies.length > 0 && (
                <div className="space-y-2">
                  <div className="font-medium text-sm">Recommendations:</div>
                  <ul className="text-sm space-y-1">
                    {riskData.mitigationStrategies.slice(0, 3).map((strategy, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <span className="text-muted-foreground">{strategy}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Study Tips */}
              {riskData.studyRecommendations && riskData.studyRecommendations.length > 0 && (
                <details className="text-sm">
                  <summary className="cursor-pointer font-medium text-primary">
                    Study Tips
                  </summary>
                  <ul className="mt-2 space-y-1 pl-4">
                    {riskData.studyRecommendations.slice(0, 3).map((tip, idx) => (
                      <li key={idx} className="text-muted-foreground list-disc">{tip}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          )}

          {riskAssessmentMutation.isError && (
            <div className="text-center py-4">
              <div className="text-sm text-muted-foreground">
                Failed to load risk assessment. Click to try again.
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => riskAssessmentMutation.mutate()}
                className="mt-2"
              >
                Retry
              </Button>
            </div>
          )}

          {!riskAssessmentMutation.data && !riskAssessmentMutation.isPending && !riskAssessmentMutation.isError && (
            <div className="text-center py-4">
              <div className="text-sm text-muted-foreground">
                Hover to get AI-powered risk assessment for this course.
              </div>
            </div>
          )}
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}