import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Info, AlertCircle, CheckCircle, Clock, Eye, Database, Bot, Share2, Globe, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Mock student ID for demo purposes
const STUDENT_ID = "STU001";

interface ConsentRecord {
  id: string;
  consentType: string;
  purpose: string;
  dataTypes: string[];
  consentGiven: boolean;
  consentDate: string;
  consentMethod: string;
  allowedServices: string[];
  processingLimitations: string[];
  dataRetentionLimitDays: number | null;
  expiresAt: string | null;
  autoRenewal: boolean;
  withdrawn: boolean;
  withdrawnAt: string | null;
}

interface ConsentTypeConfig {
  type: string;
  title: string;
  description: string;
  purpose: string;
  dataTypes: string[];
  icon: any;
  required: boolean;
  allowedServices: string[];
  defaultRetentionDays: number;
}

// FERPA consent categories and configurations
const consentTypes: ConsentTypeConfig[] = [
  {
    type: "directory_info",
    title: "Directory Information",
    description: "Basic information that can be shared publicly unless you opt out",
    purpose: "Public directory listings and institutional communications",
    dataTypes: ["name", "address", "phone", "email", "major", "enrollment_status", "degrees_received"],
    icon: Globe,
    required: false,
    allowedServices: ["institutional_directory", "graduation_program", "media_releases"],
    defaultRetentionDays: 2555, // 7 years
  },
  {
    type: "academic_communications",
    title: "Academic Communications",
    description: "Allow communication about academic progress, requirements, and opportunities",
    purpose: "Provide academic advising, course recommendations, and graduation planning",
    dataTypes: ["transcript", "grades", "degree_progress", "course_history"],
    icon: Users,
    required: false,
    allowedServices: ["academic_advising", "graduation_planning", "course_recommendations"],
    defaultRetentionDays: 1825, // 5 years
  },
  {
    type: "ai_processing",
    title: "AI-Powered Academic Services",
    description: "Use artificial intelligence to analyze your records for personalized recommendations",
    purpose: "Provide AI-enhanced degree planning, course recommendations, and career guidance",
    dataTypes: ["transcript", "grades", "course_preferences", "career_interests", "degree_progress"],
    icon: Bot,
    required: false,
    allowedServices: ["gemini_ai", "perplexity_search", "course_recommendations", "career_guidance"],
    defaultRetentionDays: 365, // 1 year
  },
  {
    type: "research_analytics",
    title: "Educational Research & Analytics",
    description: "Anonymous use of your data to improve educational programs and services",
    purpose: "Institutional research to improve curriculum and student success programs",
    dataTypes: ["academic_performance", "course_completion", "program_progression", "demographic_info"],
    icon: Database,
    required: false,
    allowedServices: ["institutional_research", "program_evaluation", "success_analytics"],
    defaultRetentionDays: 3650, // 10 years
  },
  {
    type: "third_party_sharing",
    title: "Third-Party Services",
    description: "Share data with approved educational technology vendors and partners",
    purpose: "Enable integration with educational tools, assessment platforms, and career services",
    dataTypes: ["academic_records", "profile_info", "course_enrollment"],
    icon: Share2,
    required: false,
    allowedServices: ["learning_management_system", "assessment_tools", "career_services"],
    defaultRetentionDays: 1095, // 3 years
  },
];

