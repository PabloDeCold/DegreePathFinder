import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Brain, TrendingUp, Clock, AlertTriangle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { SmartCourseRecommendation } from "@shared/schema";

interface SmartRecommendationsSectionProps {
  studentId: string;
  student: any;
  progress: any;
  requirements: any;
}

export function SmartRecommendationsSection({
  studentId,
  student,
  progress,
  requirements,
}: SmartRecommendationsSectionProps) {
  const { toast } = useToast();
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Get smart recommendations from AI
  const smartRecommendationsMutation = useMutation({
    mutationFn: async () => {
      // Prepare context for AI recommendations
      const completedCourses = (progress && typeof progress === 'object' && 'completedCourses' in progress) 
        ? (progress.completedCourses as any[])?.map((c: any) => c.courseCode) || []
        : [];
      const remainingRequirements = (requirements && typeof requirements === 'object' && 'categories' in requirements)
        ? (requirements.categories as any[])?.flatMap((cat: any) => 
            cat.remainingCourses?.map((c: any) => c.courseCode) || []
          ) || []
        : [];

      return apiRequest("/api/ai/smart-recommendations", "POST", {
        studentId,
        context: {
          major: (student && typeof student === 'object' && 'major' in student) ? student.major : "Undeclared",
          degreeLevel: (student && typeof student === 'object' && 'degreeLevel' in student) ? student.degreeLevel : "undergraduate",
          completedCourses,
          remainingRequirements,
          gpa: (progress && typeof progress === 'object' && 'gpa' in progress) ? progress.gpa : undefined,
          preferredSemester: "Next available",
          maxCourses: 6
        }
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to get AI recommendations",
        description: error.message || "Please try again later",
        variant: "destructive",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai/smart-recommendations'] });
    },
  });

  const recommendations = (smartRecommendationsMutation.data as unknown as { recommendations: SmartCourseRecommendation[] })?.recommendations || [];

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel.toLowerCase()) {
      case 'low': return 'bg-green-500/20 text-green-700 dark:text-green-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400';  
      case 'high': return 'bg-red-500/20 text-red-700 dark:text-red-400';
      default: return 'bg-gray-500/20 text-gray-700 dark:text-gray-400';
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel.toLowerCase()) {
      case 'low': return <CheckCircle className="w-3 h-3" />;
      case 'medium': return <Clock className="w-3 h-3" />;
      case 'high': return <AlertTriangle className="w-3 h-3" />;
      default: return <CheckCircle className="w-3 h-3" />;
    }
  };

  return (
    <Card data-testid="card-smart-recommendations">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            AI Smart Recommendations
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => smartRecommendationsMutation.mutate()}
            disabled={smartRecommendationsMutation.isPending}
            data-testid="button-get-recommendations"
          >
            {smartRecommendationsMutation.isPending ? "Analyzing..." : "Get Recommendations"}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground">
          AI-powered course recommendations based on your academic progress, major requirements, and success probability analysis.
        </div>

        {smartRecommendationsMutation.isPending && (
          <div className="space-y-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-16 w-full" />
              </div>
            ))}
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="space-y-4">
            {recommendations.slice(0, isExpanded ? recommendations.length : 3).map((rec: SmartCourseRecommendation, index: number) => (
              <Card key={index} className="relative" data-testid={`recommendation-${index}`}>
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    {/* Course Header */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h4 className="font-semibold text-lg">{rec.courseCode} - {rec.courseName}</h4>
                        <Badge 
                          variant={rec.priority === 'high' ? 'default' : rec.priority === 'medium' ? 'secondary' : 'outline'}
                          className="w-fit"
                        >
                          {rec.priority} priority
                        </Badge>
                      </div>
                      
                      {/* Risk Assessment */}
                      <HoverCard>
                        <HoverCardTrigger asChild>
                          <Badge 
                            className={`cursor-help gap-1 ${getRiskColor(rec.riskLevel)}`}
                            data-testid={`risk-indicator-${index}`}
                          >
                            {getRiskIcon(rec.riskLevel)}
                            {rec.riskLevel} risk
                          </Badge>
                        </HoverCardTrigger>
                        <HoverCardContent className="w-80">
                          <div className="space-y-2">
                            <div className="font-semibold">Success Assessment</div>
                            <div className="flex items-center gap-2">
                              <TrendingUp className="w-4 h-4 text-green-600" />
                              <span className="text-sm">Success Probability: {rec.successProbability}%</span>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Difficulty Score: {rec.difficultyScore}/10 • {rec.workloadEstimate} workload
                            </div>
                            {rec.studyTimeEstimate && (
                              <div className="text-sm text-muted-foreground">
                                Estimated study time: {rec.studyTimeEstimate} hours/week
                              </div>
                            )}
                          </div>
                        </HoverCardContent>
                      </HoverCard>
                    </div>

                    {/* Recommendation Reason */}
                    <div className="text-sm">{rec.reason}</div>
                    
                    {/* Career Relevance */}
                    {rec.careerRelevance && (
                      <div className="text-sm text-muted-foreground">
                        <strong>Career Impact:</strong> {rec.careerRelevance}
                      </div>
                    )}

                    {/* Prerequisites */}
                    {rec.prerequisites && rec.prerequisites.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium">Prerequisites:</span>
                        {rec.prerequisites.map((prereq, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {prereq}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Preparation Advice */}
                    {rec.preparationAdvice && rec.preparationAdvice.length > 0 && (
                      <details className="text-sm">
                        <summary className="cursor-pointer font-medium text-primary">
                          Preparation Tips
                        </summary>
                        <ul className="mt-2 pl-4 list-disc space-y-1">
                          {rec.preparationAdvice.map((tip, idx) => (
                            <li key={idx} className="text-muted-foreground">{tip}</li>
                          ))}
                        </ul>
                      </details>
                    )}

                    {/* Optimal Timing */}
                    {rec.optimalSemester && (
                      <div className="text-xs text-muted-foreground">
                        Recommended for: {rec.optimalSemester}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}

            {recommendations.length > 3 && (
              <Button 
                variant="ghost" 
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full"
                data-testid="button-expand-recommendations"
              >
                {isExpanded ? "Show Less" : `Show ${recommendations.length - 3} More Recommendations`}
              </Button>
            )}
          </div>
        )}

        {smartRecommendationsMutation.isError && (
          <div className="text-center py-8">
            <div className="text-muted-foreground text-sm">
              Failed to load AI recommendations. Please try again.
            </div>
          </div>
        )}

        {!smartRecommendationsMutation.isPending && recommendations.length === 0 && !smartRecommendationsMutation.isError && (
          <div className="text-center py-8">
            <div className="text-muted-foreground text-sm">
              Click "Get Recommendations" to receive AI-powered course suggestions tailored to your academic progress.
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}