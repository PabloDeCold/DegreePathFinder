import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  CheckCircle, 
  Circle, 
  ArrowLeft, 
  ArrowRight,
  GraduationCap,
  Palette,
  Users,
  Settings,
  Eye,
  Rocket
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

// Import step components
import WelcomeStep from "@/components/setup/WelcomeStep";
import InstitutionDetailsStep from "@/components/setup/InstitutionDetailsStep";
import BrandingStep from "@/components/setup/BrandingStep";
import ProgramsStep from "@/components/setup/ProgramsStep";
import AdminStep from "@/components/setup/AdminStep";
import ReviewStep from "@/components/setup/ReviewStep";

interface SetupStep {
  id: string;
  title: string;
  description: string;
  icon: any;
  component: React.ComponentType<any>;
}

const setupSteps: SetupStep[] = [
  {
    id: "welcome",
    title: "Welcome",
    description: "Get started with institutional setup",
    icon: GraduationCap,
    component: WelcomeStep
  },
  {
    id: "details",
    title: "Institution Details",
    description: "Basic information and academic settings",
    icon: Settings,
    component: InstitutionDetailsStep
  },
  {
    id: "branding",
    title: "Branding",
    description: "Customize colors, logos, and theme",
    icon: Palette,
    component: BrandingStep
  },
  {
    id: "programs",
    title: "Programs",
    description: "Set up degrees and departments",
    icon: GraduationCap,
    component: ProgramsStep
  },
  {
    id: "admin",
    title: "Administration",
    description: "Create admin accounts and permissions",
    icon: Users,
    component: AdminStep
  },
  {
    id: "review",
    title: "Review & Launch",
    description: "Review settings and activate system",
    icon: Rocket,
    component: ReviewStep
  }
];

