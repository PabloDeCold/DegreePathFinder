import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";
import {
  FileText,
  School,
  GraduationCap,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  Search,
  Filter,
  BarChart3,
  Users,
  BookOpen,
  Award,
  TrendingUp
} from "lucide-react";
import { getAuthContext, apiRequest } from "@/lib/queryClient";

// Form schemas
const transferApplicationSchema = z.object({
  institutionName: z.string().min(1, "Institution name is required"),
  institutionType: z.string().optional(),
  submissionType: z.enum(["transcript", "syllabus", "portfolio"]).default("transcript"),
  priority: z.enum(["urgent", "standard", "low"]).default("standard"),
  studentNotes: z.string().optional(),
});

const externalInstitutionSchema = z.object({
  name: z.string().min(1, "Institution name is required"),
  shortName: z.string().optional(),
  type: z.enum(["college", "university", "community_college", "technical", "military", "international"]).default("college"),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().default("USA"),
  website: z.string().optional(),
  academicSystem: z.enum(["semester", "quarter", "trimester"]).default("semester"),
  creditSystem: z.enum(["credit_hours", "units", "ects"]).default("credit_hours"),
  trustLevel: z.enum(["high", "standard", "requires_review"]).default("standard"),
});

const courseEquivalencySchema = z.object({
  externalInstitutionId: z.string().min(1, "Institution is required"),
  externalCourseCode: z.string().min(1, "Course code is required"),
  externalCourseTitle: z.string().optional(),
  externalCreditHours: z.number().min(0.5).max(20),
  externalCreditSystem: z.enum(["credit_hours", "units", "ects"]).default("credit_hours"),
  internalCourseCode: z.string().optional(),
  internalCourseTitle: z.string().optional(),
  transferCreditValue: z.number().min(0).max(20),
  equivalencyType: z.enum(["direct", "substitute", "generic", "no_credit"]).default("direct"),
  subjectArea: z.string().optional(),
  requirementCategory: z.string().optional(),
  minGrade: z.string().default("C"),
});

type TransferApplication = z.infer<typeof transferApplicationSchema>;
type ExternalInstitution = z.infer<typeof externalInstitutionSchema>;
type CourseEquivalency = z.infer<typeof courseEquivalencySchema>;

