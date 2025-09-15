import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { GamificationEvent, Achievement } from "@shared/schema";

export interface GamificationEventResult {
  xpGained: number;
  achievementsUnlocked: Achievement[];
  leveledUp: boolean;
  newLevel?: number;
}

export interface UseGamificationOptions {
  studentId: string;
  onAchievementUnlocked?: (achievements: Achievement[]) => void;
  onCelebration?: () => void;
}

export function useGamification({ 
  studentId, 
  onAchievementUnlocked, 
  onCelebration 
}: UseGamificationOptions) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const triggerEvent = useMutation({
    mutationFn: async (event: Omit<GamificationEvent, 'studentId'>) => {
      const eventData: GamificationEvent = {
        ...event,
        studentId
      };
      
      const response = await apiRequest('POST', '/api/gamification/event', eventData);
      return response.json() as Promise<GamificationEventResult>;
    },
    onSuccess: (result) => {
      // Always invalidate related caches
      queryClient.invalidateQueries({ queryKey: ['/api/gamification', studentId] });
      queryClient.invalidateQueries({ queryKey: ['/api/achievements', studentId] });
      queryClient.invalidateQueries({ queryKey: ['/api/students', studentId, 'progress'] });
      
      // Handle achievements
      if (result.achievementsUnlocked && result.achievementsUnlocked.length > 0) {
        onAchievementUnlocked?.(result.achievementsUnlocked);
        onCelebration?.();
        
        toast({
          title: "Achievement Unlocked!",
          description: `You earned ${result.xpGained} XP and unlocked ${result.achievementsUnlocked.length} achievement(s)!`,
          duration: 5000,
        });
      } else if (result.xpGained > 0) {
        toast({
          title: "XP Earned!",
          description: `+${result.xpGained} XP earned!`,
          duration: 3000,
        });
      }

      // Handle level up
      if (result.leveledUp && result.newLevel) {
        toast({
          title: "Level Up!",
          description: `Congratulations! You reached level ${result.newLevel}!`,
          duration: 5000,
        });
        onCelebration?.();
      }
    },
    onError: (error) => {
      console.error('Gamification event failed:', error);
      toast({
        title: "Event Failed",
        description: "Failed to process gamification event. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Convenience methods for common events
  const triggerCourseCompleted = (courseId: string, grade?: string) => {
    return triggerEvent.mutate({
      type: 'course_completed',
      data: { courseId, grade }
    });
  };

  const triggerTranscriptUploaded = (transcriptData?: any) => {
    return triggerEvent.mutate({
      type: 'transcript_uploaded',
      data: transcriptData
    });
  };

  const triggerPlanCreated = (planData: { totalCredits: number; semestersPlanned: number }) => {
    return triggerEvent.mutate({
      type: 'plan_created',
      data: planData
    });
  };

  const triggerWhatIfAnalysis = (analysisData?: any) => {
    return triggerEvent.mutate({
      type: 'whatif_analysis',
      data: analysisData
    });
  };

  const triggerCreditsmilestone = (credits: number) => {
    return triggerEvent.mutate({
      type: 'credits_milestone',
      data: { credits }
    });
  };

  const triggerGpaMilestone = (gpa: number) => {
    return triggerEvent.mutate({
      type: 'gpa_milestone',
      data: { gpa }
    });
  };

  const triggerCategoryComplete = (category: string) => {
    return triggerEvent.mutate({
      type: 'category_complete',
      data: { category }
    });
  };

  const triggerStreakMilestone = (days: number) => {
    return triggerEvent.mutate({
      type: 'streak_milestone',
      data: { days }
    });
  };

  const triggerPerfectTerm = (semester: string, gpa: number) => {
    return triggerEvent.mutate({
      type: 'perfect_term',
      data: { semester, gpa }
    });
  };

  const triggerGraduation = () => {
    return triggerEvent.mutate({
      type: 'graduation',
      data: {}
    });
  };

  return {
    // Core mutation
    triggerEvent: triggerEvent.mutate,
    
    // Convenience methods
    triggerCourseCompleted,
    triggerTranscriptUploaded,
    triggerPlanCreated,
    triggerWhatIfAnalysis,
    triggerCreditsmilestone,
    triggerGpaMilestone,
    triggerCategoryComplete,
    triggerStreakMilestone,
    triggerPerfectTerm,
    triggerGraduation,
    
    // Status
    isPending: triggerEvent.isPending,
    error: triggerEvent.error,
  };
}