export default function PrivacyConsent() {
  const [selectedConsentType, setSelectedConsentType] = useState<ConsentTypeConfig | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch current consent records
  const { data: consents = [], isLoading, error } = useQuery<ConsentRecord[]>({
    queryKey: [`/api/students/${STUDENT_ID}/consents`],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update consent mutation
  const updateConsentMutation = useMutation({
    mutationFn: async ({ consentType, consentGiven, config }: { 
      consentType: string; 
      consentGiven: boolean; 
      config: ConsentTypeConfig;
    }) => {
      const response = await fetch(`/api/students/${STUDENT_ID}/consents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          consentType,
          purpose: config.purpose,
          dataTypes: config.dataTypes,
          consentGiven,
          allowedServices: config.allowedServices,
          dataRetentionLimitDays: config.defaultRetentionDays,
          processingLimitations: consentGiven ? [] : ['all_processing_blocked'],
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update consent');
      }

      return response.json();
    },
    onSuccess: (_, { consentGiven, consentType }) => {
      toast({
        title: "Consent Updated",
        description: `Your consent for ${consentType} has been ${consentGiven ? 'granted' : 'revoked'}.`,
      });
      queryClient.invalidateQueries({ queryKey: [`/api/students/${STUDENT_ID}/consents`] });
    },
    onError: (error) => {
      console.error('Consent update error:', error);
      toast({
        title: "Update Failed",
        description: "There was an error updating your consent preferences. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getConsentStatus = (consentType: string): ConsentRecord | undefined => {
    return consents.find(consent => consent.consentType === consentType && !consent.withdrawn);
  };

  const handleConsentToggle = (config: ConsentTypeConfig, consentGiven: boolean) => {
    updateConsentMutation.mutate({
      consentType: config.type,
      consentGiven,
      config,
    });
  };

  const getConsentIcon = (consent: ConsentRecord | undefined, config: ConsentTypeConfig) => {
    if (!consent) {
      return <AlertCircle className="w-5 h-5 text-muted-foreground" />;
    }
    
    if (consent.consentGiven) {
      return <CheckCircle className="w-5 h-5 text-green-600" />;
    } else {
      return <Shield className="w-5 h-5 text-orange-600" />;
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Privacy & Consent</h1>
            <p className="text-muted-foreground mt-2">Manage your data privacy preferences</p>
          </div>
        </div>
        <div className="grid gap-4">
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
            Failed to load privacy consent settings. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="privacy-consent-page">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Privacy & Consent</h1>
          <p className="text-muted-foreground mt-2">Control how your educational data is used and shared</p>
        </div>
      </div>

      {/* FERPA Rights Information */}
      <Alert className="border-primary/20 bg-primary/5">
        <Shield className="h-4 w-4" />
        <AlertDescription>
          <strong>Your FERPA Rights:</strong> Under the Family Educational Rights and Privacy Act (FERPA), 
          you have control over your educational records. You can opt out of directory information sharing, 
          control AI processing of your data, and manage third-party access to your records.
          <Button variant="ghost" className="p-0 h-auto ml-2 text-primary" data-testid="link-ferpa-info">
            Learn more about FERPA →
          </Button>
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="consents" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="consents" data-testid="tab-consents">
            <Shield className="w-4 h-4 mr-2" />
            Data Consents
          </TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">
            <Clock className="w-4 h-4 mr-2" />
            Consent History
          </TabsTrigger>
          <TabsTrigger value="access" data-testid="tab-access">
            <Eye className="w-4 h-4 mr-2" />
            Data Access
          </TabsTrigger>
        </TabsList>

        {/* Data Consents Tab */}
        <TabsContent value="consents" className="space-y-4">
          <div className="space-y-4">
            {consentTypes.map((config) => {
              const consent = getConsentStatus(config.type);
              const isConsentGiven = consent?.consentGiven || false;
              
              return (
                <Card key={config.type} className="hover-elevate">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        {getConsentIcon(consent, config)}
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <config.icon className="w-5 h-5" />
                            {config.title}
                            {config.required && (
                              <Badge variant="secondary" className="text-xs">Required</Badge>
                            )}
                          </CardTitle>
                          <CardDescription className="mt-1">
                            {config.description}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={isConsentGiven}
                          onCheckedChange={(checked) => handleConsentToggle(config, checked)}
                          disabled={updateConsentMutation.isPending}
                          data-testid={`switch-${config.type}`}
                        />
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedConsentType(config)}
                              data-testid={`button-details-${config.type}`}
                            >
                              <Info className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                <config.icon className="w-5 h-5" />
                                {config.title}
                              </DialogTitle>
                              <DialogDescription>
                                Detailed information about this consent type
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <h4 className="font-semibold mb-2">Purpose</h4>
                                <p className="text-sm text-muted-foreground">{config.purpose}</p>
                              </div>
                              <div>
                                <h4 className="font-semibold mb-2">Data Types Used</h4>
                                <div className="flex flex-wrap gap-2">
                                  {config.dataTypes.map((dataType) => (
                                    <Badge key={dataType} variant="outline" className="text-xs">
                                      {dataType.replace('_', ' ').toLowerCase()}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <h4 className="font-semibold mb-2">Authorized Services</h4>
                                <div className="space-y-1">
                                  {config.allowedServices.map((service) => (
                                    <p key={service} className="text-sm text-muted-foreground">
                                      • {service.replace('_', ' ').toLowerCase()}
                                    </p>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <h4 className="font-semibold mb-2">Data Retention</h4>
                                <p className="text-sm text-muted-foreground">
                                  Data will be retained for {Math.floor(config.defaultRetentionDays / 365)} years 
                                  ({config.defaultRetentionDays} days) or until consent is withdrawn.
                                </p>
                              </div>
                              {consent && (
                                <div>
                                  <h4 className="font-semibold mb-2">Current Status</h4>
                                  <div className="flex items-center gap-2 text-sm">
                                    {getConsentIcon(consent, config)}
                                    <span>
                                      {consent.consentGiven ? 'Consent granted' : 'Consent denied'} on{' '}
                                      {new Date(consent.consentDate).toLocaleDateString()}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {consent && (
                      <div className="text-sm text-muted-foreground">
                        <p>
                          Status updated: {new Date(consent.consentDate).toLocaleDateString()}
                          {consent.expiresAt && (
                            <span> • Expires: {new Date(consent.expiresAt).toLocaleDateString()}</span>
                          )}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Consent History Tab */}
        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Consent Change History
              </CardTitle>
              <CardDescription>
                Track changes to your privacy consent preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              {consents.length > 0 ? (
                <ScrollArea className="h-64 w-full">
                  <div className="space-y-3">
                    {consents
                      .sort((a, b) => new Date(b.consentDate).getTime() - new Date(a.consentDate).getTime())
                      .map((consent) => {
                        const config = consentTypes.find(c => c.type === consent.consentType);
                        return (
                          <div key={consent.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              {config && <config.icon className="w-4 h-4" />}
                              <div>
                                <p className="font-medium text-sm">{config?.title || consent.consentType}</p>
                                <p className="text-xs text-muted-foreground">
                                  {consent.consentGiven ? 'Granted' : 'Denied'} via {consent.consentMethod}
                                  {consent.withdrawn && ' (Later withdrawn)'}
                                </p>
                              </div>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {new Date(consent.consentDate).toLocaleDateString()}
                            </Badge>
                          </div>
                        );
                      })}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No consent history available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Access Tab */}
        <TabsContent value="access" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Your Data Access Rights
              </CardTitle>
              <CardDescription>
                Manage how you can access and control your educational data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <Button variant="outline" className="justify-start h-auto p-4" asChild>
                  <a href="/student-records" data-testid="link-view-records">
                    <div className="flex items-center gap-3">
                      <Eye className="w-5 h-5" />
                      <div className="text-left">
                        <p className="font-medium">View Your Educational Records</p>
                        <p className="text-sm text-muted-foreground">
                          Access and review all your educational records including transcripts, grades, and progress
                        </p>
                      </div>
                    </div>
                  </a>
                </Button>
                <Button variant="outline" className="justify-start h-auto p-4" asChild>
                  <a href="/record-amendments" data-testid="link-request-amendments">
                    <div className="flex items-center gap-3">
                      <Shield className="w-5 h-5" />
                      <div className="text-left">
                        <p className="font-medium">Request Record Amendments</p>
                        <p className="text-sm text-muted-foreground">
                          Submit requests to correct inaccurate or misleading information in your records
                        </p>
                      </div>
                    </div>
                  </a>
                </Button>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    <div>
                      <p className="font-medium">File FERPA Complaint</p>
                      <p className="text-sm text-muted-foreground">
                        If you believe your FERPA rights have been violated, you can file a complaint 
                        with the Department of Education's Family Policy Compliance Office.
                      </p>
                      <Button variant="ghost" className="p-0 h-auto mt-1 text-primary" asChild>
                        <a href="https://studentprivacy.ed.gov/file-a-complaint" target="_blank" rel="noopener noreferrer">
                          Learn how to file a complaint →
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}