import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertCircle, Plus, FileEdit, Clock, CheckCircle, XCircle, AlertTriangle, Calendar } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

// Mock student ID for demo purposes
const STUDENT_ID = "STU001";

// Validation schema for amendment requests
const amendmentRequestSchema = z.object({
  recordType: z.string().min(1, "Record type is required"),
  recordId: z.string().optional(),
  fieldName: z.string().min(1, "Field name is required"),
  currentValue: z.string().min(1, "Current value is required"),
  requestedValue: z.string().min(1, "Requested value is required"),
  justification: z.string().min(10, "Please provide a detailed justification (minimum 10 characters)"),
});

type AmendmentRequestFormData = z.infer<typeof amendmentRequestSchema>;

interface AmendmentRequest {
  id: string;
  recordType: string;
  fieldName: string;
  currentValue: string;
  requestedValue: string;
  justification: string;
  status: 'pending' | 'in_review' | 'approved' | 'denied' | 'completed';
  requestDate: string;
  reviewDate?: string;
  reviewReason?: string;
  reviewedBy?: string;
  responseDeadline: string;
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'pending':
      return <Clock className="w-4 h-4" />;
    case 'in_review':
      return <AlertTriangle className="w-4 h-4" />;
    case 'approved':
    case 'completed':
      return <CheckCircle className="w-4 h-4" />;
    case 'denied':
      return <XCircle className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'default';
    case 'in_review':
      return 'secondary';
    case 'approved':
    case 'completed':
      return 'default';
    case 'denied':
      return 'destructive';
    default:
      return 'outline';
  }
};

export default function RecordAmendments() {
  const [isNewRequestDialogOpen, setIsNewRequestDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<AmendmentRequestFormData>({
    resolver: zodResolver(amendmentRequestSchema),
    defaultValues: {
      recordType: "",
      recordId: "",
      fieldName: "",
      currentValue: "",
      requestedValue: "",
      justification: "",
    },
  });

  // Fetch amendment requests
  const { data: requests = [], isLoading, error } = useQuery<AmendmentRequest[]>({
    queryKey: [`/api/students/${STUDENT_ID}/amendment-requests`],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Create amendment request mutation
  const createAmendmentMutation = useMutation({
    mutationFn: async (data: AmendmentRequestFormData) => {
      const response = await fetch(`/api/students/${STUDENT_ID}/amendment-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create amendment request');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Amendment Request Submitted",
        description: "Your request has been submitted and will be reviewed within 45 days.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/students/${STUDENT_ID}/amendment-requests`] });
      setIsNewRequestDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      console.error('Amendment request error:', error);
      toast({
        title: "Request Failed",
        description: "There was an error submitting your amendment request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AmendmentRequestFormData) => {
    createAmendmentMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Record Amendments</h1>
            <p className="text-muted-foreground mt-2">Request corrections to your educational records</p>
          </div>
        </div>
        <div className="grid gap-4">
          {[1, 2].map((i) => (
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
            Failed to load amendment requests. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="record-amendments-page">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Record Amendments</h1>
          <p className="text-muted-foreground mt-2">Request corrections to your educational records</p>
        </div>
        <Dialog open={isNewRequestDialogOpen} onOpenChange={setIsNewRequestDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-amendment">
              <Plus className="w-4 h-4 mr-2" />
              New Amendment Request
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Request Record Amendment</DialogTitle>
              <DialogDescription>
                Submit a request to correct inaccurate or misleading information in your educational records.
                Under FERPA, the institution must respond within 45 days.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="recordType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Record Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-record-type">
                              <SelectValue placeholder="Select record type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="transcript">Transcript</SelectItem>
                            <SelectItem value="grades">Grades</SelectItem>
                            <SelectItem value="enrollment">Enrollment Record</SelectItem>
                            <SelectItem value="profile">Student Profile</SelectItem>
                            <SelectItem value="degree_audit">Degree Audit</SelectItem>
                            <SelectItem value="financial_aid">Financial Aid</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="recordId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Record ID (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., Course ID, Term, etc."
                            {...field}
                            data-testid="input-record-id"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="fieldName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Field Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., Grade, Course Name, Credits, etc."
                          {...field}
                          data-testid="input-field-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="currentValue"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Value</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="What the record currently shows"
                            {...field}
                            data-testid="input-current-value"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="requestedValue"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Requested Value</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="What it should be changed to"
                            {...field}
                            data-testid="input-requested-value"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="justification"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Justification</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Explain why this change is needed and provide any supporting information"
                          className="min-h-[100px]"
                          {...field}
                          data-testid="textarea-justification"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsNewRequestDialogOpen(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createAmendmentMutation.isPending}
                    data-testid="button-submit-amendment"
                  >
                    {createAmendmentMutation.isPending ? "Submitting..." : "Submit Request"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* FERPA Rights Information */}
      <Alert className="border-primary/20 bg-primary/5">
        <FileEdit className="h-4 w-4" />
        <AlertDescription>
          <strong>Your FERPA Rights:</strong> You have the right to request amendment of educational records 
          you believe are inaccurate or misleading. The institution must respond within 45 days and may 
          offer a hearing if your request is denied.
        </AlertDescription>
      </Alert>

      {/* Amendment Requests List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your Amendment Requests</h2>
        {requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((request) => (
              <Card key={request.id} className="hover-elevate">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {getStatusIcon(request.status)}
                        {request.recordType} - {request.fieldName}
                      </CardTitle>
                      <CardDescription>
                        Requested on {new Date(request.requestDate).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <Badge variant={getStatusColor(request.status) as any}>
                      {request.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground mb-1">Current Value</h4>
                      <p className="text-sm">{request.currentValue}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground mb-1">Requested Value</h4>
                      <p className="text-sm">{request.requestedValue}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Justification</h4>
                    <p className="text-sm">{request.justification}</p>
                  </div>
                  {request.reviewReason && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground mb-1">Review Decision</h4>
                      <p className="text-sm">{request.reviewReason}</p>
                      {request.reviewDate && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Reviewed on {new Date(request.reviewDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>
                      Response deadline: {new Date(request.responseDeadline).toLocaleDateString()}
                      {new Date(request.responseDeadline) < new Date() && request.status === 'pending' && (
                        <span className="text-destructive ml-2">(Overdue)</span>
                      )}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <FileEdit className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Amendment Requests</h3>
              <p className="text-muted-foreground mb-4">
                You haven't submitted any amendment requests yet.
              </p>
              <Button onClick={() => setIsNewRequestDialogOpen(true)} data-testid="button-first-amendment">
                Submit Your First Request
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}