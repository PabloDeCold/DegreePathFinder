import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GraduationCap, BookOpen, Clock, TrendingUp } from "lucide-react";
import type { Student, StudentProgress } from "@shared/schema";

interface StudentDashboardProps {
  student: Student;
  progress: StudentProgress;
  onViewRequirements: () => void;
  onViewTranscript: () => void;
  onGenerateAudit: () => void;
}

export default function StudentDashboard({ 
  student, 
  progress, 
  onViewRequirements, 
  onViewTranscript, 
  onGenerateAudit 
}: StudentDashboardProps) {
  const completionPercentage = Math.round((progress.totalCreditsEarned / progress.totalCreditsRequired) * 100);
  const remainingCredits = progress.totalCreditsRequired - progress.totalCreditsEarned;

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
              <span className="font-mono">{progress.totalCreditsEarned}</span> of <span className="font-mono">{progress.totalCreditsRequired}</span> credits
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
              {progress.gpa.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              Academic standing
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
              {progress.estimatedGraduation}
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
            {Object.entries(progress.requirementProgress).map(([key, req], index) => {
              const progressPercent = req.required > 0 ? Math.round((req.completed / req.required) * 100) : 0;
              const categoryName = key.split('-')[1] || key;
              
              return (
                <div key={key} className="space-y-2 slide-up hover-elevate p-3 rounded-lg" style={{animationDelay: `${index * 100}ms`}} data-testid={`requirement-${key}`}>
                  <div className="flex justify-between text-sm">
                    <span className="font-bold">{categoryName}</span>
                    <span className="text-muted-foreground font-medium font-mono">
                      {req.completed}/{req.required} credits
                    </span>
                  </div>
                  <Progress value={progressPercent} className="progress-glow" />
                </div>
              );
            })}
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