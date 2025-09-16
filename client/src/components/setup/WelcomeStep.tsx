import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, 
  GraduationCap, 
  Palette, 
  Users, 
  Settings, 
  Shield,
  ArrowRight,
  Clock,
  FileText
} from "lucide-react";

interface WelcomeStepProps {
  onNext: () => void;
  isLoading?: boolean;
}

const features = [
  {
    icon: GraduationCap,
    title: "Academic Configuration",
    description: "Set up your institution's academic calendar, credit systems, and degree requirements"
  },
  {
    icon: Palette,
    title: "Custom Branding",
    description: "Apply your institutional colors, logos, and create a branded experience"
  },
  {
    icon: Users,
    title: "Administrative Setup",
    description: "Create admin accounts and configure user permissions and access levels"
  },
  {
    icon: Shield,
    title: "FERPA Compliance",
    description: "Configure privacy settings and ensure compliance with educational privacy laws"
  }
];

const requirements = [
  "Administrator access to your institution's systems",
  "Institutional logos and branding assets",
  "Academic calendar and degree program information",
  "List of initial administrative users"
];

export default function WelcomeStep({ onNext, isLoading }: WelcomeStepProps) {
  return (
    <div className="space-y-8">
      {/* Welcome Hero */}
      <div className="text-center space-y-4">
        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-full flex items-center justify-center">
          <GraduationCap className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent" data-testid="text-welcome-title">
          Welcome to Your Institutional Setup
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-welcome-description">
          Let's configure the Universal Degree Audit System for your institution. 
          This wizard will guide you through setting up everything needed to get started.
        </p>
      </div>

      {/* Setup Overview */}
      <Card data-testid="card-setup-overview">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            What We'll Configure Together
          </CardTitle>
          <CardDescription>
            This setup process typically takes 15-30 minutes and covers all essential institutional settings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="flex gap-3" data-testid={`feature-${index}`}>
                  <div className="flex-shrink-0 p-2 rounded-lg bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Prerequisites */}
      <Card data-testid="card-prerequisites">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Before We Begin
          </CardTitle>
          <CardDescription>
            Please ensure you have the following information and materials ready:
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {requirements.map((requirement, index) => (
              <div key={index} className="flex items-center gap-3" data-testid={`requirement-${index}`}>
                <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                <span className="text-sm">{requirement}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Time Estimate */}
      <Card className="bg-gradient-to-r from-purple-50 to-cyan-50 dark:from-purple-950/50 dark:to-cyan-950/50 border-purple-200 dark:border-purple-800" data-testid="card-time-estimate">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-purple-100 dark:bg-purple-900">
              <Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="font-semibold text-purple-900 dark:text-purple-100">Estimated Time: 15-30 minutes</h3>
              <p className="text-sm text-purple-700 dark:text-purple-300">
                You can save your progress at any time and return later to complete the setup.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress Indicators */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        {["Welcome", "Details", "Branding", "Programs", "Admin", "Review"].map((step, index) => (
          <div key={step} className="text-center" data-testid={`step-indicator-${index}`}>
            <div className={`mx-auto w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              index === 0 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted text-muted-foreground"
            }`}>
              {index + 1}
            </div>
            <div className="text-xs text-muted-foreground mt-1">{step}</div>
          </div>
        ))}
      </div>

      {/* Action Button */}
      <div className="flex justify-center">
        <Button 
          size="lg" 
          onClick={onNext}
          disabled={isLoading}
          className="px-8 py-3 text-lg"
          data-testid="button-get-started"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></div>
              Getting Started...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              Get Started
              <ArrowRight className="h-5 w-5" />
            </div>
          )}
        </Button>
      </div>
    </div>
  );
}