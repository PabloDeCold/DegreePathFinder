import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, Download, Eye, FileText, Award, BookOpen, Shield, History } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";

// Mock student ID for demo purposes
const STUDENT_ID = "STU001";

interface StudentEducationalRecords {
  transcripts: any[];
  degreeProgress: any;
  achievements: any[];
  militaryCredits: any[];
  worksheetAnalyses: any[];
  accessHistory: any[];
}

export default function StudentRecords() {
  const [exportFormat, setExportFormat] = useState<'pdf' | 'json' | 'csv'>('pdf');
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  // Fetch student educational records
  const { data: records, isLoading, error } = useQuery<StudentEducationalRecords>({
    queryKey: [`/api/students/${STUDENT_ID}/educational-records`],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch access history
  const { data: accessHistory = [] } = useQuery<any[]>({
    queryKey: [`/api/students/${STUDENT_ID}/access-history`],
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const handleExportRecords = async (format: 'pdf' | 'json' | 'csv') => {
    setIsExporting(true);
    try {
      const response = await fetch(`/api/students/${STUDENT_ID}/educational-records/export?format=${format}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      // Handle file download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const contentDisposition = response.headers.get('Content-Disposition');
      const filename = contentDisposition?.split('filename=')[1]?.replace(/"/g, '') || `educational_records.${format}`;
      link.download = filename;
      
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);

      toast({
        title: "Export Successful",
        description: `Your educational records have been downloaded as ${filename}`,
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Export Failed",
        description: "There was an error exporting your records. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Educational Records</h1>
            <p className="text-muted-foreground mt-2">Review and access your complete academic record</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-muted rounded w-1/2"></div>
                <div className="h-3 bg-muted rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-muted rounded"></div>
                  <div className="h-3 bg-muted rounded w-5/6"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load educational records. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const transcripts = records?.transcripts || [];
  const degreeProgress = records?.degreeProgress;
  const achievements = records?.achievements || [];
  const militaryCredits = records?.militaryCredits || [];
  const worksheetAnalyses = records?.worksheetAnalyses || [];

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="student-records-page">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Educational Records</h1>
          <p className="text-muted-foreground mt-2">Review and access your complete academic record</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExportRecords('pdf')}
            disabled={isExporting}
            data-testid="button-export-pdf"
          >
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExportRecords('csv')}
            disabled={isExporting}
            data-testid="button-export-csv"
          >
            <FileText className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* FERPA Notice */}
      <Alert className="border-primary/20 bg-primary/5">
        <Shield className="h-4 w-4" />
        <AlertDescription>
          <strong>FERPA Privacy Notice:</strong> Your educational records are protected by federal law. 
          You have the right to inspect, review, request amendments, and control disclosure of your educational records.
          <Button variant="ghost" className="p-0 h-auto ml-2 text-primary" data-testid="link-privacy-rights">
            Learn about your privacy rights →
          </Button>
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="transcript" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="transcript" data-testid="tab-transcript">
            <FileText className="w-4 h-4 mr-2" />
            Transcript
          </TabsTrigger>
          <TabsTrigger value="progress" data-testid="tab-progress">
            <BookOpen className="w-4 h-4 mr-2" />
            Degree Progress
          </TabsTrigger>
          <TabsTrigger value="achievements" data-testid="tab-achievements">
            <Award className="w-4 h-4 mr-2" />
            Achievements
          </TabsTrigger>
          <TabsTrigger value="military" data-testid="tab-military">
            <Shield className="w-4 h-4 mr-2" />
            Military Credits
          </TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">
            <History className="w-4 h-4 mr-2" />
            Access History
          </TabsTrigger>
        </TabsList>

        {/* Transcript Tab */}
        <TabsContent value="transcript" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Official Transcript
              </CardTitle>
              <CardDescription>
                Complete record of all coursework and grades
              </CardDescription>
            </CardHeader>
            <CardContent>
              {transcripts.length > 0 ? (
                <ScrollArea className="h-96 w-full">
                  <div className="space-y-4">
                    {transcripts.map((enrollment, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold">{enrollment.courseCode}</h4>
                            <p className="text-sm text-muted-foreground">{enrollment.courseName}</p>
                            <p className="text-xs text-muted-foreground">
                              Term: {enrollment.term} {enrollment.year}
                            </p>
                          </div>
                          <div className="text-right">
                            <Badge variant={enrollment.grade?.startsWith('A') ? 'default' : 
                                          enrollment.grade?.startsWith('B') ? 'secondary' :
                                          enrollment.grade?.startsWith('C') ? 'outline' : 'destructive'}>
                              {enrollment.grade}
                            </Badge>
                            <p className="text-sm mt-1">{enrollment.creditHours} credits</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No transcript records available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Degree Progress Tab */}
        <TabsContent value="progress" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Degree Progress
              </CardTitle>
              <CardDescription>
                Track your progress toward degree completion
              </CardDescription>
            </CardHeader>
            <CardContent>
              {degreeProgress ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {degreeProgress.totalCreditsEarned || 0}
                      </div>
                      <p className="text-sm text-muted-foreground">Credits Earned</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {degreeProgress.totalCreditsRequired || 120}
                      </div>
                      <p className="text-sm text-muted-foreground">Credits Required</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {degreeProgress.gpa || '0.00'}
                      </div>
                      <p className="text-sm text-muted-foreground">Current GPA</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Overall Progress</span>
                      <span>
                        {Math.round((degreeProgress.totalCreditsEarned / degreeProgress.totalCreditsRequired) * 100)}%
                      </span>
                    </div>
                    <Progress 
                      value={(degreeProgress.totalCreditsEarned / degreeProgress.totalCreditsRequired) * 100} 
                      className="w-full"
                    />
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No degree progress data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Academic Achievements
              </CardTitle>
              <CardDescription>
                Awards, honors, and milestones earned
              </CardDescription>
            </CardHeader>
            <CardContent>
              {achievements.length > 0 ? (
                <div className="grid gap-4">
                  {achievements.map((achievement, index) => (
                    <div key={index} className="flex items-center gap-4 p-3 border rounded-lg">
                      <Award className="w-8 h-8 text-primary" />
                      <div className="flex-1">
                        <h4 className="font-semibold">{achievement.name}</h4>
                        <p className="text-sm text-muted-foreground">{achievement.description}</p>
                      </div>
                      <Badge>{new Date(achievement.earnedAt).toLocaleDateString()}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No achievements earned yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Military Credits Tab */}
        <TabsContent value="military" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Military Credits
              </CardTitle>
              <CardDescription>
                Credits earned from military experience and training
              </CardDescription>
            </CardHeader>
            <CardContent>
              {militaryCredits.length > 0 ? (
                <div className="space-y-4">
                  {militaryCredits.map((credit, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{credit.courseEquivalent}</h4>
                          <p className="text-sm text-muted-foreground">{credit.militaryExperience}</p>
                          <p className="text-xs text-muted-foreground">
                            Branch: {credit.branch}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline">{credit.creditsAwarded} credits</Badge>
                          <p className="text-sm mt-1">{credit.aceRecommendation}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Shield className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No military credits available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Access History Tab */}
        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Record Access History
              </CardTitle>
              <CardDescription>
                Log of when your educational records were accessed
              </CardDescription>
            </CardHeader>
            <CardContent>
              {accessHistory && accessHistory.length > 0 ? (
                <ScrollArea className="h-64 w-full">
                  <div className="space-y-2">
                    {accessHistory.map((access: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div>
                          <div className="flex items-center gap-2">
                            <Eye className="w-4 h-4" />
                            <span className="font-medium">{access.accessMethod}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {access.recordsAccessed?.join(', ')}
                          </p>
                        </div>
                        <Badge variant="outline">
                          {new Date(access.accessDate).toLocaleString()}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <History className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No access history available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}