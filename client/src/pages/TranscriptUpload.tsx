import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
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
  Award,
  Shield,
  MapPin,
  Clock,
  Star,
  Target,
  Zap,
  Medal,
  Flag,
  Crosshair
} from "lucide-react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useGamification } from "@/hooks/use-gamification";
import AchievementToast from "@/components/AchievementToast";
import Celebration from "@/components/Celebration";
import { apiRequest, getAuthContext } from "@/lib/queryClient";
import type { 
  TranscriptAnalysis, 
  UploadTranscriptResult, 
  Achievement,
  JstUploadResult,
  JstAnalysis,
  MilitaryBranch,
  MilitaryService,
  JstUploadRequest
} from "@shared/schema";
import { jstUploadRequestSchema } from "@shared/schema";

interface UploadRequest {
  studentId: string;
  transcriptText?: string;
  autoCreateStudent: boolean;
  autoCreateCourses: boolean;
  autoEnrollCourses: boolean;
}

// Using JstUploadRequest type from shared/schema.ts instead of local interface

export default function TranscriptUpload() {
  const [activeTab, setActiveTab] = useState<"file" | "text" | "jst">("file");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [transcriptText, setTranscriptText] = useState("");
  const [jstText, setJstText] = useState("");
  
  // SECURITY: Use authenticated student ID instead of hardcoded value
  const authContext = useMemo(() => getAuthContext(), []);
  const studentId = useMemo(() => authContext?.studentId || "", [authContext]);
  
  // Traditional transcript settings
  const [autoCreateStudent, setAutoCreateStudent] = useState(true);
  const [autoCreateCourses, setAutoCreateCourses] = useState(true);
  const [autoEnrollCourses, setAutoEnrollCourses] = useState(true);
  
  // JST-specific settings
  const [militaryBranch, setMilitaryBranch] = useState<MilitaryBranch | "">("");
  const [primaryMos, setPrimaryMos] = useState("");
  const [primaryMosTitle, setPrimaryMosTitle] = useState("");
  
  // JST form validation with zodResolver
  const jstForm = useForm<JstUploadRequest>({
    resolver: zodResolver(jstUploadRequestSchema),
    defaultValues: {
      studentId: "",
      autoCreateMilitaryCredits: true,
      autoApplyAceRecommendations: true,
      militaryService: {
        branch: undefined,
        primaryMos: "",
        primaryMosTitle: "",
        entryDate: "",
        separationDate: "",
        finalRank: ""
      }
    }
  });
  const [entryDate, setEntryDate] = useState("");
  const [separationDate, setSeparationDate] = useState("");
  const [finalRank, setFinalRank] = useState("");
  const [autoCreateMilitaryCredits, setAutoCreateMilitaryCredits] = useState(true);
  const [autoApplyAceRecommendations, setAutoApplyAceRecommendations] = useState(true);
  
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<UploadTranscriptResult | null>(null);
  const [jstResult, setJstResult] = useState<JstUploadResult | null>(null);
  const [previewAnalysis, setPreviewAnalysis] = useState<TranscriptAnalysis | null>(null);
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);
  
  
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

  // Query for military branch information
  const { data: militaryBranches } = useQuery({
    queryKey: ['/api/jst/branches'],
    queryFn: async () => {
      const response = await fetch('/api/jst/branches');
      if (!response.ok) throw new Error('Failed to fetch military branches');
      return response.json();
    }
  });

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

  // JST upload mutation using apiRequest
  const jstUploadMutation = useMutation({
    mutationFn: async (data: { formData: FormData } | { jstData: JstUploadRequest }) => {
      if ('formData' in data) {
        // For file uploads, we need to use fetch since apiRequest doesn't handle FormData properly
        const response = await fetch('/api/upload-jst', {
          method: 'POST',
          body: data.formData,
          credentials: 'include',
        });
        if (!response.ok) {
          const error = await response.json().catch(() => ({ message: response.statusText }));
          throw new Error(error.message || 'JST upload failed');
        }
        return response.json();
      } else {
        // For JSON data, use apiRequest
        const response = await apiRequest('POST', '/api/upload-jst', data.jstData);
        return response.json();
      }
    },
    onSuccess: (result: JstUploadResult) => {
      setJstResult(result);
      setUploadProgress(100);
      
      if (result.success) {
        toast({
          title: "JST Processed Successfully!",
          description: result.message,
        });
        
        // Trigger gamification event for JST upload
        if (result.jstAnalysis?.militaryEducation?.length) {
          triggerTranscriptUploaded({
            coursesAnalyzed: result.jstAnalysis.militaryEducation.length,
            creditsEarned: result.creditEvaluation?.transferableCredits || 0
          });
        }
        
        // Invalidate student data queries to refresh the UI
        queryClient.invalidateQueries({ queryKey: ['/api/students'] });
      } else {
        toast({
          title: "JST Processing Issues",
          description: result.message,
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      setUploadProgress(0);
      toast({
        title: "JST Upload Failed",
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
    } else if (activeTab === "jst" && (selectedFile || jstText.trim())) {
      if (selectedFile) {
        // Handle JST file upload
        const formData = new FormData();
        formData.append('jstFile', selectedFile);
        formData.append('studentId', studentId);
        formData.append('autoCreateMilitaryCredits', autoCreateMilitaryCredits.toString());
        formData.append('autoApplyAceRecommendations', autoApplyAceRecommendations.toString());
        
        // Add military service information
        if (militaryBranch) formData.append('militaryService.branch', militaryBranch);
        if (entryDate) formData.append('militaryService.entryDate', entryDate);
        if (separationDate) formData.append('militaryService.separationDate', separationDate);
        if (finalRank) formData.append('militaryService.finalRank', finalRank);
        if (primaryMos) formData.append('militaryService.primaryMos', primaryMos);
        if (primaryMosTitle) formData.append('militaryService.primaryMosTitle', primaryMosTitle);

        setUploadProgress(10);
        jstUploadMutation.mutate({ formData });
      } else if (jstText.trim()) {
        // Handle JST text input
        const militaryService = {
          branch: militaryBranch || undefined,
          entryDate: entryDate || undefined,
          separationDate: separationDate || undefined,
          finalRank: finalRank || undefined,
          primaryMos: primaryMos || undefined,
          primaryMosTitle: primaryMosTitle || undefined,
        };
        
        setUploadProgress(10);
        jstUploadMutation.mutate({ 
          jstData: {
            studentId,
            jstText,
            militaryService,
            autoCreateMilitaryCredits,
            autoApplyAceRecommendations,
          }
        });
      }
    } else {
      const missingField = activeTab === "jst" ? "JST document or text" : 
                          activeTab === "file" ? "file" : "transcript text";
      toast({
        title: "Missing Input",
        description: `Please provide ${missingField}.`,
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
    setJstText("");
    setStudentId("");
    setUploadProgress(0);
    setAnalysisResult(null);
    setJstResult(null);
    setPreviewAnalysis(null);
    
    // Reset military service information
    setMilitaryBranch("");
    setPrimaryMos("");
    setPrimaryMosTitle("");
    setEntryDate("");
    setSeparationDate("");
    setFinalRank("");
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
          {jstResult?.success && (
            <Badge variant="default" className="pulse-glow font-semibold bg-gradient-to-r from-primary to-secondary" data-testid="badge-jst-success">
              <Shield className="h-3 w-3 mr-1" />
              JST Processed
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
              <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "file" | "text" | "jst")}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="file" data-testid="tab-file-upload">
                    <FileText className="h-4 w-4 mr-2" />
                    File Upload
                  </TabsTrigger>
                  <TabsTrigger value="text" data-testid="tab-text-input">
                    <Upload className="h-4 w-4 mr-2" />
                    Text Input
                  </TabsTrigger>
                  <TabsTrigger value="jst" data-testid="tab-jst-upload">
                    <Shield className="h-4 w-4 mr-2" />
                    Military JST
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

                <TabsContent value="jst" className="space-y-6">
                  {/* Military Service Information */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                      <Shield className="h-5 w-5 text-primary" />
                      <h3 className="font-semibold gradient-text">Military Service Information</h3>
                      <Flag className="h-4 w-4 text-muted-foreground" />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="military-branch" className="font-medium">Branch of Service</Label>
                        <Select value={militaryBranch} onValueChange={(value) => setMilitaryBranch(value as MilitaryBranch)}>
                          <SelectTrigger className="hover-elevate" data-testid="select-military-branch">
                            <SelectValue placeholder="Select military branch" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="army">
                              Army
                            </SelectItem>
                            <SelectItem value="navy">
                              Navy
                            </SelectItem>
                            <SelectItem value="air_force">
                              Air Force
                            </SelectItem>
                            <SelectItem value="marines">
                              Marines
                            </SelectItem>
                            <SelectItem value="coast_guard">
                              Coast Guard
                            </SelectItem>
                            <SelectItem value="space_force">
                              Space Force
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="final-rank" className="font-medium">Final Rank/Grade</Label>
                        <Input
                          id="final-rank"
                          value={finalRank}
                          onChange={(e) => setFinalRank(e.target.value)}
                          placeholder="e.g., E-5, O-3, W-2"
                          className="hover-elevate"
                          data-testid="input-final-rank"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="entry-date" className="font-medium">Service Entry Date</Label>
                        <Input
                          id="entry-date"
                          type="date"
                          value={entryDate}
                          onChange={(e) => setEntryDate(e.target.value)}
                          className="hover-elevate"
                          data-testid="input-entry-date"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="separation-date" className="font-medium">Separation Date</Label>
                        <Input
                          id="separation-date"
                          type="date"
                          value={separationDate}
                          onChange={(e) => setSeparationDate(e.target.value)}
                          className="hover-elevate"
                          data-testid="input-separation-date"
                        />
                        <p className="text-xs text-muted-foreground">Leave blank if still active</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="primary-mos" className="font-medium">Primary MOS/Rate/AFSC</Label>
                        <Input
                          id="primary-mos"
                          value={primaryMos}
                          onChange={(e) => setPrimaryMos(e.target.value)}
                          placeholder="e.g., 25B, IT, 3D1X2"
                          className="hover-elevate"
                          data-testid="input-primary-mos"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="primary-mos-title" className="font-medium">MOS Title</Label>
                        <Input
                          id="primary-mos-title"
                          value={primaryMosTitle}
                          onChange={(e) => setPrimaryMosTitle(e.target.value)}
                          placeholder="e.g., Information Technology Specialist"
                          className="hover-elevate"
                          data-testid="input-primary-mos-title"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  {/* JST Document Upload */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Medal className="h-5 w-5 text-primary" />
                      <h3 className="font-semibold gradient-text">JST Document</h3>
                    </div>
                    
                    <div className="border-2 border-dashed border-primary/25 rounded-lg p-6 text-center hover-elevate transition-colors bg-gradient-to-br from-primary/5 to-secondary/5">
                      <input
                        type="file"
                        id="jst-file"
                        accept=".txt,.pdf,.jpg,.jpeg,.png,.gif,.bmp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setSelectedFile(file);
                            setAnalysisResult(null);
                            setJstResult(null);
                          }
                        }}
                        className="hidden"
                        data-testid="input-jst-file"
                      />
                      <label 
                        htmlFor="jst-file"
                        className="cursor-pointer flex flex-col items-center gap-3"
                      >
                        <div className="p-3 bg-primary/10 rounded-full">
                          <Upload className="h-8 w-8 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium gradient-text">Upload JST Document</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            Joint Service Transcript (PDF, image, or text file)
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">Max file size: 10MB</p>
                        </div>
                      </label>
                    </div>
                    
                    {/* JST Text Input Alternative */}
                    <div className="text-center text-sm text-muted-foreground">or</div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="jst-text" className="font-medium">Paste JST Text</Label>
                      <Textarea
                        id="jst-text"
                        value={jstText}
                        onChange={(e) => setJstText(e.target.value)}
                        placeholder="Copy and paste your JST content here..."
                        rows={6}
                        className="hover-elevate font-mono"
                        data-testid="textarea-jst-text"
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <Separator />

              {/* Processing Options */}
              <div className="space-y-4">
                <h3 className="font-semibold">Processing Options</h3>
                
                {activeTab === "jst" ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-create-military-credits" className="font-medium">
                        Auto-create military credits
                      </Label>
                      <Switch
                        id="auto-create-military-credits"
                        checked={autoCreateMilitaryCredits}
                        onCheckedChange={setAutoCreateMilitaryCredits}
                        data-testid="switch-auto-create-military-credits"
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-apply-ace" className="font-medium">
                        Apply ACE recommendations
                      </Label>
                      <Switch
                        id="auto-apply-ace"
                        checked={autoApplyAceRecommendations}
                        onCheckedChange={setAutoApplyAceRecommendations}
                        data-testid="switch-auto-apply-ace"
                      />
                    </div>
                    
                    <div className="p-3 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border border-primary/20">
                      <div className="flex items-center gap-2 mb-2">
                        <Award className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium gradient-text">Military Credit Processing</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Your JST will be analyzed for ACE-recommended credits and military training equivalencies.
                        Credits will be mapped to civilian academic subjects for degree application.
                      </p>
                    </div>
                  </div>
                ) : (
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
                )}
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
                  (uploadMutation.isPending || jstUploadMutation.isPending) || 
                  !studentId.trim() ||
                  (activeTab === "file" && !selectedFile) ||
                  (activeTab === "text" && !transcriptText.trim()) ||
                  (activeTab === "jst" && !selectedFile && !jstText.trim())
                }
                className="w-full"
                data-testid="button-upload-transcript"
              >
                {(uploadMutation.isPending || jstUploadMutation.isPending) ? "Processing..." : 
                 activeTab === "jst" ? "Process JST" : "Process Transcript"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Analysis Results */}
        <div className="space-y-6">
          {/* JST Results */}
          {jstResult && (
            <Card className="card-hover glass-effect" data-testid="card-jst-results">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-bold gradient-text">
                  <Shield className="h-5 w-5" />
                  JST Analysis Results
                  <Badge variant="default" className="ml-2">
                    <Medal className="h-3 w-3 mr-1" />
                    Military Service
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[700px]">
                  {jstResult.success && jstResult.jstAnalysis ? (
                    <div className="space-y-6">
                      {/* Service Member Information */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span className="font-semibold">Service Member</span>
                          </div>
                          <div className="pl-6 space-y-1">
                            <p><span className="text-muted-foreground">Name:</span> <span className="font-medium">{jstResult.jstAnalysis.serviceMember?.name || 'Not provided'}</span></p>
                            <p><span className="text-muted-foreground">Branch:</span> 
                              <Badge variant="outline" className="ml-2 capitalize">
                                {jstResult.jstAnalysis.serviceMember?.branch === 'army' && <Star className="h-3 w-3 mr-1 text-green-600" />}
                                {jstResult.jstAnalysis.serviceMember?.branch === 'navy' && <Target className="h-3 w-3 mr-1 text-blue-600" />}
                                {jstResult.jstAnalysis.serviceMember?.branch === 'air_force' && <Zap className="h-3 w-3 mr-1 text-sky-600" />}
                                {jstResult.jstAnalysis.serviceMember?.branch === 'marines' && <Crosshair className="h-3 w-3 mr-1 text-red-600" />}
                                {jstResult.jstAnalysis.serviceMember?.branch === 'coast_guard' && <Shield className="h-3 w-3 mr-1 text-orange-600" />}
                                {jstResult.jstAnalysis.serviceMember?.branch === 'space_force' && <Star className="h-3 w-3 mr-1 text-purple-600" />}
                                {jstResult.jstAnalysis.serviceMember?.branch?.replace('_', ' ') || 'Unknown'}
                              </Badge>
                            </p>
                            {jstResult.jstAnalysis.serviceMember?.finalRank && (
                              <p><span className="text-muted-foreground">Final Rank:</span> <span className="font-medium">{jstResult.jstAnalysis.serviceMember.finalRank}</span></p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="font-semibold">Service Period</span>
                          </div>
                          <div className="pl-6 space-y-1">
                            {jstResult.jstAnalysis.serviceMember?.entryDate && (
                              <p><span className="text-muted-foreground">Entry:</span> <span className="font-medium">{new Date(jstResult.jstAnalysis.serviceMember.entryDate).toLocaleDateString()}</span></p>
                            )}
                            {jstResult.jstAnalysis.serviceMember?.separationDate ? (
                              <p><span className="text-muted-foreground">Separation:</span> <span className="font-medium">{new Date(jstResult.jstAnalysis.serviceMember.separationDate).toLocaleDateString()}</span></p>
                            ) : (
                              <p><span className="text-muted-foreground">Status:</span> <Badge variant="outline" className="text-green-600">Active Duty</Badge></p>
                            )}
                          </div>
                        </div>
                      </div>

                      <Separator />

                      {/* Credit Summary */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center p-4 bg-gradient-to-br from-green-500/10 to-green-400/5 rounded-lg border border-green-200/20">
                          <div className="text-2xl font-bold text-green-600">{jstResult.creditEvaluation?.totalMilitaryCredits || 0}</div>
                          <div className="text-xs text-muted-foreground font-medium">Total Military Credits</div>
                        </div>
                        <div className="text-center p-4 bg-gradient-to-br from-blue-500/10 to-blue-400/5 rounded-lg border border-blue-200/20">
                          <div className="text-2xl font-bold text-blue-600">{jstResult.creditEvaluation?.aceRecommendedCredits || 0}</div>
                          <div className="text-xs text-muted-foreground font-medium">ACE Recommended</div>
                        </div>
                        <div className="text-center p-4 bg-gradient-to-br from-primary/10 to-secondary/5 rounded-lg border border-primary/20">
                          <div className="text-2xl font-bold text-primary">{jstResult.creditEvaluation?.transferableCredits || 0}</div>
                          <div className="text-xs text-muted-foreground font-medium">Transferable Credits</div>
                        </div>
                        <div className="text-center p-4 bg-gradient-to-br from-orange-500/10 to-orange-400/5 rounded-lg border border-orange-200/20">
                          <div className="text-2xl font-bold text-orange-600">{jstResult.jstAnalysis.militaryEducation?.length || 0}</div>
                          <div className="text-xs text-muted-foreground font-medium">Military Courses</div>
                        </div>
                      </div>

                      <Separator />

                      {/* Military Education */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold">Military Education & Training ({jstResult.jstAnalysis.militaryEducation?.length || 0})</span>
                        </div>
                        
                        <div className="space-y-3">
                          {jstResult.jstAnalysis.militaryEducation?.map((course, index) => (
                            <div 
                              key={`${course.courseCode}-${index}`}
                              className="flex items-center justify-between p-4 border rounded-lg hover-elevate bg-gradient-to-r from-muted/30 to-transparent"
                              style={{animationDelay: `${index * 50}ms`}}
                            >
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="font-bold text-sm gradient-text">{course.courseCode}</span>
                                  {course.aceRecommendation && (
                                    <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                      <Award className="h-2 w-2 mr-1" />
                                      ACE
                                    </Badge>
                                  )}
                                  <Badge variant="outline" className="text-xs capitalize">
                                    {course.branch?.replace('_', ' ')}
                                  </Badge>
                                </div>
                                <p className="text-sm font-medium text-foreground leading-tight">{course.courseTitle}</p>
                                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                  <span>{course.institutionName}</span>
                                  {course.completionDate && (
                                    <span className="flex items-center gap-1">
                                      <Calendar className="h-3 w-3" />
                                      {new Date(course.completionDate).toLocaleDateString()}
                                    </span>
                                  )}
                                  {course.contactHours && (
                                    <span className="flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {course.contactHours} hrs
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 ml-3">
                                {course.creditHours && (
                                  <Badge variant="outline" className="text-xs font-medium">{course.creditHours} cr</Badge>
                                )}
                                {course.grade && (
                                  <Badge 
                                    variant="outline" 
                                    className="text-xs font-medium bg-green-50 text-green-700 border-green-200"
                                  >
                                    {course.grade}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Credit Breakdown by Subject */}
                      {jstResult.creditEvaluation?.creditsBySubject && Object.keys(jstResult.creditEvaluation.creditsBySubject).length > 0 && (
                        <>
                          <Separator />
                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <TrendingUp className="h-4 w-4 text-muted-foreground" />
                              <span className="font-semibold">Credit Distribution by Subject Area</span>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {Object.entries(jstResult.creditEvaluation.creditsBySubject).map(([subject, credits]) => (
                                <div key={subject} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                                  <span className="text-sm font-medium capitalize">{subject.replace('_', ' ')}</span>
                                  <Badge variant="outline" className="font-bold">{credits} credits</Badge>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      {/* Degree Applications */}
                      {jstResult.degreeApplications && jstResult.degreeApplications.length > 0 && (
                        <>
                          <Separator />
                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <GraduationCap className="h-4 w-4 text-muted-foreground" />
                              <span className="font-semibold">Degree Requirement Applications</span>
                            </div>
                            
                            <div className="space-y-3">
                              {jstResult.degreeApplications.map((application, index) => (
                                <div key={index} className="p-3 border rounded-lg bg-gradient-to-r from-primary/5 to-transparent">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium">{application.requirementCategory}</span>
                                    <Badge variant="default">{application.creditsApplied} credits applied</Badge>
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    Courses: {application.coursesApplied.join(', ')}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      {/* Warnings and Next Steps */}
                      {(jstResult.warnings?.length > 0 || jstResult.nextSteps?.length > 0) && (
                        <>
                          <Separator />
                          <div className="space-y-4">
                            {jstResult.warnings?.length > 0 && (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-orange-600">
                                  <AlertCircle className="h-4 w-4" />
                                  <span className="font-semibold">Warnings</span>
                                </div>
                                <div className="space-y-1">
                                  {jstResult.warnings.map((warning, index) => (
                                    <p key={index} className="text-sm text-orange-600 bg-orange-50 p-2 rounded border-l-4 border-orange-200">
                                      {warning}
                                    </p>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {jstResult.nextSteps?.length > 0 && (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                  <span className="font-semibold">Recommended Next Steps</span>
                                </div>
                                <div className="space-y-1">
                                  {jstResult.nextSteps.map((step, index) => (
                                    <p key={index} className="text-sm text-muted-foreground bg-green-50 p-2 rounded border-l-4 border-green-200">
                                      {index + 1}. {step}
                                    </p>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                      <h3 className="font-semibold text-destructive mb-2">JST Processing Failed</h3>
                      <p className="text-sm text-muted-foreground">{jstResult.message}</p>
                      {jstResult.errors?.length > 0 && (
                        <div className="mt-4 space-y-1">
                          {jstResult.errors.map((error, index) => (
                            <p key={index} className="text-sm text-destructive">{error}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          )}
          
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