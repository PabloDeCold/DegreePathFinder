import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { DegreeProgressVisualization } from "@/components/DegreeProgressVisualization";
import { AlertCircle, BookOpen, TrendingUp, Settings, Download } from "lucide-react";

export default function DegreeProgress() {
  const [location] = useLocation();

  // Get current user info to determine student ID
  const { data: userInfo, isLoading: userLoading, error: userError } = useQuery({
    queryKey: ['/api/auth/me'],
    retry: 1
  });

  // For development, use the mock student ID if no user data
  const studentId = userInfo?.user?.studentId || 'fc376996-defd-419b-8260-1e7bc3db4749';

  if (userLoading) {
    return (
      <div className="container mx-auto p-6" data-testid="degree-progress-loading">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (userError) {
    return (
      <div className="container mx-auto p-6" data-testid="degree-progress-error">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load user information. Please try refreshing the page.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!studentId) {
    return (
      <div className="container mx-auto p-6" data-testid="degree-progress-no-student">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No student ID found. Please ensure you're logged in as a student.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="degree-progress-page">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Degree Progress Visualization</h1>
          <p className="text-muted-foreground mt-1">
            Interactive visualization of your academic journey and progress towards graduation
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-export-progress">
            <Download className="w-4 h-4 mr-2" />
            Export Progress
          </Button>
          <Button variant="outline" size="sm" data-testid="button-settings">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Quick Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card data-testid="quick-stat-card-1">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-8 h-8 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">75%</div>
                <p className="text-xs text-muted-foreground">Overall Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="quick-stat-card-2">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-8 h-8 text-green-500" />
              <div>
                <div className="text-2xl font-bold">3.4</div>
                <p className="text-xs text-muted-foreground">Current GPA</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="quick-stat-card-3">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-8 h-8 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">24</div>
                <p className="text-xs text-muted-foreground">Credits Remaining</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="quick-stat-card-4">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-8 h-8 text-purple-500" />
              <div>
                <div className="text-2xl font-bold">May '25</div>
                <p className="text-xs text-muted-foreground">Est. Graduation</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Visualization Component */}
      <DegreeProgressVisualization studentId={studentId} />

      {/* Additional Information Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="next-steps-card">
          <CardHeader>
            <CardTitle>Next Steps</CardTitle>
            <CardDescription>
              Recommended actions to stay on track for graduation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Register for Spring 2025 courses</p>
                  <p className="text-sm text-muted-foreground">Registration opens December 1st</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Complete prerequisite for CS 400</p>
                  <p className="text-sm text-muted-foreground">Required for major sequence</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Schedule advisor meeting</p>
                  <p className="text-sm text-muted-foreground">Discuss graduation plan</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="resources-card">
          <CardHeader>
            <CardTitle>Academic Resources</CardTitle>
            <CardDescription>
              Tools and resources to support your academic success
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start" data-testid="button-planning-tool">
                <BookOpen className="w-4 h-4 mr-2" />
                Academic Planning Tool
              </Button>
              <Button variant="outline" className="w-full justify-start" data-testid="button-course-recommendations">
                <TrendingUp className="w-4 h-4 mr-2" />
                Course Recommendations
              </Button>
              <Button variant="outline" className="w-full justify-start" data-testid="button-what-if-analysis">
                <AlertCircle className="w-4 h-4 mr-2" />
                What-If Analysis
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}