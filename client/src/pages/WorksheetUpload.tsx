import { useState, useCallback, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  User, 
  GraduationCap, 
  BookOpen,
  Calendar,
  TrendingUp,
  School,
  Award,
  FileUp,
  X,
  AlertTriangle
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useGamification } from "@/hooks/use-gamification";
import AchievementToast from "@/components/AchievementToast";
import Celebration from "@/components/Celebration";
import type { WorksheetAnalysisResult, Achievement } from "@shared/schema";
import { getAuthContext } from "@/lib/queryClient";

interface WorksheetUploadRequest {
  studentId: string;
  autoMapCourses: boolean;
  autoCreateOverrides: boolean;
  validateAgainstCatalog: boolean;
  forceReprocessing: boolean;
}

export default function WorksheetUpload() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [autoMapCourses, setAutoMapCourses] = useState(true);
  const [autoCreateOverrides, setAutoCreateOverrides] = useState(false);
  const [validateAgainstCatalog, setValidateAgainstCatalog] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<WorksheetAnalysisResult | null>(null);
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);
  
  // SECURITY: Use authenticated student ID instead of hardcoded value
  const authContext = useMemo(() => getAuthContext(), []);
  const studentId = useMemo(() => authContext?.studentId || "", [authContext]);
  
  // Use centralized gamification hook
  const { triggerTranscriptUploaded } = useGamification({
    studentId: studentId,
    onAchievementUnlocked: (achievements) => {
      setNewAchievements(achievements);
      setCelebrationActive(true);
    },
    onCelebration: () => {
      setCelebrationActive(true);
    }
  });
  
  const handleCelebrationComplete = () => {
    setCelebrationActive(false);
    setNewAchievements([]);
  };

  const queryClient = useQueryClient();
  const { toast } = useToast();

  // File validation
  const validateFile = (file: File): string | null => {
    if (!file.type.includes('pdf') && !file.type.includes('text')) {
      return "Only PDF and text files are supported";
    }
    if (file.size > 10 * 1024 * 1024) { // 10MB
      return "File size must be less than 10MB";
    }
    return null;
  };

  // Drag and drop handlers
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const error = validateFile(file);
      if (error) {
        toast({
          title: "Invalid File",
          description: error,
          variant: "destructive"
        });
        return;
      }
      setSelectedFile(file);
    }
  }, [toast]);

  // File selection handler
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const error = validateFile(file);
      if (error) {
        toast({
          title: "Invalid File",
          description: error,
          variant: "destructive"
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  // File upload mutation
  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFile) {
        throw new Error('No file selected');
      }

      const formData = new FormData();
      formData.append('worksheet', selectedFile);
      formData.append('studentId', studentId || mockStudentId);
      formData.append('autoMapCourses', autoMapCourses.toString());
      formData.append('autoCreateOverrides', autoCreateOverrides.toString());
      formData.append('validateAgainstCatalog', validateAgainstCatalog.toString());
      formData.append('forceReprocessing', 'false');

      const response = await fetch('/api/upload-worksheet', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }
      
      return response.json() as Promise<WorksheetAnalysisResult>;
    },
    onMutate: () => {
      setUploadProgress(10);
    },
    onSuccess: (result: WorksheetAnalysisResult) => {
      setAnalysisResult(result);
      setUploadProgress(100);
      
      toast({
        title: "Worksheet Processed Successfully!",
        description: `${result.integrationSummary.coursesIdentified} courses identified, ${result.integrationSummary.coursesMatched} mapped to catalog`,
      });
      
      // Trigger gamification event
      triggerTranscriptUploaded({
        coursesAnalyzed: result.integrationSummary.coursesIdentified,
        creditsEarned: result.mappedCourses.reduce((sum, course) => sum + course.creditValue, 0)
      });
      
      // Invalidate queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: ['/api/students'] });
    },
    onError: (error: Error) => {
      setUploadProgress(0);
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleUpload = () => {
    if (!selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select a worksheet file to upload",
        variant: "destructive"
      });
      return;
    }
    uploadMutation.mutate();
  };

  const removeFile = () => {
    setSelectedFile(null);
    setUploadProgress(0);
    setAnalysisResult(null);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Page Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold gradient-text">Advisor Worksheet Upload</h1>
        <p className="text-muted-foreground">
          Upload your advisor worksheet to automatically analyze degree requirements, course completion, and transfer credits.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileUp className="w-5 h-5" />
              Upload Worksheet
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Drag and Drop Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive 
                  ? 'border-primary bg-primary/5' 
                  : selectedFile 
                    ? 'border-green-500 bg-green-50 dark:bg-green-950/20' 
                    : 'border-muted-foreground/25 hover:border-primary/50'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              data-testid="worksheet-drop-zone"
            >
              {selectedFile ? (
                <div className="space-y-4">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
                  <div>
                    <p className="font-medium">{selectedFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={removeFile} data-testid="button-remove-file">
                    <X className="w-4 h-4 mr-2" />
                    Remove File
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <Upload className="w-12 h-12 text-muted-foreground mx-auto" />
                  <div>
                    <p className="text-lg font-medium">Drop your worksheet here</p>
                    <p className="text-sm text-muted-foreground">
                      or click to browse files
                    </p>
                  </div>
                  <input
                    type="file"
                    accept=".pdf,.txt"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="worksheet-file-input"
                    data-testid="input-worksheet-file"
                  />
                  <Label 
                    htmlFor="worksheet-file-input"
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    Browse Files
                  </Label>
                </div>
              )}
            </div>

            {/* Upload Progress */}
            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Processing worksheet...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} />
              </div>
            )}

            {/* Upload Settings */}
            <div className="space-y-4 border-t pt-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="auto-map-courses">Auto-map courses to catalog</Label>
                  <Switch
                    id="auto-map-courses"
                    checked={autoMapCourses}
                    onCheckedChange={setAutoMapCourses}
                    data-testid="switch-auto-map-courses"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="validate-catalog">Validate against catalog</Label>
                  <Switch
                    id="validate-catalog"
                    checked={validateAgainstCatalog}
                    onCheckedChange={setValidateAgainstCatalog}
                    data-testid="switch-validate-catalog"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="auto-create-overrides">Auto-create requirement overrides</Label>
                  <Switch
                    id="auto-create-overrides"
                    checked={autoCreateOverrides}
                    onCheckedChange={setAutoCreateOverrides}
                    data-testid="switch-auto-create-overrides"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="student-id">Student ID (optional)</Label>
                <Input
                  id="student-id"
                  placeholder="Leave empty to use default student"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  data-testid="input-student-id"
                />
              </div>
            </div>

            {/* Upload Button */}
            <Button 
              onClick={handleUpload}
              disabled={!selectedFile || uploadMutation.isPending}
              className="w-full"
              size="lg"
              data-testid="button-upload-worksheet"
            >
              {uploadMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Worksheet
                </>
              )}
            </Button>

            {/* File Format Info */}
            <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
              <p className="font-medium mb-1">Supported formats:</p>
              <ul className="space-y-1 text-xs">
                <li>• PDF advisor worksheets (recommended)</li>
                <li>• Text files (.txt)</li>
                <li>• Maximum file size: 10MB</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Analysis Results */}
        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analysisResult ? (
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-6">
                  {/* Worksheet Info */}
                  <div className="space-y-3">
                    <h3 className="font-semibold">Worksheet Information</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Type:</span>
                        <Badge variant="outline" className="ml-2">
                          {analysisResult.worksheetUpload.worksheetType}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Catalog Year:</span>
                        <span className="ml-2 font-medium">
                          {analysisResult.worksheetUpload.catalogYear || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Integration Summary */}
                  <div className="space-y-3">
                    <h3 className="font-semibold">Integration Summary</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-primary">
                          {analysisResult.integrationSummary.coursesIdentified}
                        </div>
                        <div className="text-sm text-muted-foreground">Courses Identified</div>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">
                          {analysisResult.integrationSummary.coursesMatched}
                        </div>
                        <div className="text-sm text-muted-foreground">Mapped to Catalog</div>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">
                          {analysisResult.integrationSummary.transferCreditsFound}
                        </div>
                        <div className="text-sm text-muted-foreground">Transfer Credits</div>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-orange-600">
                          {analysisResult.integrationSummary.overridesDetected}
                        </div>
                        <div className="text-sm text-muted-foreground">Requirement Overrides</div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Validation Issues */}
                  {analysisResult.validationIssues.length > 0 && (
                    <>
                      <div className="space-y-3">
                        <h3 className="font-semibold flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          Validation Issues
                        </h3>
                        <div className="space-y-2">
                          {analysisResult.validationIssues.map((issue, index) => (
                            <div key={index} className={`p-3 rounded-lg border ${
                              issue.type === 'error' ? 'bg-red-50 border-red-200 dark:bg-red-950/20' :
                              issue.type === 'warning' ? 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20' :
                              'bg-blue-50 border-blue-200 dark:bg-blue-950/20'
                            }`}>
                              <div className="flex items-start gap-2">
                                {issue.type === 'error' ? (
                                  <AlertCircle className="w-4 h-4 text-red-500 mt-0.5" />
                                ) : issue.type === 'warning' ? (
                                  <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                                ) : (
                                  <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5" />
                                )}
                                <div className="flex-1">
                                  <p className="text-sm">{issue.message}</p>
                                  {issue.courseCode && (
                                    <p className="text-xs text-muted-foreground">Course: {issue.courseCode}</p>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <Separator />
                    </>
                  )}

                  {/* Recommendations */}
                  {analysisResult.recommendations.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-semibold">Recommendations</h3>
                      <div className="space-y-2">
                        {analysisResult.recommendations.map((rec, index) => (
                          <div key={index} className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200">
                            <div className="flex items-start gap-2">
                              <Award className="w-4 h-4 text-blue-500 mt-0.5" />
                              <div className="flex-1">
                                <p className="text-sm">{rec.message}</p>
                                <Badge 
                                  variant={rec.actionRequired ? "destructive" : "secondary"} 
                                  className="mt-1 text-xs"
                                >
                                  {rec.actionRequired ? "Action Required" : "Optional"}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Actions */}
                  <div className="grid grid-cols-2 gap-3 pt-4">
                    <Button variant="outline" size="sm" className="w-full">
                      <FileText className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                    <Button variant="outline" size="sm" className="w-full">
                      <GraduationCap className="w-4 h-4 mr-2" />
                      Update Audit
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Upload a worksheet to see analysis results</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Achievement celebrations */}
      {celebrationActive && (
        <Celebration onComplete={handleCelebrationComplete} />
      )}
      
      {newAchievements.map((achievement) => (
        <AchievementToast
          key={achievement.id}
          achievement={achievement}
          onClose={() => setNewAchievements(prev => prev.filter(a => a.id !== achievement.id))}
        />
      ))}
    </div>
  );
}