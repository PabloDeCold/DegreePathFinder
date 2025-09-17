import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CheckCircle, Clock, AlertCircle, Download, Printer, ChevronDown, ChevronRight, FileText, GraduationCap } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Student, StudentProgress, DegreeRequirement } from "@shared/schema";

export default function Audit() {
  const { toast } = useToast();
  const [expandedRequirements, setExpandedRequirements] = useState<Set<string>>(new Set());
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  
  // todo: remove mock functionality
  const mockStudent: Student = {
    id: "1",
    tenantId: "univ-001",
    userId: "user-001",
    firstName: "Alex",
    lastName: "Johnson",
    email: "alex.johnson@university.edu",
    studentId: "STU001",
    currentProgramId: "prog-001",
    degreeLevel: "BA",
    major: "Business Administration",
    concentration: null,
    catalogYear: "2024-2025",
    enrollmentYear: 2022,
    expectedGraduation: "Spring 2026",
    academicStatus: "active",
    academicSystem: "semester",
    preferredCreditSystem: "credit_hours",
    gpa: "3.45",
    assignedAdvisorId: "advisor-001",
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockProgress: StudentProgress = {
    studentId: "1",
    tenantId: "univ-001",
    programId: "prog-001",
    totalCreditsRequired: 120,
    totalCreditsEarned: 78,
    totalCreditsInProgress: 12,
    academicSystem: "semester",
    preferredCreditSystem: "credit_hours",
    gpa: 3.45,
    requirementProgress: {
      "core-Core Business": {
        required: 18,
        completed: 15,
        inProgress: 3,
        courses: ["BUS101", "ACCT201", "FIN301"],
        creditSystem: "credit_hours"
      },
      "general_ed-General Education": {
        required: 39,
        completed: 36,
        inProgress: 3,
        courses: ["ENG101", "MATH201", "ECON201", "ECON202"],
        creditSystem: "credit_hours"
      },
      "major-Major Electives": {
        required: 15,
        completed: 12,
        inProgress: 3,
        courses: ["MKT301", "MGT401"],
        creditSystem: "credit_hours"
      },
      "elective-Free Electives": {
        required: 48,
        completed: 15,
        inProgress: 3,
        courses: [],
        creditSystem: "credit_hours"
      }
    },
    estimatedGraduation: "Spring 2026",
    lastUpdated: new Date().toISOString()
  };

  const completionPercentage = Math.round((mockProgress.totalCreditsEarned / mockProgress.totalCreditsRequired) * 100);
  const remainingCredits = mockProgress.totalCreditsRequired - mockProgress.totalCreditsEarned;
  const auditDate = new Date().toLocaleDateString();

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      // Create a printable version of the audit report
      const auditContent = document.getElementById('audit-report');
      if (!auditContent) {
        throw new Error('Audit content not found');
      }

      // Create a new window for PDF generation
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        throw new Error('Unable to open print window');
      }

      // Generate HTML for PDF
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Degree Audit Report - ${mockStudent.firstName} ${mockStudent.lastName}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; color: #000; }
            .header { text-align: center; margin-bottom: 30px; }
            .student-info { margin-bottom: 20px; }
            .progress-summary { margin-bottom: 20px; padding: 15px; border: 1px solid #ccc; }
            .requirement { margin-bottom: 15px; padding: 10px; border: 1px solid #ddd; }
            .course-list { margin-top: 10px; }
            .course-list ul { margin: 5px 0; padding-left: 20px; }
            .checklist { margin-bottom: 20px; }
            .recommendations { margin-bottom: 20px; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Degree Audit Report</h1>
            <p>Generated on ${auditDate}</p>
          </div>
          
          <div class="student-info">
            <h2>Student Information</h2>
            <p><strong>Name:</strong> ${mockStudent.firstName} ${mockStudent.lastName}</p>
            <p><strong>Student ID:</strong> ${mockStudent.studentId}</p>
            <p><strong>Email:</strong> ${mockStudent.email}</p>
            <p><strong>Degree Level:</strong> ${mockStudent.degreeLevel}</p>
            <p><strong>Major:</strong> ${mockStudent.major}</p>
            <p><strong>Expected Graduation:</strong> ${mockStudent.expectedGraduation}</p>
          </div>
          
          <div class="progress-summary">
            <h2>Degree Progress Summary</h2>
            <p><strong>Completion:</strong> ${completionPercentage}%</p>
            <p><strong>Credits Earned:</strong> ${mockProgress.totalCreditsEarned}</p>
            <p><strong>Credits Remaining:</strong> ${remainingCredits}</p>
            <p><strong>Current GPA:</strong> ${mockProgress.gpa}</p>
          </div>
          
          <div class="requirements">
            <h2>Requirement Analysis</h2>
            ${Object.entries(mockProgress.requirementProgress).map(([key, req]) => {
              const categoryName = key.split('-')[1] || key;
              const isComplete = req.completed >= req.required;
              const hasInProgress = req.inProgress > 0;
              const status = isComplete ? "Complete" : hasInProgress ? "In Progress" : "Needed";
              
              return `
                <div class="requirement">
                  <h3>${categoryName} - ${status}</h3>
                  <p>${req.completed} of ${req.required} credits completed${hasInProgress ? ` (${req.inProgress} in progress)` : ''}</p>
                  ${req.courses.length > 0 ? `
                    <div class="course-list">
                      <strong>Courses:</strong>
                      <ul>
                        ${req.courses.map(course => `<li>${course}</li>`).join('')}
                      </ul>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </body>
        </html>
      `;

      printWindow.document.write(htmlContent);
      printWindow.document.close();
      
      // Wait for content to load, then trigger print
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);

      toast({
        title: "Download Started",
        description: "Your audit report download has been initiated.",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "There was an error generating your audit report.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      // Add print-specific styles
      const printStyles = `
        <style media="print">
          @page { margin: 1in; }
          .no-print { display: none !important; }
          .print-break { page-break-after: always; }
          body { font-size: 12pt; }
          h1 { font-size: 16pt; }
          h2 { font-size: 14pt; }
        </style>
      `;
      
      // Add the print styles to the document head
      const existingPrintStyles = document.getElementById('print-styles');
      if (existingPrintStyles) {
        existingPrintStyles.remove();
      }
      
      const styleElement = document.createElement('style');
      styleElement.id = 'print-styles';
      styleElement.innerHTML = printStyles;
      document.head.appendChild(styleElement);
      
      // Trigger print
      window.print();
      
      toast({
        title: "Print Ready",
        description: "Your audit report is ready to print.",
      });
    } catch (error) {
      toast({
        title: "Print Failed", 
        description: "There was an error preparing your audit report for printing.",
        variant: "destructive",
      });
    } finally {
      setIsPrinting(false);
    }
  };

  const toggleRequirement = (key: string) => {
    const newExpanded = new Set(expandedRequirements);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }
    setExpandedRequirements(newExpanded);
  };

  return (
    <div id="audit-report" className="p-4 sm:p-6 space-y-4 sm:space-y-6 slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 slide-up">
        <div className="flex-1">
          <h1 className="text-xl sm:text-2xl font-bold gradient-text" data-testid="heading-audit-report">
            Degree Audit Report
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">Generated on {auditDate}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto no-print">
          <Button 
            variant="outline" 
            onClick={handleDownload}
            disabled={isDownloading}
            size="sm"
            className="w-full sm:w-auto touch-manipulation"
            data-testid="button-download-audit"
          >
            <Download className={`h-4 w-4 mr-2 ${isDownloading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isDownloading ? 'Generating...' : 'Download PDF'}</span>
            <span className="sm:hidden">{isDownloading ? 'Generating...' : 'PDF'}</span>
          </Button>
          <Button 
            variant="outline" 
            onClick={handlePrint}
            disabled={isPrinting}
            size="sm"
            className="w-full sm:w-auto touch-manipulation"
            data-testid="button-print-audit"
          >
            <Printer className={`h-4 w-4 mr-2 ${isPrinting ? 'animate-pulse' : ''}`} />
            <span className="hidden sm:inline">{isPrinting ? 'Preparing...' : 'Print'}</span>
            <span className="sm:hidden">{isPrinting ? 'Prep...' : 'Print'}</span>
          </Button>
        </div>
      </div>

      {/* Student Information */}
      <Card data-testid="card-student-info" className="card-hover hover-elevate">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Student Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-2 sm:space-y-3">
              <p className="text-sm sm:text-base break-words"><strong>Name:</strong> {mockStudent.firstName} {mockStudent.lastName}</p>
              <p className="text-sm sm:text-base"><strong>Student ID:</strong> {mockStudent.studentId}</p>
              <p className="text-sm sm:text-base break-all"><strong>Email:</strong> {mockStudent.email}</p>
            </div>
            <div className="space-y-2 sm:space-y-3">
              <p className="text-sm sm:text-base"><strong>Degree Level:</strong> {mockStudent.degreeLevel}</p>
              <p className="text-sm sm:text-base break-words"><strong>Major:</strong> {mockStudent.major}</p>
              <p className="text-sm sm:text-base"><strong>Expected Graduation:</strong> {mockStudent.expectedGraduation}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overall Progress Summary */}
      <Card data-testid="card-progress-summary" className="card-hover gradient-bg border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <GraduationCap className="h-5 w-5" />
            Degree Progress Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Main Progress Circle */}
          <div className="flex flex-col lg:flex-row items-center gap-4 sm:gap-6 lg:gap-8 mb-4 sm:mb-6">
            <div className="relative w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0">
              <svg className="w-24 h-24 sm:w-32 sm:h-32 transform -rotate-90" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="3"
                  strokeDasharray={`${completionPercentage}, 100`}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-lg sm:text-2xl font-bold text-white bounce-gentle" data-testid="text-completion-percent">
                    {completionPercentage}%
                  </div>
                  <div className="text-xs sm:text-sm text-white/80">Complete</div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 flex-1 w-full">
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-white" data-testid="text-credits-earned">
                  {mockProgress.totalCreditsEarned}
                </div>
                <p className="text-xs sm:text-sm text-white/80">Credits Earned</p>
                <Progress value={(mockProgress.totalCreditsEarned / mockProgress.totalCreditsRequired) * 100} className="mt-2 h-2" />
              </div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-chart-3" data-testid="text-credits-remaining">
                  {remainingCredits}
                </div>
                <p className="text-xs sm:text-sm text-white/80">Credits Remaining</p>
                <Progress value={(remainingCredits / mockProgress.totalCreditsRequired) * 100} className="mt-2 h-2" />
              </div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-white" data-testid="text-current-gpa">
                  {mockProgress.gpa}
                </div>
                <p className="text-xs sm:text-sm text-white/80">Current GPA</p>
                {(() => {
                  const gpaValue = typeof mockProgress.gpa === 'number' ? mockProgress.gpa : parseFloat(mockProgress.gpa);
                  return <Progress value={Math.min((gpaValue / 4) * 100, 100)} className="mt-2 h-2" />;
                })()}
              </div>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-center">
            <div className="bg-white/10 rounded-lg p-2 sm:p-3">
              <div className="text-base sm:text-lg font-semibold text-white">{mockProgress.totalCreditsInProgress}</div>
              <div className="text-xs text-white/80">In Progress</div>
            </div>
            <div className="bg-white/10 rounded-lg p-2 sm:p-3">
              <div className="text-base sm:text-lg font-semibold text-white">{mockProgress.totalCreditsRequired}</div>
              <div className="text-xs text-white/80">Total Required</div>
            </div>
            <div className="bg-white/10 rounded-lg p-2 sm:p-3">
              <div className="text-base sm:text-lg font-semibold text-white">{Object.keys(mockProgress.requirementProgress).length}</div>
              <div className="text-xs text-white/80">Requirements</div>
            </div>
            <div className="bg-white/10 rounded-lg p-2 sm:p-3">
              <div className="text-sm sm:text-base font-semibold text-white">{mockProgress.estimatedGraduation}</div>
              <div className="text-xs text-white/80">Est. Graduation</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requirement Analysis */}
      <Card data-testid="card-requirement-analysis">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Requirement Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(mockProgress.requirementProgress).map(([key, req]) => {
              const categoryName = key.split('-')[1] || key;
              const isComplete = req.completed >= req.required;
              const hasInProgress = req.inProgress > 0;
              const isExpanded = expandedRequirements.has(key);
              const progressPercentage = req.required > 0 ? (req.completed / req.required) * 100 : 0;
              
              return (
                <Collapsible 
                  key={key} 
                  open={isExpanded}
                  onOpenChange={() => toggleRequirement(key)}
                  className="border rounded-lg hover-elevate"
                >
                  <CollapsibleTrigger 
                    className="w-full p-4 hover:bg-muted/50 transition-colors"
                    data-testid={`requirement-analysis-${key}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {isComplete ? (
                          <CheckCircle className="h-5 w-5 text-chart-2" />
                        ) : hasInProgress ? (
                          <Clock className="h-5 w-5 text-chart-3" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-destructive" />
                        )}
                        <div className="text-left">
                          <h4 className="font-medium" data-testid={`text-requirement-name-${key}`}>
                            {categoryName}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {req.completed} of {req.required} credits completed
                            {hasInProgress && ` (${req.inProgress} in progress)`}
                          </p>
                          {/* Progress Bar */}
                          <div className="mt-2 w-full max-w-xs">
                            <Progress value={progressPercentage} className="h-2" />
                            <div className="flex justify-between text-xs text-muted-foreground mt-1">
                              <span>{req.completed} earned</span>
                              <span>{req.required} required</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={isComplete ? "default" : hasInProgress ? "secondary" : "destructive"}
                          data-testid={`badge-requirement-status-${key}`}
                        >
                          {isComplete ? "Complete" : hasInProgress ? "In Progress" : "Needed"}
                        </Badge>
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent className="px-4 pb-4">
                    <div className="space-y-3 border-t pt-3">
                      {/* Credit Breakdown */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                        <div className="bg-muted/50 rounded-lg p-3 text-center">
                          <div className="font-semibold text-chart-2">{req.completed}</div>
                          <div className="text-muted-foreground">Completed</div>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-3 text-center">
                          <div className="font-semibold text-chart-3">{req.inProgress}</div>
                          <div className="text-muted-foreground">In Progress</div>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-3 text-center">
                          <div className="font-semibold text-destructive">{Math.max(0, req.required - req.completed - req.inProgress)}</div>
                          <div className="text-muted-foreground">Remaining</div>
                        </div>
                      </div>
                      
                      {/* Course Details */}
                      {req.courses.length > 0 && (
                        <div>
                          <h5 className="font-medium mb-2 flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Completed Courses ({req.courses.length})
                          </h5>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            {req.courses.map((course, idx) => (
                              <div 
                                key={idx}
                                className="bg-chart-2/10 border border-chart-2/20 rounded-md p-2 text-sm"
                              >
                                <div className="font-medium text-chart-2">{course}</div>
                                <div className="text-xs text-muted-foreground">
                                  {/* Mock course details - in real app would come from API */}
                                  {course.includes('101') ? 'Introduction' : 
                                   course.includes('201') ? 'Intermediate' :
                                   course.includes('301') ? 'Advanced' : 'Specialized'} • 3 credits
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Recommendations */}
                      <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                        <h5 className="font-medium text-primary mb-2">Recommendations</h5>
                        <p className="text-sm text-muted-foreground">
                          {isComplete 
                            ? `Great job completing all ${categoryName} requirements!`
                            : hasInProgress 
                            ? `Continue with current courses and consider planning for remaining ${req.required - req.completed - req.inProgress} credits.`
                            : `Focus on starting ${categoryName} requirements - ${req.required - req.completed} credits still needed.`
                          }
                        </p>
                      </div>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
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