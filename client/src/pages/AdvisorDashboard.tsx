import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSkeleton, ErrorState, EmptyState } from "@/components/ui/query-states";
import { useStandardizedQuery, useStandardizedMutation, QueryKeys, QueryConfigs } from "@/hooks/use-standardized-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  AlertTriangle, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Search,
  Filter,
  Bell,
  Clock,
  BookOpen,
  GraduationCap,
  Target,
  CheckCircle2,
  XCircle,
  AlertCircle,
  User
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface AdvisorDashboardSummary {
  advisorId: string;
  tenantId: string;
  totalStudents: number;
  activeAlerts: number;
  highPriorityAlerts: number;
  studentsAtRisk: number;
  upcomingMeetings: number;
  overdueMeetings: number;
  lastUpdated: string;
}

interface Student {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  major: string;
  degreeLevel: string;
  enrollmentYear: number;
  gpa?: string;
  expectedGraduation?: string;
  tenantId: string;
}

interface StudentProgress {
  totalCreditsRequired: number;
  totalCreditsEarned: number;
  totalCreditsInProgress: number;
  gpa: number;
  estimatedGraduation: string;
  requirementProgress: any[];
  tenantId: string;
}

interface AdvisorAlert {
  id: string;
  tenantId: string;
  advisorId: string;
  studentId: string;
  alertType: string;
  severity: string;
  status: string;
  title: string;
  description: string;
  metadata?: any;
  createdAt: Date;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
  resolutionNotes?: string;
}

interface StudentSummaryForAdvisor {
  student: Student;
  progress: StudentProgress;
  recentActivity: any[];
  activeAlerts: AdvisorAlert[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  lastContact: string;
  nextScheduledMeeting?: string;
  progressTrend: 'improving' | 'stable' | 'declining';
}

interface AdvisorStudentList {
  students: StudentSummaryForAdvisor[];
  totalCount: number;
  summary: {
    onTrack: number;
    atRisk: number;
    critical: number;
    needsAttention: number;
  };
}

export default function AdvisorDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [riskLevelFilter, setRiskLevelFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState("lastName");
  const [sortOrder, setSortOrder] = useState("asc");
  const queryClient = useQueryClient();

  // Fetch dashboard summary using standardized query
  const summaryQuery = useStandardizedQuery<AdvisorDashboardSummary>({
    queryKey: ["/api/advisor/dashboard/summary"],
    refetchInterval: 30000, // Refresh every 30 seconds
    ...QueryConfigs.dashboard,
    showToastOnError: true,
    errorTitle: "Failed to load dashboard summary",
    emptyDataCheck: (data) => !data
  });
  const summary = summaryQuery.data;

  // Fetch student list with filters using standardized query
  const studentListQuery = useStandardizedQuery<AdvisorStudentList>({
    queryKey: ["/api/advisor/students", { riskLevel: riskLevelFilter === "all" ? "" : riskLevelFilter, searchQuery, sortBy, sortOrder }],
    refetchInterval: 60000, // Refresh every minute
    ...QueryConfigs.students,
    showToastOnError: false, // Handle in UI
    errorTitle: "Failed to load student list",
    emptyDataCheck: (data) => !data || !data.students || data.students.length === 0
  });
  const studentList = studentListQuery.data;

  // Fetch alerts using standardized query
  const alertsQuery = useStandardizedQuery<AdvisorAlert[]>({
    queryKey: ["/api/advisor/alerts", { status: "active" }],
    refetchInterval: 30000,
    ...QueryConfigs.alerts,
    showToastOnError: false, // Handle in UI
    errorTitle: "Failed to load alerts",
    emptyDataCheck: (data) => !data || data.length === 0
  });
  const alerts = alertsQuery.data;

  // Mutation to acknowledge alerts using standardized mutation
  const acknowledgeAlert = useStandardizedMutation<void, string>({
    mutationFn: async (alertId: string) => {
      await apiRequest("PUT", `/api/advisor/alerts/${alertId}/acknowledge`);
    },
    showSuccessToast: true,
    successTitle: "Alert Acknowledged",
    onSuccessMessage: () => "The alert has been acknowledged successfully.",
    showErrorToast: true,
    errorTitle: "Failed to acknowledge alert",
    onErrorMessage: () => "Unable to acknowledge the alert. Please try again.",
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/advisor/alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/advisor/dashboard/summary"] });
    },
  });

