import { useState, useEffect } from "react";
import { useForm, useFieldArray, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { FileText, Download, Upload, Save, CheckCircle, User, GraduationCap, Calendar, FileSignature, School } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Complete104RForm, InsertUsacc104RForm } from "@shared/schema";

// Form validation schemas
const courseSchema = z.object({
  courseNumber: z.string().optional(),
  courseTitle: z.string().optional(),
  creditHours: z.coerce.number().min(0).default(0),
  isDistanceLearning: z.boolean().default(false),
  achievedGrade: z.string().optional(),
});

const termSchema = z.object({
  termName: z.enum(["Fall", "Spring", "Summer", "Winter"]),
  termYear: z.coerce.number().min(2024).max(2040),
  currentGpa: z.coerce.number().min(0).max(4.0).optional().or(z.literal("")),
  cumulativeGpa: z.coerce.number().min(0).max(4.0).optional().or(z.literal("")),
  studentInitials: z.string().optional(),
  counselingDate: z.string().optional(),
  courses: z.array(courseSchema).default([]),
});

const form104RSchema = z.object({
  // Student and Academic Information
  cadetId: z.string().min(1, "Cadet ID is required"),
  studentName: z.string().min(1, "Student name is required"),
  academicMajor: z.string().min(1, "Academic major is required"),
  cipCode: z.string().optional(),
  degreeType: z.enum(["Bachelors", "Masters", "Associates"]),
  expectedGraduationDate: z.string().optional(),
  
  // School Information
  brigade: z.string().optional(),
  hostSchool: z.string().min(1, "Host school is required"),
  academicSchool: z.string().min(1, "Academic school is required"),
  academicSchoolType: z.enum(["host", "extension_unit", "cross_town"]),
  
  // Credit Information
  termType: z.enum(["semester", "quarter"]),
  totalRequiredCredits: z.coerce.number().positive("Must be positive"),
  rotcHoursNotCounted: z.coerce.number().min(0).default(0),
  creditsCompletedToDate: z.coerce.number().min(0).default(0),
  transferCreditsAccepted: z.coerce.number().min(0).default(0),
  
  // Form Status
  isAllCoursesRequired: z.boolean().default(true),
  exceptionsNote: z.string().optional(),
  
  // Terms and Courses
  terms: z.array(termSchema).default([]),
  
  // Signatures
  studentSignatureDate: z.string().optional(),
  studentSignatureName: z.string().optional(),
  registrarSignatureDate: z.string().optional(),
  registrarSignatureName: z.string().optional(),
  registrarTitle: z.string().optional(),
  cadetStatementSignatureDate: z.string().optional(),
  cadetStatementSignatureName: z.string().optional(),
  pmsSignatureDate: z.string().optional(),
  pmsSignatureName: z.string().optional(),
  universityName: z.string().optional(),
});

type Form104RData = z.infer<typeof form104RSchema>;

