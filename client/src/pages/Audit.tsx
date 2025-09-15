import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, AlertCircle, Download, Printer } from "lucide-react";
import type { Student, StudentProgress, DegreeRequirement } from "@shared/schema";

export default function Audit() {
  // todo: remove mock functionality
  const mockStudent: Student = {
    id: "1",
    firstName: "Alex",
    lastName: "Johnson",
    email: "alex.johnson@university.edu",
    studentId: "STU001",
    degreeLevel: "BA",
    major: "Business Administration",
    concentration: null,
    enrollmentYear: 2022,
    expectedGraduation: "Spring 2026",
    academicStatus: "active",
    gpa: "3.45",
    createdAt: new Date()
  };

  const mockProgress: StudentProgress = {
    totalCreditsRequired: 120,
    totalCreditsEarned: 78,
    totalCreditsInProgress: 12,
    gpa: 3.45,
    requirementProgress: {
      "core-Core Business": {
        required: 18,
        completed: 15,
        inProgress: 3,
        courses: ["BUS101", "ACCT201", "FIN301"]
      },
      "general_ed-General Education": {
        required: 39,
        completed: 36,
        inProgress: 3,
        courses: ["ENG101", "MATH201", "ECON201", "ECON202"]
      },
      "major-Major Electives": {
        required: 15,
        completed: 12,
        inProgress: 3,
        courses: ["MKT301", "MGT401"]
      },
      "elective-Free Electives": {
        required: 48,
        completed: 15,
        inProgress: 3,
        courses: []
      }
    },
    estimatedGraduation: "Spring 2026"
  };

  const completionPercentage = Math.round((mockProgress.totalCreditsEarned / mockProgress.totalCreditsRequired) * 100);
  const remainingCredits = mockProgress.totalCreditsRequired - mockProgress.totalCreditsEarned;
  const auditDate = new Date().toLocaleDateString();

  const handleDownload = () => {
    console.log('Download audit report triggered');
  };

  const handlePrint = () => {
    console.log('Print audit report triggered');
    window.print();
  };

  return (
    <div className="p-6 space-y-6 slide-up">
      {/* Header */}
      <div className="flex justify-between items-start slide-up">
        <div>
          <h1 className="text-2xl font-bold gradient-text" data-testid="heading-audit-report">
            Degree Audit Report
          </h1>
          <p className="text-muted-foreground">Generated on {auditDate}</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleDownload}
            data-testid="button-download-audit"
          >
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
          <Button 
            variant="outline" 
            onClick={handlePrint}
            data-testid="button-print-audit"
          >
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </div>
      </div>

      {/* Student Information */}
      <Card data-testid="card-student-info" className="card-hover hover-elevate">
        <CardHeader>
          <CardTitle>Student Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p><strong>Name:</strong> {mockStudent.firstName} {mockStudent.lastName}</p>
              <p><strong>Student ID:</strong> {mockStudent.studentId}</p>
              <p><strong>Email:</strong> {mockStudent.email}</p>
            </div>
            <div>
              <p><strong>Degree Level:</strong> {mockStudent.degreeLevel}</p>
              <p><strong>Major:</strong> {mockStudent.major}</p>
              <p><strong>Expected Graduation:</strong> {mockStudent.expectedGraduation}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overall Progress Summary */}
      <Card data-testid="card-progress-summary" className="card-hover gradient-bg border-0">
        <CardHeader>
          <CardTitle>Degree Progress Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-white bounce-gentle" data-testid="text-completion-percent">
                {completionPercentage}%
              </div>
              <p className="text-sm text-muted-foreground">Completion</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold" data-testid="text-credits-earned">
                {mockProgress.totalCreditsEarned}
              </div>
              <p className="text-sm text-muted-foreground">Credits Earned</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-chart-3" data-testid="text-credits-remaining">
                {remainingCredits}
              </div>
              <p className="text-sm text-muted-foreground">Credits Remaining</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold" data-testid="text-current-gpa">
                {mockProgress.gpa.toFixed(2)}
              </div>
              <p className="text-sm text-muted-foreground">Current GPA</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requirement Analysis */}
      <Card data-testid="card-requirement-analysis">
        <CardHeader>
          <CardTitle>Requirement Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(mockProgress.requirementProgress).map(([key, req]) => {
              const categoryName = key.split('-')[1] || key;
              const isComplete = req.completed >= req.required;
              const hasInProgress = req.inProgress > 0;
              
              return (
                <div 
                  key={key} 
                  className="flex items-center justify-between p-4 border rounded-lg"
                  data-testid={`requirement-analysis-${key}`}
                >
                  <div className="flex items-center gap-3">
                    {isComplete ? (
                      <CheckCircle className="h-5 w-5 text-chart-2" />
                    ) : hasInProgress ? (
                      <Clock className="h-5 w-5 text-chart-3" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-destructive" />
                    )}
                    <div>
                      <h4 className="font-medium" data-testid={`text-requirement-name-${key}`}>
                        {categoryName}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {req.completed} of {req.required} credits completed
                        {hasInProgress && ` (${req.inProgress} in progress)`}
                      </p>
                    </div>
                  </div>
                  <Badge 
                    variant={isComplete ? "default" : hasInProgress ? "secondary" : "destructive"}
                    data-testid={`badge-requirement-status-${key}`}
                  >
                    {isComplete ? "Complete" : hasInProgress ? "In Progress" : "Needed"}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Graduation Checklist */}
      <Card data-testid="card-graduation-checklist">
        <CardHeader>
          <CardTitle>Graduation Requirements Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-chart-2" />
              <span>Minimum credit hours: 120 credits</span>
              <Badge variant="default">78/120 Earned</Badge>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-chart-2" />
              <span>Minimum GPA requirement: 2.0</span>
              <Badge variant="default">3.45 GPA</Badge>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-chart-3" />
              <span>All major requirements completed</span>
              <Badge variant="secondary">In Progress</Badge>
            </div>
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <span>Application for graduation submitted</span>
              <Badge variant="destructive">Required</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card data-testid="card-recommendations">
        <CardHeader>
          <CardTitle>Academic Advisor Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 bg-chart-3/10 border border-chart-3/20 rounded-lg">
              <p><strong>Priority:</strong> Complete remaining core business courses (MGT401, STAT201)</p>
            </div>
            <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
              <p><strong>Suggestion:</strong> Consider taking summer courses to graduate on schedule</p>
            </div>
            <div className="p-3 bg-chart-2/10 border border-chart-2/20 rounded-lg">
              <p><strong>Note:</strong> Submit graduation application by December 1st for Spring graduation</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}