export default function TransferCredit() {
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isNewApplicationOpen, setIsNewApplicationOpen] = useState(false);
  const [isNewInstitutionOpen, setIsNewInstitutionOpen] = useState(false);
  const [isNewEquivalencyOpen, setIsNewEquivalencyOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const authContext = getAuthContext();

  // Forms
  const applicationForm = useForm<TransferApplication>({
    resolver: zodResolver(transferApplicationSchema),
    defaultValues: {
      submissionType: "transcript",
      priority: "standard",
    },
  });

  const institutionForm = useForm<ExternalInstitution>({
    resolver: zodResolver(externalInstitutionSchema),
    defaultValues: {
      type: "college",
      country: "USA",
      academicSystem: "semester",
      creditSystem: "credit_hours",
      trustLevel: "standard",
    },
  });

  const equivalencyForm = useForm<CourseEquivalency>({
    resolver: zodResolver(courseEquivalencySchema),
    defaultValues: {
      externalCreditSystem: "credit_hours",
      equivalencyType: "direct",
      minGrade: "C",
    },
  });

  // Queries
  const applicationsQuery = useQuery({
    queryKey: ["/api/transfer-credit/applications", { status: statusFilter === "all" ? undefined : statusFilter }],
    enabled: !!authContext,
  });

  const externalInstitutionsQuery = useQuery({
    queryKey: ["/api/transfer-credit/external-institutions"],
    enabled: !!authContext,
  });

  const equivalenciesQuery = useQuery({
    queryKey: ["/api/transfer-credit/equivalencies"],
    enabled: !!authContext,
  });

  const statisticsQuery = useQuery({
    queryKey: ["/api/transfer-credit/statistics"],
    enabled: !!authContext && authContext.role === "admin",
  });

  // Mutations
  const createApplicationMutation = useMutation({
    mutationFn: async (data: TransferApplication) => {
      const response = await apiRequest("POST", "/api/transfer-credit/applications", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transfer-credit/applications"] });
      toast({ description: "Transfer credit application created successfully" });
      setIsNewApplicationOpen(false);
      applicationForm.reset();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        description: error.message || "Failed to create application",
      });
    },
  });

  const createInstitutionMutation = useMutation({
    mutationFn: async (data: ExternalInstitution) => {
      const response = await apiRequest("POST", "/api/transfer-credit/external-institutions", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transfer-credit/external-institutions"] });
      toast({ description: "External institution created successfully" });
      setIsNewInstitutionOpen(false);
      institutionForm.reset();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        description: error.message || "Failed to create institution",
      });
    },
  });

  const createEquivalencyMutation = useMutation({
    mutationFn: async (data: CourseEquivalency) => {
      const response = await apiRequest("POST", "/api/transfer-credit/equivalencies", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transfer-credit/equivalencies"] });
      toast({ description: "Course equivalency created successfully" });
      setIsNewEquivalencyOpen(false);
      equivalencyForm.reset();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        description: error.message || "Failed to create equivalency",
      });
    },
  });

  // Handle form submissions
  const onSubmitApplication = (data: TransferApplication) => {
    createApplicationMutation.mutate(data);
  };

  const onSubmitInstitution = (data: ExternalInstitution) => {
    createInstitutionMutation.mutate(data);
  };

  const onSubmitEquivalency = (data: CourseEquivalency) => {
    createEquivalencyMutation.mutate(data);
  };

  // Filter applications
  const filteredApplications = applicationsQuery.data?.filter((app: any) => {
    const matchesSearch = searchTerm === "" || 
      app.institutionName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.applicationNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "approved": return "default";
      case "rejected": return "destructive";
      case "under_review": return "secondary";
      case "pending_documents": return "outline";
      default: return "outline";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved": return <CheckCircle2 className="h-4 w-4" />;
      case "rejected": return <XCircle className="h-4 w-4" />;
      case "under_review": return <Clock className="h-4 w-4" />;
      case "pending_documents": return <AlertCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  if (!authContext) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="auth-required">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access transfer credit evaluation</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8" data-testid="transfer-credit-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary">Transfer Credit Evaluation</h1>
          <p className="text-muted-foreground mt-2">
            Manage transfer credit applications and course equivalencies
          </p>
        </div>
      </div>

      <Tabs defaultValue="applications" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="applications" data-testid="tab-applications">
            <FileText className="h-4 w-4 mr-2" />
            Applications
          </TabsTrigger>
          <TabsTrigger value="equivalencies" data-testid="tab-equivalencies">
            <BookOpen className="h-4 w-4 mr-2" />
            Equivalencies
          </TabsTrigger>
          <TabsTrigger value="institutions" data-testid="tab-institutions">
            <School className="h-4 w-4 mr-2" />
            Institutions
          </TabsTrigger>
          {authContext.role === "admin" && (
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
          )}
        </TabsList>

        {/* Applications Tab */}
        <TabsContent value="applications" className="space-y-6">
          {/* Controls */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <div className="relative max-w-sm">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search applications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                  data-testid="input-search-applications"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48" data-testid="select-status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="pending_documents">Pending Documents</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Dialog open={isNewApplicationOpen} onOpenChange={setIsNewApplicationOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-new-application">
                  <Plus className="h-4 w-4 mr-2" />
                  New Application
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Create Transfer Credit Application</DialogTitle>
                  <DialogDescription>
                    Submit a new transfer credit evaluation request
                  </DialogDescription>
                </DialogHeader>
                <Form {...applicationForm}>
                  <form onSubmit={applicationForm.handleSubmit(onSubmitApplication)} className="space-y-4">
                    <FormField
                      control={applicationForm.control}
                      name="institutionName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Institution Name</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., Community College of Example" data-testid="input-institution-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={applicationForm.control}
                        name="submissionType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Submission Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-submission-type">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="transcript">Official Transcript</SelectItem>
                                <SelectItem value="syllabus">Course Syllabus</SelectItem>
                                <SelectItem value="portfolio">Portfolio Review</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={applicationForm.control}
                        name="priority"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Priority</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-priority">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="urgent">Urgent</SelectItem>
                                <SelectItem value="standard">Standard</SelectItem>
                                <SelectItem value="low">Low</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={applicationForm.control}
                      name="studentNotes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Additional Notes</FormLabel>
                          <FormControl>
                            <Textarea {...field} placeholder="Any additional information about your transfer credits..." data-testid="textarea-student-notes" />
                          </FormControl>
                          <FormDescription>
                            Include any relevant information about the courses or credits you wish to transfer
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsNewApplicationOpen(false)}
                        data-testid="button-cancel-application"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={createApplicationMutation.isPending}
                        data-testid="button-submit-application"
                      >
                        {createApplicationMutation.isPending ? "Creating..." : "Create Application"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Applications List */}
          <div className="grid gap-4">
            {applicationsQuery.isLoading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">Loading applications...</div>
                </CardContent>
              </Card>
            ) : filteredApplications.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8 text-muted-foreground">
                    {applicationsQuery.data?.length === 0 ? "No applications found" : "No applications match your filters"}
                  </div>
                </CardContent>
              </Card>
            ) : (
              filteredApplications.map((application: any) => (
                <Card key={application.id} className="hover-elevate cursor-pointer" onClick={() => setSelectedApplication(application)} data-testid={`card-application-${application.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{application.institutionName}</CardTitle>
                      <Badge variant={getStatusBadgeVariant(application.status)} className="flex items-center gap-1">
                        {getStatusIcon(application.status)}
                        {application.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <CardDescription>
                      Application #{application.applicationNumber} • {application.submissionType}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center gap-4">
                        <span>Courses: {application.totalCourses || 0}</span>
                        <span>Credits Requested: {application.totalCreditsRequested || 0}</span>
                        <span>Credits Awarded: {application.totalCreditsAwarded || 0}</span>
                      </div>
                      <span>Submitted: {new Date(application.submittedAt).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Course Equivalencies Tab */}
        <TabsContent value="equivalencies" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Course Equivalencies</h2>
              <p className="text-muted-foreground">Manage course-to-course transfer mappings</p>
            </div>
            {authContext.role === "admin" && (
              <Dialog open={isNewEquivalencyOpen} onOpenChange={setIsNewEquivalencyOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-new-equivalency">
                    <Plus className="h-4 w-4 mr-2" />
                    New Equivalency
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[700px]">
                  <DialogHeader>
                    <DialogTitle>Create Course Equivalency</DialogTitle>
                    <DialogDescription>
                      Map an external course to an internal course or requirement
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...equivalencyForm}>
                    <form onSubmit={equivalencyForm.handleSubmit(onSubmitEquivalency)} className="space-y-4">
                      <FormField
                        control={equivalencyForm.control}
                        name="externalInstitutionId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>External Institution</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-external-institution">
                                  <SelectValue placeholder="Select institution" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {externalInstitutionsQuery.data?.map((institution: any) => (
                                  <SelectItem key={institution.id} value={institution.id}>
                                    {institution.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={equivalencyForm.control}
                          name="externalCourseCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>External Course Code</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="e.g., MATH101" data-testid="input-external-course-code" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={equivalencyForm.control}
                          name="externalCreditHours"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>External Credit Hours</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  type="number" 
                                  step="0.5" 
                                  min="0.5" 
                                  max="20" 
                                  placeholder="3" 
                                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                                  data-testid="input-external-credit-hours"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={equivalencyForm.control}
                        name="externalCourseTitle"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>External Course Title</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="e.g., College Algebra" data-testid="input-external-course-title" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={equivalencyForm.control}
                          name="internalCourseCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Internal Course Code</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="e.g., MATH110 or ELECTIVE" data-testid="input-internal-course-code" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={equivalencyForm.control}
                          name="transferCreditValue"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Transfer Credit Value</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  type="number" 
                                  step="0.5" 
                                  min="0" 
                                  max="20" 
                                  placeholder="3" 
                                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                                  data-testid="input-transfer-credit-value"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={equivalencyForm.control}
                          name="equivalencyType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Equivalency Type</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-equivalency-type">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="direct">Direct Equivalent</SelectItem>
                                  <SelectItem value="substitute">Acceptable Substitute</SelectItem>
                                  <SelectItem value="generic">Generic Credit</SelectItem>
                                  <SelectItem value="no_credit">No Credit</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={equivalencyForm.control}
                          name="minGrade"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Minimum Grade</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-min-grade">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="A">A</SelectItem>
                                  <SelectItem value="B">B</SelectItem>
                                  <SelectItem value="C">C</SelectItem>
                                  <SelectItem value="D">D</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={equivalencyForm.control}
                          name="subjectArea"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Subject Area</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="e.g., Mathematics" data-testid="input-subject-area" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={equivalencyForm.control}
                          name="requirementCategory"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Requirement Category</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="e.g., General Education - Math" data-testid="input-requirement-category" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <DialogFooter>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsNewEquivalencyOpen(false)}
                          data-testid="button-cancel-equivalency"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={createEquivalencyMutation.isPending}
                          data-testid="button-submit-equivalency"
                        >
                          {createEquivalencyMutation.isPending ? "Creating..." : "Create Equivalency"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* Equivalencies List */}
          <div className="grid gap-4">
            {equivalenciesQuery.isLoading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">Loading equivalencies...</div>
                </CardContent>
              </Card>
            ) : !equivalenciesQuery.data || equivalenciesQuery.data.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8 text-muted-foreground">No course equivalencies found</div>
                </CardContent>
              </Card>
            ) : (
              equivalenciesQuery.data.map((equivalency: any) => (
                <Card key={equivalency.id} data-testid={`card-equivalency-${equivalency.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {equivalency.externalCourseCode} → {equivalency.internalCourseCode || "Generic Credit"}
                      </CardTitle>
                      <Badge variant={equivalency.isActive ? "default" : "secondary"}>
                        {equivalency.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <CardDescription>
                      {equivalency.externalCourseTitle} • {equivalency.equivalencyType.replace('_', ' ').toUpperCase()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="font-medium">External: {equivalency.externalCreditHours} credit hours</div>
                        <div className="text-muted-foreground">Transfer: {equivalency.transferCreditValue} credits</div>
                      </div>
                      <div>
                        <div className="font-medium">Min Grade: {equivalency.minGrade}</div>
                        <div className="text-muted-foreground">
                          {equivalency.subjectArea && `Subject: ${equivalency.subjectArea}`}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* External Institutions Tab */}
        <TabsContent value="institutions" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">External Institutions</h2>
              <p className="text-muted-foreground">Manage partner institutions for transfer credits</p>
            </div>
            {authContext.role === "admin" && (
              <Dialog open={isNewInstitutionOpen} onOpenChange={setIsNewInstitutionOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-new-institution">
                    <Plus className="h-4 w-4 mr-2" />
                    New Institution
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Add External Institution</DialogTitle>
                    <DialogDescription>
                      Add a new institution to the transfer credit system
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...institutionForm}>
                    <form onSubmit={institutionForm.handleSubmit(onSubmitInstitution)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={institutionForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Institution Name</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="e.g., State University" data-testid="input-institution-name-form" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={institutionForm.control}
                          name="shortName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Short Name</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="e.g., SU" data-testid="input-short-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={institutionForm.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Institution Type</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-institution-type">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="college">College</SelectItem>
                                  <SelectItem value="university">University</SelectItem>
                                  <SelectItem value="community_college">Community College</SelectItem>
                                  <SelectItem value="technical">Technical School</SelectItem>
                                  <SelectItem value="military">Military Institution</SelectItem>
                                  <SelectItem value="international">International Institution</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={institutionForm.control}
                          name="trustLevel"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Trust Level</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-trust-level">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="high">High (Auto-approve)</SelectItem>
                                  <SelectItem value="standard">Standard</SelectItem>
                                  <SelectItem value="requires_review">Requires Review</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <FormField
                          control={institutionForm.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>City</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="e.g., Springfield" data-testid="input-city" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={institutionForm.control}
                          name="state"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>State</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="e.g., IL" data-testid="input-state" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={institutionForm.control}
                          name="country"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Country</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="e.g., USA" data-testid="input-country" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={institutionForm.control}
                          name="academicSystem"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Academic System</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-academic-system">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="semester">Semester</SelectItem>
                                  <SelectItem value="quarter">Quarter</SelectItem>
                                  <SelectItem value="trimester">Trimester</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={institutionForm.control}
                          name="creditSystem"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Credit System</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-credit-system">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="credit_hours">Credit Hours</SelectItem>
                                  <SelectItem value="units">Units</SelectItem>
                                  <SelectItem value="ects">ECTS</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={institutionForm.control}
                        name="website"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Website</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="e.g., https://www.university.edu" data-testid="input-website" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <DialogFooter>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsNewInstitutionOpen(false)}
                          data-testid="button-cancel-institution"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={createInstitutionMutation.isPending}
                          data-testid="button-submit-institution"
                        >
                          {createInstitutionMutation.isPending ? "Creating..." : "Create Institution"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* Institutions List */}
          <div className="grid gap-4">
            {externalInstitutionsQuery.isLoading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">Loading institutions...</div>
                </CardContent>
              </Card>
            ) : !externalInstitutionsQuery.data || externalInstitutionsQuery.data.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8 text-muted-foreground">No external institutions found</div>
                </CardContent>
              </Card>
            ) : (
              externalInstitutionsQuery.data.map((institution: any) => (
                <Card key={institution.id} data-testid={`card-institution-${institution.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{institution.name}</CardTitle>
                      <div className="flex items-center gap-2">
                        <Badge variant={institution.trustLevel === "high" ? "default" : institution.trustLevel === "standard" ? "secondary" : "outline"}>
                          {institution.trustLevel.replace('_', ' ').toUpperCase()}
                        </Badge>
                        <Badge variant="outline">{institution.type.replace('_', ' ').toUpperCase()}</Badge>
                      </div>
                    </div>
                    <CardDescription>
                      {institution.city && institution.state && `${institution.city}, ${institution.state} • `}
                      {institution.academicSystem} system • {institution.creditSystem.replace('_', ' ')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-muted-foreground">
                      {institution.website && (
                        <a href={institution.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          {institution.website}
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        {authContext.role === "admin" && (
          <TabsContent value="analytics" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">Transfer Credit Analytics</h2>
              <p className="text-muted-foreground">Overview of transfer credit processing statistics</p>
            </div>

            {statisticsQuery.isLoading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">Loading statistics...</div>
                </CardContent>
              </Card>
            ) : statisticsQuery.data ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card data-testid="stat-total-applications">
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-8 w-8 text-primary" />
                      <div>
                        <p className="text-2xl font-bold">{statisticsQuery.data.totalApplications}</p>
                        <p className="text-sm text-muted-foreground">Total Applications</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="stat-pending-applications">
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-8 w-8 text-yellow-600" />
                      <div>
                        <p className="text-2xl font-bold">{statisticsQuery.data.pendingApplications}</p>
                        <p className="text-sm text-muted-foreground">Pending Applications</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="stat-approval-rate">
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-8 w-8 text-green-600" />
                      <div>
                        <p className="text-2xl font-bold">{Math.round(statisticsQuery.data.approvalRate)}%</p>
                        <p className="text-sm text-muted-foreground">Approval Rate</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="stat-avg-processing-time">
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-8 w-8 text-blue-600" />
                      <div>
                        <p className="text-2xl font-bold">{Math.round(statisticsQuery.data.averageProcessingTime)}</p>
                        <p className="text-sm text-muted-foreground">Avg Days to Process</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8 text-muted-foreground">No statistics available</div>
                </CardContent>
              </Card>
            )}

            {/* Top Institutions */}
            {statisticsQuery.data?.topExternalInstitutions && statisticsQuery.data.topExternalInstitutions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Top Transfer Institutions</CardTitle>
                  <CardDescription>Institutions with the most transfer credit applications</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {statisticsQuery.data.topExternalInstitutions.slice(0, 5).map((institution: any, index: number) => (
                      <div key={index} className="flex items-center justify-between" data-testid={`top-institution-${index}`}>
                        <div className="flex items-center space-x-2">
                          <School className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{institution.institutionName}</span>
                        </div>
                        <Badge variant="secondary">{institution.applicationCount} applications</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        )}
      </Tabs>

      {/* Application Details Dialog */}
      {selectedApplication && (
        <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
          <DialogContent className="sm:max-w-[700px]">
            <DialogHeader>
              <DialogTitle>Application #{selectedApplication.applicationNumber}</DialogTitle>
              <DialogDescription>
                Transfer credit application from {selectedApplication.institutionName}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={getStatusBadgeVariant(selectedApplication.status)} className="flex items-center gap-1">
                      {getStatusIcon(selectedApplication.status)}
                      {selectedApplication.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Priority</Label>
                  <div className="mt-1">
                    <Badge variant={selectedApplication.priority === "urgent" ? "destructive" : "outline"}>
                      {selectedApplication.priority.toUpperCase()}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Submission Type</Label>
                  <p className="mt-1 text-sm">{selectedApplication.submissionType.replace('_', ' ').toUpperCase()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Submitted Date</Label>
                  <p className="mt-1 text-sm">{new Date(selectedApplication.submittedAt).toLocaleDateString()}</p>
                </div>
              </div>

              <Separator />

              <div>
                <Label className="text-sm font-medium">Credit Summary</Label>
                <div className="grid grid-cols-3 gap-4 mt-2">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">{selectedApplication.totalCourses || 0}</p>
                    <p className="text-xs text-muted-foreground">Courses</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{selectedApplication.totalCreditsRequested || 0}</p>
                    <p className="text-xs text-muted-foreground">Credits Requested</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">{selectedApplication.totalCreditsAwarded || 0}</p>
                    <p className="text-xs text-muted-foreground">Credits Awarded</p>
                  </div>
                </div>
              </div>

              {selectedApplication.studentNotes && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-sm font-medium">Student Notes</Label>
                    <p className="mt-1 text-sm text-muted-foreground">{selectedApplication.studentNotes}</p>
                  </div>
                </>
              )}

              {selectedApplication.evaluatorNotes && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-sm font-medium">Evaluator Notes</Label>
                    <p className="mt-1 text-sm text-muted-foreground">{selectedApplication.evaluatorNotes}</p>
                  </div>
                </>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedApplication(null)} data-testid="button-close-application-details">
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}