  // Mutation to resolve alerts using standardized mutation
  const resolveAlert = useStandardizedMutation<void, { alertId: string; resolutionNotes?: string }>({
    mutationFn: async ({ alertId, resolutionNotes }: { alertId: string; resolutionNotes?: string }) => {
      await apiRequest("PUT", `/api/advisor/alerts/${alertId}/resolve`, { resolutionNotes });
    },
    showSuccessToast: true,
    successTitle: "Alert Resolved",
    onSuccessMessage: () => "The alert has been resolved successfully.",
    showErrorToast: true,
    errorTitle: "Failed to resolve alert",
    onErrorMessage: () => "Unable to resolve the alert. Please try again.",
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/advisor/alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/advisor/dashboard/summary"] });
    },
  });

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'critical': return 'bg-gradient-to-r from-red-500 to-red-600 text-white';
      case 'high': return 'bg-gradient-to-r from-orange-500 to-orange-600 text-white';
      case 'medium': return 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white';
      case 'low': return 'bg-gradient-to-r from-green-500 to-green-600 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-red-500 bg-red-50 dark:bg-red-950';
      case 'high': return 'border-orange-500 bg-orange-50 dark:bg-orange-950';
      case 'medium': return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950';
      case 'low': return 'border-blue-500 bg-blue-50 dark:bg-blue-950';
      default: return 'border-gray-500 bg-gray-50 dark:bg-gray-950';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <XCircle className="h-5 w-5 text-red-500" />;
      case 'high': return <AlertCircle className="h-5 w-5 text-orange-500" />;
      case 'medium': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'low': return <Bell className="h-5 w-5 text-blue-500" />;
      default: return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  // Show loading state if any critical queries are loading
  if (summaryQuery.isLoading || studentListQuery.isLoading) {
    return (
      <div className="container mx-auto p-6">
        <LoadingSkeleton variant="dashboard" rows={4} showHeader className="space-y-6" />
      </div>
    );
  }

  // Show error state if critical queries failed
  if (summaryQuery.hasError) {
    return (
      <div className="container mx-auto p-6">
        <ErrorState
          error={summaryQuery.error!}
          onRetry={summaryQuery.retryWithToast}
          title="Failed to load advisor dashboard"
          description="We couldn't load your dashboard summary. Please check your connection and try again."
          variant="card"
          retryLoading={summaryQuery.isRetrying}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-8" data-testid="page-advisor-dashboard">
      {/* Header */}
      <div className="border-b pb-6">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-500 to-cyan-400 bg-clip-text text-transparent">
          Advisor Dashboard
        </h1>
        <p className="text-muted-foreground mt-2">
          Monitor student progress and manage academic guidance
        </p>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-purple-200 dark:border-purple-800 hover-elevate" data-testid="card-total-students">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono text-purple-600 dark:text-purple-400">
                {summary?.totalStudents}
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200 dark:border-orange-800 hover-elevate" data-testid="card-active-alerts">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
              <Bell className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono text-orange-600 dark:text-orange-400">
                {summary?.activeAlerts}
              </div>
              <div className="text-xs text-muted-foreground">
                <span className="font-mono">{summary?.highPriorityAlerts}</span> high priority
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-200 dark:border-red-800 hover-elevate" data-testid="card-students-at-risk">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Students at Risk</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono text-red-600 dark:text-red-400">
                {summary?.studentsAtRisk}
              </div>
            </CardContent>
          </Card>

          <Card className="border-blue-200 dark:border-blue-800 hover-elevate" data-testid="card-upcoming-meetings">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Meetings</CardTitle>
              <Calendar className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">
                {summary?.upcomingMeetings}
              </div>
              <div className="text-xs text-muted-foreground">
                <span className="font-mono">{summary?.overdueMeetings}</span> overdue
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="students" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="students" data-testid="tab-students">Students</TabsTrigger>
          <TabsTrigger value="alerts" data-testid="tab-alerts">Alerts</TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="space-y-6">
          {/* Filters and Search */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters & Search
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search students..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-students"
                  />
                </div>
              </div>
              <Select value={riskLevelFilter} onValueChange={setRiskLevelFilter}>
                <SelectTrigger className="w-[200px]" data-testid="select-risk-level">
                  <SelectValue placeholder="Risk Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risk Levels</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[200px]" data-testid="select-sort-by">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lastName">Last Name</SelectItem>
                  <SelectItem value="firstName">First Name</SelectItem>
                  <SelectItem value="major">Major</SelectItem>
                  <SelectItem value="gpa">GPA</SelectItem>
                  <SelectItem value="enrollmentYear">Year</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Student Summary */}
          {studentList && (
            <Card>
              <CardHeader>
                <CardTitle>Student Overview</CardTitle>
                <CardDescription>
                  Summary of your {studentList.totalCount} students
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
                    <div className="text-2xl font-bold font-mono text-green-600 dark:text-green-400">
                      {studentList.summary.onTrack}
                    </div>
                    <div className="text-sm text-muted-foreground">On Track</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800">
                    <div className="text-2xl font-bold font-mono text-yellow-600 dark:text-yellow-400">
                      {studentList.summary.atRisk}
                    </div>
                    <div className="text-sm text-muted-foreground">At Risk</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800">
                    <div className="text-2xl font-bold font-mono text-red-600 dark:text-red-400">
                      {studentList.summary.critical}
                    </div>
                    <div className="text-sm text-muted-foreground">Critical</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                    <div className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">
                      {studentList.summary.needsAttention}
                    </div>
                    <div className="text-sm text-muted-foreground">Need Attention</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Students List */}
          {studentList && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {studentList.students.map((studentSummary: any) => (
                <Card key={studentSummary.student.id} className="hover-elevate" data-testid={`card-student-${studentSummary.student.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarFallback className="bg-gradient-to-r from-purple-500 to-cyan-400 text-white">
                            {studentSummary.student.firstName[0]}{studentSummary.student.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <CardTitle className="text-lg">
                            {studentSummary.student.firstName} {studentSummary.student.lastName}
                          </CardTitle>
                          <CardDescription>
                            {studentSummary.student.major} • {studentSummary.student.degreeLevel}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <Badge className={getRiskLevelColor(studentSummary.riskLevel)}>
                          {studentSummary.riskLevel.toUpperCase()}
                        </Badge>
                        {studentSummary.activeAlerts.length > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {studentSummary.activeAlerts.length} alerts
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Degree Progress</span>
                        <span className="font-mono">
                          {studentSummary.progress.totalCreditsEarned}/
                          {studentSummary.progress.totalCreditsRequired} credits
                        </span>
                      </div>
                      <Progress 
                        value={(studentSummary.progress.totalCreditsEarned / studentSummary.progress.totalCreditsRequired) * 100}
                        className="w-full"
                      />
                    </div>

                    {/* Student Stats */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                        <span>GPA: <span className="font-mono">{studentSummary.student.gpa || 'N/A'}</span></span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>Year <span className="font-mono">{new Date().getFullYear() - studentSummary.student.enrollmentYear + 1}</span></span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {studentSummary.progressTrend === 'improving' ? 
                          <TrendingUp className="h-4 w-4 text-green-500" /> :
                          studentSummary.progressTrend === 'declining' ?
                          <TrendingDown className="h-4 w-4 text-red-500" /> :
                          <Target className="h-4 w-4 text-blue-500" />
                        }
                        <span className="capitalize">{studentSummary.progressTrend}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {studentSummary.lastContact 
                            ? <><span className="font-mono">{Math.floor((new Date().getTime() - new Date(studentSummary.lastContact).getTime()) / (1000 * 60 * 60 * 24))}</span>d ago</>
                            : 'No contact'
                          }
                        </span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <Button 
                      variant="outline" 
                      className="w-full"
                      data-testid={`button-view-student-${studentSummary.student.id}`}
                    >
                      <User className="h-4 w-4 mr-2" />
                      View Student Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Active Alerts
              </CardTitle>
              <CardDescription>
                {alerts?.length || 0} active alerts requiring attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              {alerts && alerts.length > 0 ? (
                <div className="space-y-4">
                  {alerts.map((alert: any) => (
                    <Alert key={alert.id} className={getSeverityColor(alert.severity)} data-testid={`alert-${alert.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          {getSeverityIcon(alert.severity)}
                          <div className="space-y-1">
                            <AlertDescription className="font-medium">
                              {alert.title}
                            </AlertDescription>
                            <AlertDescription className="text-sm text-muted-foreground">
                              {alert.description}
                            </AlertDescription>
                            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                              <span>Type: {alert.alertType}</span>
                              <span>Created: {new Date(alert.createdAt).toLocaleDateString()}</span>
                              <Badge variant="outline" className="text-xs">
                                {alert.severity}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => acknowledgeAlert.mutate(alert.id)}
                            disabled={acknowledgeAlert.isPending}
                            data-testid={`button-acknowledge-${alert.id}`}
                          >
                            {acknowledgeAlert.isPending ? "..." : "Acknowledge"}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => resolveAlert.mutate({ alertId: alert.id })}
                            disabled={resolveAlert.isPending}
                            data-testid={`button-resolve-${alert.id}`}
                          >
                            {resolveAlert.isPending ? "..." : "Resolve"}
                          </Button>
                        </div>
                      </div>
                    </Alert>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-green-500" />
                  <p>No active alerts - great job!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}