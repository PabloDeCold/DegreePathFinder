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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-student-name">
            {student.firstName} {student.lastName}
          </h1>
          <p className="text-muted-foreground" data-testid="text-degree-info">
            {student.degreeLevel} in {student.major} • ID: {student.studentId}
          </p>
        </div>
        <Badge variant={student.academicStatus === "active" ? "default" : "secondary"} data-testid="badge-status">
          {student.academicStatus.charAt(0).toUpperCase() + student.academicStatus.slice(1)}
        </Badge>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card data-testid="card-overall-progress">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary" data-testid="text-completion-percentage">
              {completionPercentage}%
            </div>
            <Progress value={completionPercentage} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {progress.totalCreditsEarned} of {progress.totalCreditsRequired} credits
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-remaining-credits">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remaining Credits</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-remaining-credits">
              {remainingCredits}
            </div>
            <p className="text-xs text-muted-foreground">
              Credits needed to graduate
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-current-gpa">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current GPA</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-gpa">
              {progress.gpa.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Academic standing
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-graduation-date">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expected Graduation</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold" data-testid="text-graduation-date">
              {progress.estimatedGraduation}
            </div>
            <p className="text-xs text-muted-foreground">
              Estimated completion
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Requirement Progress */}
      <Card data-testid="card-requirement-progress">
        <CardHeader>
          <CardTitle>Degree Requirements Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(progress.requirementProgress).map(([key, req]) => {
              const progressPercent = req.required > 0 ? Math.round((req.completed / req.required) * 100) : 0;
              const categoryName = key.split('-')[1] || key;
              
              return (
                <div key={key} className="space-y-2" data-testid={`requirement-${key}`}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{categoryName}</span>
                    <span className="text-muted-foreground">
                      {req.completed}/{req.required} credits
                    </span>
                  </div>
                  <Progress value={progressPercent} />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card data-testid="card-quick-actions">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button 
              onClick={onViewRequirements} 
              data-testid="button-view-requirements"
            >
              View Degree Requirements
            </Button>
            <Button 
              variant="outline" 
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