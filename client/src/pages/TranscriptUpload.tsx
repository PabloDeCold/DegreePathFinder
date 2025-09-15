import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Upload, 
  FileText, 
  Image, 
  CheckCircle, 
  AlertCircle, 
  User, 
  GraduationCap, 
  BookOpen,
  Calendar,
  TrendingUp,
  School,
  Award
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useGamification } from "@/hooks/use-gamification";
import AchievementToast from "@/components/AchievementToast";
import Celebration from "@/components/Celebration";
import type { TranscriptAnalysis, UploadTranscriptResult, Achievement } from "@shared/schema";

interface UploadRequest {
  studentId: string;
  transcriptText?: string;
  autoCreateStudent: boolean;
  autoCreateCourses: boolean;
  autoEnrollCourses: boolean;
}

export default function TranscriptUpload() {
  const [activeTab, setActiveTab] = useState<"file" | "text">("file");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [transcriptText, setTranscriptText] = useState("");
  const [studentId, setStudentId] = useState("");
  const [autoCreateStudent, setAutoCreateStudent] = useState(true);
  const [autoCreateCourses, setAutoCreateCourses] = useState(true);
  const [autoEnrollCourses, setAutoEnrollCourses] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<UploadTranscriptResult | null>(null);
  const [previewAnalysis, setPreviewAnalysis] = useState<TranscriptAnalysis | null>(null);
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);
  
  // Mock student ID for API calls
  const mockStudentId = "fc376996-defd-419b-8260-1e7bc3db4749";
  
  // Use centralized gamification hook
  const { triggerTranscriptUploaded } = useGamification({
    studentId: mockStudentId,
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

  // File upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (data: { formData: FormData } | { textData: UploadRequest }) => {
      if ('formData' in data) {
        const response = await fetch('/api/upload-transcript', {
          method: 'POST',
          body: data.formData,
        });
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Upload failed');
        }
        return response.json();
      } else {
        const response = await fetch('/api/upload-transcript', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data.textData),
        });
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Processing failed');
        }
        return response.json();
      }
    },
    onSuccess: (result: UploadTranscriptResult) => {
      setAnalysisResult(result);
      setUploadProgress(100);
      
      if (result.success) {
        toast({
          title: "Transcript Processed Successfully!",
          description: result.message,
        });
        
        // Trigger gamification event for transcript upload
        triggerTranscriptUploaded({
          coursesAnalyzed: result.analysis?.courses?.length || 0,
          creditsEarned: result.analysis?.totalCredits || 0
        });
        
        // Invalidate student data queries to refresh the UI
        queryClient.invalidateQueries({ queryKey: ['/api/students'] });
      } else {
        toast({
          title: "Processing Issues",
          description: result.message,
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      setUploadProgress(0);
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Preview analysis mutation (for text input)
  const previewMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await fetch('/api/analyze-transcript-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcriptText: text }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Analysis failed');
      }
      return response.json();
    },
    onSuccess: (result) => {
      setPreviewAnalysis(result.analysis);
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewAnalysis(null);
      setAnalysisResult(null);
    }
  };

  const handleUpload = () => {
    if (!studentId.trim()) {
      toast({
        title: "Student ID Required",
        description: "Please enter a student ID to associate with this transcript.",
        variant: "destructive",
      });
      return;
    }

    if (activeTab === "file" && selectedFile) {
      const formData = new FormData();
      formData.append('transcript', selectedFile);
      formData.append('studentId', studentId);
      formData.append('autoCreateStudent', autoCreateStudent.toString());
      formData.append('autoCreateCourses', autoCreateCourses.toString());
      formData.append('autoEnrollCourses', autoEnrollCourses.toString());

      setUploadProgress(10);
      uploadMutation.mutate({ formData });
    } else if (activeTab === "text" && transcriptText.trim()) {
      setUploadProgress(10);
      uploadMutation.mutate({ 
        textData: {
          studentId,
          transcriptText,
          autoCreateStudent,
          autoCreateCourses,
          autoEnrollCourses,
        }
      });
    } else {
      toast({
        title: "Missing Input",
        description: "Please select a file or enter transcript text.",
        variant: "destructive",
      });
    }
  };

  const handlePreview = () => {
    if (transcriptText.trim()) {
      previewMutation.mutate(transcriptText);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setTranscriptText("");
    setStudentId("");
    setUploadProgress(0);
    setAnalysisResult(null);
    setPreviewAnalysis(null);
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <Image className="h-5 w-5" />;
    }
    return <FileText className="h-5 w-5" />;
  };

  const getGradeColor = (grade: string) => {
    const gradeColors: Record<string, string> = {
      'A': 'bg-green-500/20 text-green-700 border-green-200',
      'B': 'bg-blue-500/20 text-blue-700 border-blue-200',
      'C': 'bg-yellow-500/20 text-yellow-700 border-yellow-200',
      'D': 'bg-orange-500/20 text-orange-700 border-orange-200',
      'F': 'bg-red-500/20 text-red-700 border-red-200',
    };
    const baseGrade = grade.charAt(0).toUpperCase();
    return gradeColors[baseGrade] || 'bg-gray-500/20 text-gray-700 border-gray-200';
  };

  return (
    <div className="p-6 space-y-6 slide-up">
      {/* Header */}
      <div className="flex items-center justify-between slide-up">
        <div>
          <h1 className="text-3xl font-bold gradient-text" data-testid="heading-transcript-upload">
            Transcript Upload & Analysis
          </h1>
          <p className="text-muted-foreground font-medium">
            Upload academic transcripts to automatically populate your academic record
          </p>
        </div>
        <div className="flex items-center gap-4">
          {analysisResult?.success && (
            <Badge variant="default" className="pulse-glow font-semibold" data-testid="badge-upload-success">
              <CheckCircle className="h-3 w-3 mr-1" />
              Upload Complete
            </Badge>
          )}
          <Button variant="outline" onClick={resetForm} data-testid="button-reset-form">
            Start Over
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Interface */}
        <div className="space-y-6">
          {/* Upload Options */}
          <Card className="card-hover glass-effect" data-testid="card-upload-options">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-bold gradient-text">
                <Upload className="h-5 w-5" />
                Upload Transcript
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Student ID Input */}
              <div className="space-y-2">
                <Label htmlFor="student-id" className="font-semibold">Student ID</Label>
                <Input
                  id="student-id"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="Enter student ID (e.g., STU123456)"
                  className="hover-elevate"
                  data-testid="input-student-id"
                />
                <p className="text-xs text-muted-foreground">
                  The student ID from your transcript or a unique identifier
                </p>
              </div>

              <Separator />

              {/* Upload Tabs */}
              <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "file" | "text")}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="file" data-testid="tab-file-upload">
                    <FileText className="h-4 w-4 mr-2" />
                    File Upload
                  </TabsTrigger>
                  <TabsTrigger value="text" data-testid="tab-text-input">
                    <Upload className="h-4 w-4 mr-2" />
                    Text Input
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="file" className="space-y-4">
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover-elevate transition-colors">
                    <input
                      type="file"
                      id="transcript-file"
                      accept=".txt,.pdf,.jpg,.jpeg,.png,.gif,.bmp"
                      onChange={handleFileSelect}
                      className="hidden"
                      data-testid="input-file-upload"
                    />
                    <label 
                      htmlFor="transcript-file"
                      className="cursor-pointer flex flex-col items-center gap-3"
                    >
                      <Upload className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Click to upload transcript</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Supports PDF, text files, and images (JPG, PNG, GIF, BMP)
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">Max file size: 10MB</p>
                      </div>
                    </label>
                  </div>

                  {selectedFile && (
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      {getFileIcon(selectedFile)}
                      <div className="flex-1">
                        <p className="font-medium">{selectedFile.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="text" className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="transcript-text" className="font-semibold">Transcript Text</Label>
                    <Textarea
                      id="transcript-text"
                      value={transcriptText}
                      onChange={(e) => setTranscriptText(e.target.value)}
                      placeholder="Paste your transcript text here..."
                      rows={8}
                      className="hover-elevate font-mono"
                      data-testid="textarea-transcript-text"
                    />
                  </div>
                  
                  <Button
                    variant="outline"
                    onClick={handlePreview}
                    disabled={!transcriptText.trim() || previewMutation.isPending}
                    className="w-full"
                    data-testid="button-preview-analysis"
                  >
                    {previewMutation.isPending ? "Analyzing..." : "Preview Analysis"}
                  </Button>
                </TabsContent>
              </Tabs>

              <Separator />

              {/* Processing Options */}
              <div className="space-y-4">
                <h3 className="font-semibold">Processing Options</h3>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-create-student" className="font-medium">
                      Auto-create student record
                    </Label>
                    <Switch
                      id="auto-create-student"
                      checked={autoCreateStudent}
                      onCheckedChange={setAutoCreateStudent}
                      data-testid="switch-auto-create-student"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-create-courses" className="font-medium">
                      Auto-create missing courses
                    </Label>
                    <Switch
                      id="auto-create-courses"
                      checked={autoCreateCourses}
                      onCheckedChange={setAutoCreateCourses}
                      data-testid="switch-auto-create-courses"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-enroll-courses" className="font-medium">
                      Auto-enroll in courses
                    </Label>
                    <Switch
                      id="auto-enroll-courses"
                      checked={autoEnrollCourses}
                      onCheckedChange={setAutoEnrollCourses}
                      data-testid="switch-auto-enroll-courses"
                    />
                  </div>
                </div>
              </div>

              {/* Upload Progress */}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Processing...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="progress-glow" />
                </div>
              )}

              {/* Upload Button */}
              <Button
                onClick={handleUpload}
                disabled={
                  uploadMutation.isPending || 
                  !studentId.trim() ||
                  (activeTab === "file" && !selectedFile) ||
                  (activeTab === "text" && !transcriptText.trim())
                }
                className="w-full"
                data-testid="button-upload-transcript"
              >
                {uploadMutation.isPending ? "Processing..." : "Process Transcript"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Analysis Results */}
        <div className="space-y-6">
          {(previewAnalysis || analysisResult?.analysis) && (
            <Card className="card-hover glass-effect" data-testid="card-analysis-results">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-bold gradient-text">
                  <School className="h-5 w-5" />
                  {previewAnalysis ? "Analysis Preview" : "Processing Results"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  {(() => {
                    const analysis = analysisResult?.analysis || previewAnalysis;
                    if (!analysis) return null;

                    return (
                      <div className="space-y-6">
                        {/* Student & Institution Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span className="font-semibold">Student Information</span>
                            </div>
                            <div className="pl-6 space-y-1">
                              <p><span className="text-muted-foreground">Name:</span> <span className="font-medium">{analysis.studentName}</span></p>
                              <p><span className="text-muted-foreground">ID:</span> <span className="font-medium">{analysis.studentId}</span></p>
                              {analysis.gpa && <p><span className="text-muted-foreground">GPA:</span> <span className="font-medium">{analysis.gpa}</span></p>}
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <GraduationCap className="h-4 w-4 text-muted-foreground" />
                              <span className="font-semibold">Academic Program</span>
                            </div>
                            <div className="pl-6 space-y-1">
                              <p><span className="text-muted-foreground">Institution:</span> <span className="font-medium">{analysis.institutionName}</span></p>
                              <p><span className="text-muted-foreground">Degree:</span> <span className="font-medium">{analysis.degreeLevel} in {analysis.major}</span></p>
                              {analysis.concentration && <p><span className="text-muted-foreground">Concentration:</span> <span className="font-medium">{analysis.concentration}</span></p>}
                              <p><span className="text-muted-foreground">Total Credits:</span> <span className="font-medium">{analysis.totalCredits}</span></p>
                            </div>
                          </div>
                        </div>

                        <Separator />

                        {/* Course List */}
                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                            <span className="font-semibold">Courses ({analysis.courses.length})</span>
                          </div>
                          
                          <div className="space-y-3">
                            {analysis.courses
                              .sort((a, b) => b.year - a.year || a.semester.localeCompare(b.semester))
                              .map((course, index) => (
                              <div 
                                key={`${course.courseCode}-${course.semester}-${course.year}`}
                                className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                                style={{animationDelay: `${index * 50}ms`}}
                              >
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-sm gradient-text">{course.courseCode}</span>
                                    {course.transferCredit && (
                                      <Badge variant="outline" className="text-xs">Transfer</Badge>
                                    )}
                                  </div>
                                  <p className="text-sm font-medium text-foreground leading-tight">{course.title}</p>
                                  <p className="text-xs text-muted-foreground">{course.department} • {course.semester} {course.year}</p>
                                </div>
                                <div className="flex items-center gap-2 ml-3">
                                  <Badge variant="outline" className="text-xs">{course.credits} cr</Badge>
                                  <Badge 
                                    variant="outline" 
                                    className={`text-xs font-medium ${getGradeColor(course.grade)}`}
                                  >
                                    {course.grade}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Processing Summary (only for completed uploads) */}
                        {analysisResult && (
                          <>
                            <Separator />
                            <div className="space-y-4">
                              <div className="flex items-center gap-2">
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                                <span className="font-semibold">Processing Summary</span>
                              </div>
                              
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="text-center p-3 bg-muted/30 rounded-lg">
                                  <div className="text-2xl font-bold text-primary">{analysisResult.createdStudent ? "1" : "0"}</div>
                                  <div className="text-xs text-muted-foreground">Student Created</div>
                                </div>
                                <div className="text-center p-3 bg-muted/30 rounded-lg">
                                  <div className="text-2xl font-bold text-primary">{analysisResult.createdCourses}</div>
                                  <div className="text-xs text-muted-foreground">Courses Added</div>
                                </div>
                                <div className="text-center p-3 bg-muted/30 rounded-lg">
                                  <div className="text-2xl font-bold text-primary">{analysisResult.enrolledCourses}</div>
                                  <div className="text-xs text-muted-foreground">Enrollments</div>
                                </div>
                                <div className="text-center p-3 bg-muted/30 rounded-lg">
                                  <div className="text-2xl font-bold text-primary">{analysis.courses.length}</div>
                                  <div className="text-xs text-muted-foreground">Total Courses</div>
                                </div>
                              </div>

                              {analysisResult.errors.length > 0 && (
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 text-destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <span className="font-medium">Processing Errors</span>
                                  </div>
                                  <ul className="list-disc pl-6 space-y-1">
                                    {analysisResult.errors.map((error, index) => (
                                      <li key={index} className="text-sm text-destructive">{error}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })()}
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          {!previewAnalysis && !analysisResult && (
            <Card className="card-hover glass-effect opacity-50">
              <CardContent className="p-8 text-center">
                <Award className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="font-semibold mb-2">Analysis Results</h3>
                <p className="text-muted-foreground">Upload a transcript to see detailed analysis and processing results</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}