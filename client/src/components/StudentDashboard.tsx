import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { GraduationCap, BookOpen, Clock, TrendingUp, AlertCircle } from "lucide-react";
import type { Student, StudentProgress } from "@shared/schema";

interface StudentDashboardProps {
  student: Student;
  progress?: StudentProgress;
  onViewRequirements: () => void;
  onViewTranscript: () => void;
  onGenerateAudit: () => void;
  isLoading?: boolean;
  error?: Error | null;
}

export default function StudentDashboard({ 
  student, 
  progress, 
  onViewRequirements, 
  onViewTranscript, 
  onGenerateAudit,
  isLoading = false,
  error = null
}: StudentDashboardProps) {
  // Comprehensive data validation and safe calculations
  const validateProgress = (data: any): StudentProgress | null => {
    if (!data || typeof data !== 'object') return null;
    
    // Safely extract numeric fields with null/undefined checks
    const creditsEarned = data.totalCreditsEarned != null ? Number(data.totalCreditsEarned) : 0;
    const creditsRequired = data.totalCreditsRequired != null ? Number(data.totalCreditsRequired) : 120;
    
    // Only warn if data exists but is invalid (not during loading states)
    if (data.totalCreditsEarned != null && data.totalCreditsRequired != null) {
      if (isNaN(creditsEarned) || isNaN(creditsRequired) || creditsRequired <= 0) {
        console.warn('Invalid credit data in student progress:', {
          originalEarned: data.totalCreditsEarned,
          originalRequired: data.totalCreditsRequired,
          parsedEarned: creditsEarned,
          parsedRequired: creditsRequired
        });
      }
    }
    
    return {
      ...data,
      totalCreditsEarned: creditsEarned,
      totalCreditsRequired: creditsRequired,
      totalCreditsInProgress: data.totalCreditsInProgress != null ? Number(data.totalCreditsInProgress) : 0,
      gpa: data.gpa != null ? Number(data.gpa) : 0,
      requirementProgress: data.requirementProgress || {},
      estimatedGraduation: data.estimatedGraduation || "Not calculated"
    };
  };

  const safeProgress = validateProgress(progress);
  const totalCreditsEarned = safeProgress?.totalCreditsEarned ?? 0;
  const totalCreditsRequired = safeProgress?.totalCreditsRequired ?? 120;
  const gpa = safeProgress?.gpa ?? 0;
  const estimatedGraduation = safeProgress?.estimatedGraduation || "Not calculated";
  const requirementProgress = safeProgress?.requirementProgress || {};

  const completionPercentage = totalCreditsRequired > 0 
    ? Math.round((totalCreditsEarned / totalCreditsRequired) * 100) 
    : 0;
  const remainingCredits = Math.max(0, totalCreditsRequired - totalCreditsEarned);

  // Loading state
  if (isLoading) {
    return <StudentDashboardSkeleton />;
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Unable to load student progress data: {error.message}
          </AlertDescription>
        </Alert>
        <div className="flex justify-center">
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  // Data validation warnings
  if (!student) {
    return (
      <div className="space-y-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Student information is not available. Please check your authentication or contact support.
          </AlertDescription>
        </Alert>
        <div className="flex justify-center">
          <Button onClick={() => window.location.reload()}>
            Reload Page
          </Button>
        </div>
      </div>
    );
  }

  if (!safeProgress && !isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-student-name">
              {student.firstName} {student.lastName}
            </h1>
            <p className="text-muted-foreground font-medium" data-testid="text-degree-info">
              {student.degreeLevel} in {student.major} • ID: {student.studentId}
            </p>
          </div>
          <Badge variant={student.academicStatus === "active" ? "default" : "secondary"} className="font-semibold" data-testid="badge-status">
            {student.academicStatus.charAt(0).toUpperCase() + student.academicStatus.slice(1)}
          </Badge>
        </div>
        
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Academic progress data is not yet available. This typically happens for new students or when transcripts are being processed.
          </AlertDescription>
        </Alert>
        
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                To see your academic progress, please complete one of the following actions:
              </p>
              <div className="flex flex-wrap gap-3">
                <Button onClick={onViewTranscript} data-testid="button-upload-transcript">
                  Upload Transcript
                </Button>
                <Button variant="outline" onClick={onViewRequirements} data-testid="button-view-requirements">
                  View Degree Requirements
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 slide-up">
      {/* Header */}
      <div className="flex items-center justify-between slide-up">
        <div>
          <h1 className="text-3xl font-bold gradient-text bounce-gentle" data-testid="text-student-name">
            {student.firstName} {student.lastName}
          </h1>
          <p className="text-muted-foreground font-medium" data-testid="text-degree-info">
            {student.degreeLevel} in {student.major} • ID: {student.studentId}
          </p>
        </div>
        <Badge variant={student.academicStatus === "active" ? "default" : "secondary"} className="pulse-glow font-semibold" data-testid="badge-status">
          {student.academicStatus.charAt(0).toUpperCase() + student.academicStatus.slice(1)}
        </Badge>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card data-testid="card-overall-progress" className="card-hover gradient-bg border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold text-white">Overall Progress</CardTitle>
            <GraduationCap className="h-5 w-5 text-white/80" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-white bounce-gentle" data-testid="text-completion-percentage">
              {completionPercentage}%
            </div>
            <Progress value={completionPercentage} className="mt-3 progress-glow" />
            <p className="text-xs text-white/80 mt-2 font-medium">
              <span className="font-mono">{totalCreditsEarned}</span> of <span className="font-mono">{totalCreditsRequired}</span> credits
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-remaining-credits" className="card-hover hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold">Remaining Credits</CardTitle>
            <BookOpen className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-primary bounce-gentle" data-testid="text-remaining-credits">
              {remainingCredits}
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              Credits needed to graduate
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-current-gpa" className="card-hover hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold">Current GPA</CardTitle>
            <TrendingUp className="h-5 w-5 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-chart-2 bounce-gentle" data-testid="text-gpa">
              {gpa > 0 ? gpa.toFixed(2) : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              {gpa > 0 ? "Cumulative GPA" : "GPA not calculated"}
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-graduation-date" className="card-hover hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold">Expected Graduation</CardTitle>
            <Clock className="h-5 w-5 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-3 bounce-gentle" data-testid="text-graduation-date">
              {estimatedGraduation}
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              Estimated completion
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Requirement Progress */}
      <Card data-testid="card-requirement-progress" className="card-hover hover-elevate">
        <CardHeader>
          <CardTitle className="text-xl font-bold gradient-text">Degree Requirements Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.keys(requirementProgress).length > 0 ? (
              Object.entries(requirementProgress).map(([key, req], index) => {
                const safeReq = req || { required: 0, completed: 0 };
                const progressPercent = safeReq.required > 0 ? Math.round((safeReq.completed / safeReq.required) * 100) : 0;
                const categoryName = key.split('-')[1] || key;
                
                return (
                  <div key={key} className="space-y-2 slide-up hover-elevate p-3 rounded-lg" style={{animationDelay: `${index * 100}ms`}} data-testid={`requirement-${key}`}>
                    <div className="flex justify-between text-sm">
                      <span className="font-bold">{categoryName}</span>
                      <span className="text-muted-foreground font-medium font-mono">
                        {safeReq.completed || 0}/{safeReq.required || 0} credits
                      </span>
                    </div>
                    <Progress value={progressPercent} className="progress-glow" />
                  </div>
                );
              })
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <div className="space-y-3">
                  <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                    <BookOpen className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="font-medium">No requirement progress available</p>
                    <p className="text-sm mt-1">Progress will appear once courses are completed and processed.</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={onViewRequirements} className="mt-4">
                    View Requirements
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card data-testid="card-quick-actions" className="card-hover glass-effect">
        <CardHeader>
          <CardTitle className="text-xl font-bold gradient-text">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button 
              onClick={onViewRequirements} 
              className="font-semibold pulse-glow"
              data-testid="button-view-requirements"
            >
              View Degree Requirements
            </Button>
            <Button 
              variant="outline" 
              className="font-semibold"
              onClick={onViewTranscript}
              data-testid="button-view-transcript"
            >
              View Transcript
            </Button>
            <Button 
              variant="outline" 
              onClick={onGenerateAudit}
              data-testid="button-generate-audit"
            >
              Generate Audit Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Loading skeleton component
function StudentDashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-6 w-16" />
      </div>

      {/* Progress Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="card-hover">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-5" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-3" />
              <Skeleton className="h-2 w-full mb-2" />
              <Skeleton className="h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Requirements Skeleton */}
      <Card className="card-hover">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2 p-3">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-2 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions Skeleton */}
      <Card className="card-hover">
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-40" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}