export default function Form104R() {
  const [activeTab, setActiveTab] = useState("page1");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Initialize form with default values
  const form = useForm<Form104RData>({
    resolver: zodResolver(form104RSchema),
    mode: 'onChange', // Enable real-time validation for auto-save
    defaultValues: {
      termType: "semester",
      academicSchoolType: "host",
      degreeType: "Bachelors",
      totalRequiredCredits: 120,
      rotcHoursNotCounted: 0,
      creditsCompletedToDate: 0,
      transferCreditsAccepted: 0,
      isAllCoursesRequired: true,
      terms: Array.from({ length: 12 }, (_, i) => ({
        termName: i % 2 === 0 ? "Fall" : "Spring" as const,
        termYear: 2024 + Math.floor(i / 2),
        currentGpa: "",
        cumulativeGpa: "",
        courses: Array.from({ length: 6 }, () => ({
          courseNumber: "",
          courseTitle: "",
          creditHours: 0,
          isDistanceLearning: false,
          achievedGrade: "",
        })),
      })),
    },
  });

  const { fields: termFields, append: appendTerm, remove: removeTerm } = useFieldArray({
    control: form.control,
    name: "terms",
  });

  // Auto-save functionality
  const saveFormMutation = useMutation({
    mutationFn: async (data: Form104RData) => {
      const response = await apiRequest("/api/form-104r", {
        method: "POST",
        body: JSON.stringify(data),
      });
      return response.json();
    },
    onSuccess: () => {
      setLastSaved(new Date());
      toast({
        title: "Form Saved",
        description: "Your progress has been automatically saved.",
      });
    },
    onError: (error) => {
      console.error("Save error:", error);
      toast({
        title: "Save Failed",
        description: "Failed to save form. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Auto-save effect with proper debouncing
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const subscription = form.watch((data) => {
      // Clear previous timeout
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      
      // Debounce auto-save
      timeoutId = setTimeout(() => {
        if (form.formState.isDirty && !form.formState.isSubmitting) {
          saveFormMutation.mutate(data as Form104RData);
        }
      }, 3000); // Increased debounce time for better UX
    });

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      subscription.unsubscribe();
    };
  }, [form.watch, saveFormMutation]);

  // Calculate derived values
  const watchedValues = form.watch();
  const totalHoursForDegree = (watchedValues.totalRequiredCredits || 0) + (watchedValues.rotcHoursNotCounted || 0);
  const remainingForDegree = totalHoursForDegree - (watchedValues.creditsCompletedToDate || 0) - (watchedValues.transferCreditsAccepted || 0);
  const requiredHoursPerTerm = watchedValues.termType === "semester" ? (totalHoursForDegree / 8) : (totalHoursForDegree / 12);
  const authorizedTerms = Math.ceil(remainingForDegree / requiredHoursPerTerm);

  // Calculate completion percentage
  const completionPercentage = () => {
    const requiredFields = ['cadetId', 'studentName', 'academicMajor', 'hostSchool', 'academicSchool'];
    const filledFields = requiredFields.filter(field => {
      const value = form.getValues(field as keyof Form104RData);
      return value && value.toString().trim() !== '';
    });
    return Math.round((filledFields.length / requiredFields.length) * 100);
  };

  // Load existing form data
  const loadFormMutation = useMutation({
    mutationFn: async () => {
      // Get real student ID from authenticated user context
      // In production, this should come from a user context provider
      const authResponse = await apiRequest('/api/auth/me');
      const authData = await authResponse.json();
      const studentId = authData.user?.id || authData.user?.studentId;
      
      if (!studentId) {
        throw new Error('No authenticated student found');
      }
      
      const response = await apiRequest(`/api/104r-forms/${studentId}/latest`);
      return response.json();
    },
    onSuccess: (data) => {
      if (data) {
        form.reset(data);
        toast({
          title: "Form Loaded",
          description: "Your latest Form 104-R has been loaded.",
        });
      }
    },
  });

  // PDF Generation
  const generatePdf = async () => {
    setIsGeneratingPdf(true);
    try {
      // First save the current form
      const formData = form.getValues();
      const savedForm = await saveFormMutation.mutateAsync(formData);
      
      // Generate PDF from saved form
      const response = await apiRequest(`/api/104r-forms/${savedForm.id}/pdf`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `USACC_104R_${formData.cadetId}_${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        
        toast({
          title: "PDF Generated",
          description: "Your Form 104-R has been downloaded as a PDF.",
        });
      }
    } catch (error) {
      console.error("PDF generation error:", error);
      toast({
        title: "PDF Generation Failed",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // File Upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append('form', file);
      formData.append('studentId', 'current-student'); // In real app, get from auth

      const response = await apiRequest('/api/104r-forms/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        form.reset(result.form);
        toast({
          title: "Form Uploaded",
          description: result.message,
        });
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload form. Please try again.",
        variant: "destructive",
      });
    }
  };

  const onSubmit = async (data: Form104RData) => {
    try {
      await saveFormMutation.mutateAsync(data);
      toast({
        title: "Form Submitted",
        description: "Your USACC Form 104-R has been successfully submitted.",
      });
    } catch (error) {
      console.error("Submit error:", error);
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6" data-testid="form-104r-page">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-3 mb-4">
          <FileText className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold gradient-text">USACC Form 104-R</h1>
            <p className="text-lg text-muted-foreground">Planned Academic Program Worksheet</p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
          <span>OMB Control Number: 0702-XXXX</span>
          <span>•</span>
          <span>Form Version: AUGUST 2024</span>
          <span>•</span>
          <span>For use of this form, see USACC Pam 145-4</span>
        </div>
      </div>

      {/* Progress and Actions */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="text-sm">
                <div className="font-medium">Form Completion</div>
                <Progress value={completionPercentage()} className="w-32 mt-1" />
                <div className="text-xs text-muted-foreground mt-1">{completionPercentage()}% complete</div>
              </div>
              
              {lastSaved && (
                <div className="text-sm text-muted-foreground">
                  <CheckCircle className="h-4 w-4 inline mr-1 text-green-500" />
                  Last saved: {lastSaved.toLocaleTimeString()}
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={generatePdf}
                disabled={isGeneratingPdf}
                data-testid="button-generate-pdf"
              >
                <Download className="h-4 w-4 mr-2" />
                {isGeneratingPdf ? "Generating..." : "Download PDF"}
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadFormMutation.mutate()}
                disabled={loadFormMutation.isPending}
                data-testid="button-load-form"
              >
                <FileText className="h-4 w-4 mr-2" />
                {loadFormMutation.isPending ? "Loading..." : "Load Latest"}
              </Button>
              
              <label htmlFor="form-upload">
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  data-testid="button-upload-form"
                >
                  <span>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Form
                  </span>
                </Button>
              </label>
              <input
                id="form-upload"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileUpload}
                className="hidden"
                data-testid="input-file-upload"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form Content */}
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="page1" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Page 1: Student Info
              </TabsTrigger>
              <TabsTrigger value="page2" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Page 2: Course Planning
              </TabsTrigger>
              <TabsTrigger value="page3" className="flex items-center gap-2">
                <FileSignature className="h-4 w-4" />
                Page 3: Review & Signatures
              </TabsTrigger>
            </TabsList>

            {/* Page 1: Student Information and Initial Terms */}
            <TabsContent value="page1" className="space-y-6">
              {/* Student Information Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Student Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="studentName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Student Name (Last, First, MI)</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Doe, John A." data-testid="input-student-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="cadetId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cadet ID</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="12345678" data-testid="input-cadet-id" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="academicMajor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Academic Major</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Computer Science" data-testid="input-academic-major" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <FormField
                      control={form.control}
                      name="cipCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>CIP Code (STEM only)</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="11.0101" data-testid="input-cip-code" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="degreeType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type of Degree</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-degree-type">
                                <SelectValue placeholder="Select degree type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Bachelors">Bachelors</SelectItem>
                              <SelectItem value="Masters">Masters</SelectItem>
                              <SelectItem value="Associates">Associates</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="expectedGraduationDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Expected Graduation</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="May 2028" data-testid="input-graduation-date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="text-sm space-y-1">
                      <Label>As of Date</Label>
                      <div className="p-2 bg-muted rounded-md">
                        {new Date().toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* School Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <School className="h-5 w-5" />
                    School Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="brigade"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Brigade</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="1st Brigade" data-testid="input-brigade" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="hostSchool"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Host School</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="State University" data-testid="input-host-school" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="academicSchool"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Academic School</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="College of Engineering" data-testid="input-academic-school" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="academicSchoolType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Academic School Identification</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-school-type">
                              <SelectValue placeholder="Select school type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="host">Host - Academic School same as Host School</SelectItem>
                            <SelectItem value="extension_unit">Extension Unit - Manned partner school</SelectItem>
                            <SelectItem value="cross_town">Cross-Town - Unmanned partner school</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Credit Hours Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5" />
                    Credit Hours Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="termType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Academic System</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-term-type">
                              <SelectValue placeholder="Select term type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="semester">Semester</SelectItem>
                            <SelectItem value="quarter">Quarter</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="totalRequiredCredits"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Required for Degree</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              data-testid="input-total-credits"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="rotcHoursNotCounted"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ROTC Hours Not Counted</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              data-testid="input-rotc-hours"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-1">
                      <Label>Total Hours for Degree</Label>
                      <div className="p-2 bg-muted rounded-md font-mono">
                        {totalHoursForDegree}
                      </div>
                    </div>

                    <FormField
                      control={form.control}
                      name="creditsCompletedToDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Credits Completed to Date</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              data-testid="input-completed-credits"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="transferCreditsAccepted"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Transfer Credits Accepted</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              data-testid="input-transfer-credits"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-1">
                      <Label>Remaining for Degree</Label>
                      <div className="p-2 bg-muted rounded-md font-mono">
                        {remainingForDegree}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label>Required Hours per Term</Label>
                      <div className="p-2 bg-muted rounded-md font-mono">
                        {requiredHoursPerTerm.toFixed(1)}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label>Number of Authorized Terms</Label>
                      <div className="p-2 bg-muted rounded-md font-mono">
                        {authorizedTerms}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* First 6 Terms Course Planning */}
              <Card>
                <CardHeader>
                  <CardTitle>Terms 1-6: Course Planning</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {termFields.slice(0, 6).map((term, termIndex) => (
                      <TermPlanningCard
                        key={term.id}
                        termIndex={termIndex}
                        form={form}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Page 2: Continued Course Planning */}
            <TabsContent value="page2" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Terms 7-12: Course Planning (Continued)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {termFields.slice(6, 12).map((term, termIndex) => (
                      <TermPlanningCard
                        key={term.id}
                        termIndex={termIndex + 6}
                        form={form}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Additional Terms if needed */}
              {termFields.length > 12 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Additional Terms</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {termFields.slice(12).map((term, termIndex) => (
                        <TermPlanningCard
                          key={term.id}
                          termIndex={termIndex + 12}
                          form={form}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => appendTerm({
                    termName: "Fall",
                    termYear: 2024 + Math.floor(termFields.length / 2),
                    currentGpa: "",
                    cumulativeGpa: "",
                    courses: Array.from({ length: 6 }, () => ({
                      courseNumber: "",
                      courseTitle: "",
                      creditHours: 0,
                      isDistanceLearning: false,
                      achievedGrade: "",
                    })),
                  })}
                  data-testid="button-add-term"
                >
                  Add Additional Term
                </Button>
              </div>
            </TabsContent>

            {/* Page 3: Review and Signatures */}
            <TabsContent value="page3" className="space-y-6">
              {/* Review Section */}
              <Card>
                <CardHeader>
                  <CardTitle>Course Review</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="isAllCoursesRequired"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-all-courses-required"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>
                            All of the above courses are required (as minimum) for the completion of the degree
                          </FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />

                  {!watchedValues.isAllCoursesRequired && (
                    <FormField
                      control={form.control}
                      name="exceptionsNote"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Exceptions (list on reverse of this form)</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              placeholder="List any exceptions to the required courses..."
                              data-testid="textarea-exceptions"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </CardContent>
              </Card>

              {/* Signatures Section */}
              <Card>
                <CardHeader>
                  <CardTitle>Signatures</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Student Signature */}
                  <div className="space-y-4">
                    <h4 className="font-medium">Student Signature</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="studentSignatureName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Student Name</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="John A. Doe" data-testid="input-student-signature-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="studentSignatureDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                              <Input {...field} type="date" data-testid="input-student-signature-date" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <Separator />

                  {/* Registrar/Advisor Signature */}
                  <div className="space-y-4">
                    <h4 className="font-medium">Registrar and Examiner of Credentials or ROTC Advisor</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="registrarSignatureName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Dr. Jane Smith" data-testid="input-registrar-signature-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="registrarTitle"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Academic Advisor" data-testid="input-registrar-title" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="registrarSignatureDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                              <Input {...field} type="date" data-testid="input-registrar-signature-date" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Statement of Understanding */}
              <Card>
                <CardHeader>
                  <CardTitle>Statement of Understanding</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm leading-relaxed">
                      We, the undersigned, hereby declare that the program outlined on the worksheet is about to 
                      undertake a formally structured program approved by the university, designed to meet the 
                      requirements of the specified degree; that the degree to be attained is the culmination of an 
                      undergraduate college program of at least four years or graduate degree program of no more than 
                      two years; and that the remaining credit hours shown on the worksheet are necessary either to 
                      fulfill discipline requirements or to fulfill credit hour requirements, or both, for the 
                      attainment of the degree.
                    </p>
                  </div>

                  <FormField
                    control={form.control}
                    name="universityName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>University/College Name</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="State University" data-testid="input-university-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Cadet Statement Signature */}
                  <div className="space-y-4">
                    <h4 className="font-medium">Cadet Signature</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="cadetStatementSignatureName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Cadet Name</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="John A. Doe" data-testid="input-cadet-statement-signature-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="cadetStatementSignatureDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                              <Input {...field} type="date" data-testid="input-cadet-statement-signature-date" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <Separator />

                  {/* PMS Signature */}
                  <div className="space-y-4">
                    <h4 className="font-medium">Professor of Military Science Signature</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="pmsSignatureName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>PMS Name</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Colonel Jane Smith" data-testid="input-pms-signature-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="pmsSignatureDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                              <Input {...field} type="date" data-testid="input-pms-signature-date" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Submit Section */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                    <div className="text-sm text-muted-foreground">
                      <p>Form must be reviewed annually (at minimum) for each contracted Cadet and revised as necessary.</p>
                      <p>Any changes to this degree plan must first be discussed/approved with the PMS.</p>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => form.handleSubmit(onSubmit)()}
                        data-testid="button-save-form"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save Form
                      </Button>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button type="button" data-testid="button-submit-form">
                            Submit Form
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Submit Form 104-R</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to submit this form? Once submitted, you may need to contact your academic advisor to make changes.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={form.handleSubmit(onSubmit)}>
                              Submit Form
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </form>
      </FormProvider>
    </div>
  );
}

// Term Planning Card Component
interface TermPlanningCardProps {
  termIndex: number;
  form: any;
}

function TermPlanningCard({ termIndex, form }: TermPlanningCardProps) {
  const { fields: courseFields, append: appendCourse, remove: removeCourse } = useFieldArray({
    control: form.control,
    name: `terms.${termIndex}.courses`,
  });

  const termData = form.watch(`terms.${termIndex}`);
  const totalHours = courseFields.reduce((sum, _, courseIndex) => {
    const creditHours = form.watch(`terms.${termIndex}.courses.${courseIndex}.creditHours`) || 0;
    return sum + Number(creditHours);
  }, 0);

  return (
    <Card className="h-fit">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center justify-between">
          <span>Term {termIndex + 1}</span>
          <Badge variant="secondary">{totalHours} credits</Badge>
        </CardTitle>
        
        <div className="grid grid-cols-2 gap-2">
          <FormField
            control={form.control}
            name={`terms.${termIndex}.termName`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Term</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Fall">Fall</SelectItem>
                    <SelectItem value="Spring">Spring</SelectItem>
                    <SelectItem value="Summer">Summer</SelectItem>
                    <SelectItem value="Winter">Winter</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name={`terms.${termIndex}.termYear`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <FormField
            control={form.control}
            name={`terms.${termIndex}.currentGpa`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Current GPA</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    step="0.01"
                    min="0"
                    max="4.0"
                    {...field}
                    placeholder="3.50"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name={`terms.${termIndex}.cumulativeGpa`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cumulative GPA</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    step="0.01"
                    min="0"
                    max="4.0"
                    {...field}
                    placeholder="3.45"
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Courses Table */}
        <div className="space-y-2">
          {courseFields.map((course, courseIndex) => (
            <div key={course.id} className="grid grid-cols-12 gap-1 items-end text-xs">
              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name={`terms.${termIndex}.courses.${courseIndex}.courseNumber`}
                  render={({ field }) => (
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="MATH101"
                        className="h-8 text-xs"
                      />
                    </FormControl>
                  )}
                />
              </div>
              
              <div className="col-span-4">
                <FormField
                  control={form.control}
                  name={`terms.${termIndex}.courses.${courseIndex}.courseTitle`}
                  render={({ field }) => (
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Calculus I"
                        className="h-8 text-xs"
                      />
                    </FormControl>
                  )}
                />
              </div>

              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name={`terms.${termIndex}.courses.${courseIndex}.creditHours`}
                  render={({ field }) => (
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.5"
                        min="0"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        className="h-8 text-xs"
                        placeholder="3"
                      />
                    </FormControl>
                  )}
                />
              </div>

              <div className="col-span-1 flex justify-center">
                <FormField
                  control={form.control}
                  name={`terms.${termIndex}.courses.${courseIndex}.isDistanceLearning`}
                  render={({ field }) => (
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  )}
                />
              </div>

              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name={`terms.${termIndex}.courses.${courseIndex}.achievedGrade`}
                  render={({ field }) => (
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="A"
                        className="h-8 text-xs"
                      />
                    </FormControl>
                  )}
                />
              </div>

              <div className="col-span-1 flex justify-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeCourse(courseIndex)}
                  className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                  disabled={courseFields.length <= 1}
                >
                  ×
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Headers for course table */}
        <div className="grid grid-cols-12 gap-1 text-xs font-medium text-muted-foreground border-t pt-2">
          <div className="col-span-2">Course #</div>
          <div className="col-span-4">Course Title</div>
          <div className="col-span-2">Hours</div>
          <div className="col-span-1 text-center">DL?</div>
          <div className="col-span-2">Grade</div>
          <div className="col-span-1"></div>
        </div>

        {/* Add Course Button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => appendCourse({
            courseNumber: "",
            courseTitle: "",
            creditHours: 0,
            isDistanceLearning: false,
            achievedGrade: "",
          })}
          className="w-full"
        >
          Add Course
        </Button>

        {/* Counseling Section */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t">
          <FormField
            control={form.control}
            name={`terms.${termIndex}.studentInitials`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs">Student Initials</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="JD" className="h-8" />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name={`terms.${termIndex}.counselingDate`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs">Counseling Date</FormLabel>
                <FormControl>
                  <Input {...field} type="date" className="h-8" />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </CardContent>
    </Card>
  );
}