import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getAuthContext } from "@/lib/queryClient";
import type { StudentProgress, DegreeRequirement } from "@shared/schema";

// Types for progress indicators
export interface ProgressIndicator {
  percentage: number;
  status: 'complete' | 'in-progress' | 'not-started' | 'needs-attention';
  badge?: string;
  alertCount?: number;
}

export interface NavigationProgress {
  degreeRequirements: ProgressIndicator;
  coursePlanning: ProgressIndicator;
  overallProgress: ProgressIndicator;
}

// Hook to fetch and calculate student progress
export function useStudentProgress() {
  const authContext = useMemo(() => getAuthContext(), []);
  const studentId = useMemo(() => authContext?.studentId, [authContext]);

  // Fetch student progress data
  const { data: studentProgress, isLoading, error } = useQuery<StudentProgress>({
    queryKey: ['/api/students', studentId, 'progress'],
    enabled: !!studentId,
  });

  // Fetch degree requirements to check completion status
  const { data: degreeRequirements } = useQuery<DegreeRequirement[]>({
    queryKey: ['/api/students', studentId, 'requirements'],
    enabled: !!studentId,
  });

  // Calculate navigation progress indicators with safe null checks
  const navigationProgress: NavigationProgress | null = studentProgress ? {
    // Overall degree completion progress
    overallProgress: {
      percentage: Math.round(((studentProgress.totalCreditsEarned || 0) / (studentProgress.totalCreditsRequired || 120)) * 100),
      status: (studentProgress.totalCreditsEarned || 0) >= (studentProgress.totalCreditsRequired || 120) ? 'complete' :
              (studentProgress.totalCreditsEarned || 0) > 0 ? 'in-progress' : 'not-started',
      badge: (studentProgress.totalCreditsEarned || 0) >= (studentProgress.totalCreditsRequired || 120) ? 'Complete' : undefined
    },
    
    // Degree requirements completion
    degreeRequirements: {
      percentage: calculateRequirementsProgress(studentProgress, degreeRequirements),
      status: getRequirementsStatus(studentProgress, degreeRequirements),
      badge: getRequirementsBadge(studentProgress, degreeRequirements),
      alertCount: getRequirementsAlerts(studentProgress, degreeRequirements)
    },
    
    // Course planning status 
    coursePlanning: {
      percentage: calculatePlanningProgress(studentProgress),
      status: getPlanningStatus(studentProgress),
      badge: getPlanningBadge(studentProgress),
      alertCount: getPlanningAlerts(studentProgress)
    }
  } : null;

  return {
    studentProgress,
    degreeRequirements,
    navigationProgress,
    isLoading,
    error,
    studentId
  };
}

// Helper functions to calculate progress indicators
function calculateRequirementsProgress(progress: StudentProgress, requirements?: DegreeRequirement[]): number {
  if (!requirements || requirements.length === 0) return 0;
  
  const completedRequirements = requirements.filter(req => {
    const required = req.creditHoursRequired || 0;
    const completed = getCompletedCreditsForRequirement(progress, req);
    return completed >= required;
  });
  
  return Math.round((completedRequirements.length / requirements.length) * 100);
}

function getRequirementsStatus(progress: StudentProgress, requirements?: DegreeRequirement[]): ProgressIndicator['status'] {
  if (!requirements || requirements.length === 0) return 'not-started';
  
  const completedCount = requirements.filter(req => {
    const required = req.creditHoursRequired || 0;
    const completed = getCompletedCreditsForRequirement(progress, req);
    return completed >= required;
  }).length;
  
  if (completedCount === requirements.length) return 'complete';
  if (completedCount > 0) return 'in-progress';
  return 'not-started';
}

function getRequirementsBadge(progress: StudentProgress, requirements?: DegreeRequirement[]): string | undefined {
  const status = getRequirementsStatus(progress, requirements);
  
  switch (status) {
    case 'complete': return 'Complete';
    case 'in-progress': return 'In Progress';
    case 'needs-attention': return 'Review';
    default: return undefined;
  }
}

function getRequirementsAlerts(progress: StudentProgress, requirements?: DegreeRequirement[]): number {
  if (!requirements) return 0;
  
  // Count requirements that need attention (missing courses, low GPA, etc.)
  const needsAttention = requirements.filter(req => {
    const required = req.creditHoursRequired || 0;
    const completed = getCompletedCreditsForRequirement(progress, req);
    const isComplete = completed >= required;
    
    // Alert if requirement is incomplete and student is in later semesters
    if (!isComplete && (progress.totalCreditsEarned || 0) > 60) {
      return true;
    }
    
    return false;
  });
  
  return needsAttention.length;
}

function calculatePlanningProgress(progress: StudentProgress): number {
  // Calculate planning progress based on credits earned vs. in progress with safe null checks
  const creditsEarned = progress.totalCreditsEarned || 0;
  const creditsInProgress = progress.totalCreditsInProgress || 0;
  const creditsRequired = progress.totalCreditsRequired || 120;
  const totalPlanned = creditsEarned + creditsInProgress;
  return Math.round((totalPlanned / creditsRequired) * 100);
}

function getPlanningStatus(progress: StudentProgress): ProgressIndicator['status'] {
  const creditsEarned = progress.totalCreditsEarned || 0;
  const creditsInProgress = progress.totalCreditsInProgress || 0;
  const creditsRequired = progress.totalCreditsRequired || 120;
  const totalPlanned = creditsEarned + creditsInProgress;
  const planningPercentage = (totalPlanned / creditsRequired) * 100;
  
  if (planningPercentage >= 100) return 'complete';
  if (planningPercentage >= 80) return 'in-progress';
  if (planningPercentage < 50) return 'needs-attention';
  return 'in-progress';
}

function getPlanningBadge(progress: StudentProgress): string | undefined {
  const status = getPlanningStatus(progress);
  
  switch (status) {
    case 'complete': return 'Planned';
    case 'in-progress': return 'Planning';
    case 'needs-attention': return 'Action Needed';
    default: return undefined;
  }
}

function getPlanningAlerts(progress: StudentProgress): number {
  let alerts = 0;
  
  // Alert if student has few credits planned for future terms with safe null checks
  const creditsEarned = progress.totalCreditsEarned || 0;
  const creditsInProgress = progress.totalCreditsInProgress || 0;
  const creditsRequired = progress.totalCreditsRequired || 120;
  const totalPlanned = creditsEarned + creditsInProgress;
  const remainingCredits = creditsRequired - creditsEarned;
  
  if (remainingCredits > 0 && creditsInProgress < 12) {
    alerts += 1; // Need to plan more courses
  }
  
  return alerts;
}

function getCompletedCreditsForRequirement(progress: StudentProgress, requirement: DegreeRequirement): number {
  // This is a simplified calculation - in a real implementation, 
  // this would analyze the student's completed courses against the requirement
  // For now, we'll estimate based on overall progress with safe null checks
  const creditsEarned = progress.totalCreditsEarned || 0;
  const creditsRequired = progress.totalCreditsRequired || 120;
  const progressRatio = creditsEarned / creditsRequired;
  return Math.round((requirement.creditHoursRequired || 0) * progressRatio);
}