export default function InstitutionalSetup() {
  const [location, setLocation] = useLocation();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [institutionId, setInstitutionId] = useState<string | null>(null);
  const [stepData, setStepData] = useState<Record<string, any>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get setup status if institution ID is available
  const { data: setupStatus, isLoading: statusLoading } = useQuery({
    queryKey: ["/api/setup/status", institutionId],
    enabled: !!institutionId,
    refetchInterval: 5000 // Auto-refresh every 5 seconds
  });

  // Initialize setup mutation
  const initializeSetupMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("/api/setup/initialize", {
        method: "POST",
        body: data
      });
    },
    onSuccess: (data) => {
      setInstitutionId(data.institutionId);
      toast({
        title: "Setup Initialized",
        description: "Your institutional setup has been started successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Initialization Failed",
        description: error.message || "Failed to initialize setup",
        variant: "destructive",
      });
    }
  });

  // Update step mutation
  const updateStepMutation = useMutation({
    mutationFn: async ({ step, data, completed }: { step: string; data: any; completed?: boolean }) => {
      if (!institutionId) throw new Error("Institution ID not found");
      return apiRequest(`/api/setup/${institutionId}/step/${step}`, {
        method: "PUT",
        body: { stepData: data, completed }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/setup/status", institutionId] });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update step",
        variant: "destructive",
      });
    }
  });

  // Complete setup mutation
  const completeSetupMutation = useMutation({
    mutationFn: async () => {
      if (!institutionId) throw new Error("Institution ID not found");
      return apiRequest(`/api/setup/${institutionId}/complete`, {
        method: "POST"
      });
    },
    onSuccess: () => {
      toast({
        title: "Setup Complete!",
        description: "Your institutional setup has been completed successfully.",
      });
      // Redirect to dashboard or admin panel
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Completion Failed",
        description: error.message || "Failed to complete setup",
        variant: "destructive",
      });
    }
  });

  // Initialize step data from setup status
  useEffect(() => {
    if (setupStatus?.stepData) {
      setStepData(setupStatus.stepData);
      
      // Find current step index based on setup status
      const currentStepId = setupStatus.currentStep;
      const stepIndex = setupSteps.findIndex(step => step.id === currentStepId);
      if (stepIndex >= 0) {
        setCurrentStepIndex(stepIndex);
      }
    }
  }, [setupStatus]);

  const currentStep = setupSteps[currentStepIndex];
  const progress = ((currentStepIndex + 1) / setupSteps.length) * 100;

  const handleNext = async () => {
    if (currentStepIndex < setupSteps.length - 1) {
      // Save current step data
      if (institutionId) {
        await updateStepMutation.mutateAsync({
          step: currentStep.id,
          data: stepData[currentStep.id] || {},
          completed: true
        });
      }
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const handleStepClick = (stepIndex: number) => {
    // Only allow clicking on completed steps or the current step
    if (setupStatus?.completedSteps?.includes(setupSteps[stepIndex].id) || stepIndex <= currentStepIndex) {
      setCurrentStepIndex(stepIndex);
    }
  };

  const handleStepDataChange = (stepId: string, data: any) => {
    setStepData(prev => ({
      ...prev,
      [stepId]: data
    }));
  };

  const handleInitialize = async (data: any) => {
    await initializeSetupMutation.mutateAsync(data);
  };

  const handleComplete = async () => {
    await completeSetupMutation.mutateAsync();
  };

  const isStepCompleted = (stepId: string) => {
    return setupStatus?.completedSteps?.includes(stepId) || false;
  };

  const isStepAccessible = (stepIndex: number) => {
    return stepIndex <= currentStepIndex || isStepCompleted(setupSteps[stepIndex].id);
  };

  const getCurrentStepComponent = () => {
    const Component = currentStep.component;
    return (
      <Component
        data={stepData[currentStep.id] || {}}
        onChange={(data: any) => handleStepDataChange(currentStep.id, data)}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onInitialize={handleInitialize}
        onComplete={handleComplete}
        isLoading={updateStepMutation.isPending || completeSetupMutation.isPending}
        institutionId={institutionId}
        setupStatus={setupStatus}
      />
    );
  };

  if (statusLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
          <p className="text-muted-foreground">Loading setup...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-cyan-50 dark:from-purple-950 dark:via-gray-900 dark:to-cyan-950">
      <div className="container max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent mb-2" data-testid="text-setup-title">
            Institutional Setup Wizard
          </h1>
          <p className="text-muted-foreground text-lg" data-testid="text-setup-description">
            Configure your degree audit system for your institution
          </p>
        </div>

        {/* Progress Bar */}
        <Card className="mb-8" data-testid="card-progress">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium" data-testid="text-progress-label">Setup Progress</span>
              <span className="text-sm text-muted-foreground" data-testid="text-progress-percentage">
                {Math.round(progress)}% Complete
              </span>
            </div>
            <Progress value={progress} className="h-2" data-testid="progress-setup" />
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Step Navigation Sidebar */}
          <div className="lg:col-span-1">
            <Card data-testid="card-navigation">
              <CardHeader>
                <CardTitle className="text-lg">Setup Steps</CardTitle>
                <CardDescription>Follow these steps to configure your system</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {setupSteps.map((step, index) => {
                  const Icon = step.icon;
                  const completed = isStepCompleted(step.id);
                  const accessible = isStepAccessible(index);
                  const current = index === currentStepIndex;

                  return (
                    <div key={step.id}>
                      <Button
                        variant={current ? "default" : completed ? "secondary" : "ghost"}
                        className={`w-full justify-start gap-3 h-auto p-4 ${
                          accessible ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                        }`}
                        onClick={() => accessible && handleStepClick(index)}
                        disabled={!accessible}
                        data-testid={`button-step-${step.id}`}
                      >
                        <div className="flex-shrink-0">
                          {completed ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : current ? (
                            <div className="h-5 w-5 rounded-full bg-primary border-2 border-background"></div>
                          ) : (
                            <Circle className="h-5 w-5" />
                          )}
                        </div>
                        <div className="flex-1 text-left">
                          <div className="font-medium text-sm">{step.title}</div>
                          <div className="text-xs text-muted-foreground">{step.description}</div>
                        </div>
                        <Icon className="h-4 w-4 flex-shrink-0" />
                      </Button>
                      {index < setupSteps.length - 1 && (
                        <div className="h-4 w-px bg-border ml-6 my-1"></div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Status Summary */}
            {setupStatus && (
              <Card className="mt-6" data-testid="card-status">
                <CardHeader>
                  <CardTitle className="text-lg">Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Institution ID</span>
                    <Badge variant="outline" className="font-mono text-xs" data-testid="badge-institution-id">
                      {institutionId?.slice(0, 8)}...
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Completed Steps</span>
                    <Badge variant="secondary" data-testid="badge-completed-steps">
                      {setupStatus.completedSteps?.length || 0} / {setupSteps.length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Setup Status</span>
                    <Badge 
                      variant={setupStatus.setupCompleted ? "default" : "secondary"}
                      data-testid="badge-setup-status"
                    >
                      {setupStatus.setupCompleted ? "Complete" : "In Progress"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Main Step Content */}
          <div className="lg:col-span-3">
            <Card className="min-h-[600px]" data-testid="card-step-content">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <currentStep.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl" data-testid="text-step-title">{currentStep.title}</CardTitle>
                    <CardDescription data-testid="text-step-description">{currentStep.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {getCurrentStepComponent()}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}