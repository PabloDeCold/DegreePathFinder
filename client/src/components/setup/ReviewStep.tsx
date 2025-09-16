import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Eye, 
  ArrowLeft,
  Rocket,
  CheckCircle,
  AlertCircle,
  Building,
  Palette,
  GraduationCap,
  Users,
  Shield,
  Download,
  RefreshCw
} from "lucide-react";
import { type InstitutionSetupDetails, type InstitutionBranding, type InstitutionProgram, type InstitutionAdmin } from "@shared/schema";

interface ReviewStepProps {
  setupStatus?: any;
  onPrevious: () => void;
  onComplete: () => Promise<void>;
  isLoading?: boolean;
  institutionId?: string | null;
}

interface SetupData {
  details?: InstitutionSetupDetails;
  branding?: InstitutionBranding;
  programs?: InstitutionProgram[];
  admin?: InstitutionAdmin[];
}

export default function ReviewStep({ 
  setupStatus,
  onPrevious, 
  onComplete, 
  isLoading,
  institutionId 
}: ReviewStepProps) {
  const [confirmationChecks, setConfirmationChecks] = useState({
    dataAccuracy: false,
    termsAccepted: false,
    ferpaCompliance: false,
    technicalRequirements: false
  });

  const setupData: SetupData = setupStatus?.stepData || {};
  
  const allChecksComplete = Object.values(confirmationChecks).every(Boolean);

  const handleCheckChange = (key: keyof typeof confirmationChecks, checked: boolean) => {
    setConfirmationChecks(prev => ({
      ...prev,
      [key]: checked
    }));
  };

  const getCompletionStatus = () => {
    const requiredSteps = ['details', 'branding', 'programs', 'admin'];
    const completedSteps = setupStatus?.completedSteps || [];
    const completed = requiredSteps.filter(step => completedSteps.includes(step));
    
    return {
      completed: completed.length,
      total: requiredSteps.length,
      percentage: Math.round((completed.length / requiredSteps.length) * 100)
    };
  };

  const status = getCompletionStatus();

  return (
    <div className="space-y-6">
      {/* Setup Status Overview */}
      <Card data-testid="card-setup-status">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              <CardTitle>Setup Review</CardTitle>
            </div>
            <Badge 
              variant={status.percentage === 100 ? "default" : "secondary"}
              className="text-sm"
              data-testid="badge-completion-status"
            >
              {status.completed}/{status.total} Steps Complete
            </Badge>
          </div>
          <CardDescription>
            Review your institutional configuration before activating the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-primary/5 rounded-lg">
              <Building className="h-8 w-8 mx-auto text-primary mb-2" />
              <div className="text-sm font-medium">Institution</div>
              <div className="text-xs text-muted-foreground">
                {setupData.details?.name || 'Not configured'}
              </div>
            </div>
            <div className="p-4 bg-secondary/5 rounded-lg">
              <Palette className="h-8 w-8 mx-auto text-secondary mb-2" />
              <div className="text-sm font-medium">Branding</div>
              <div className="text-xs text-muted-foreground">
                {setupData.branding?.primaryColor ? 'Configured' : 'Default colors'}
              </div>
            </div>
            <div className="p-4 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <GraduationCap className="h-8 w-8 mx-auto text-green-600 mb-2" />
              <div className="text-sm font-medium">Programs</div>
              <div className="text-xs text-muted-foreground">
                {setupData.programs?.length || 0} programs
              </div>
            </div>
            <div className="p-4 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <Users className="h-8 w-8 mx-auto text-blue-600 mb-2" />
              <div className="text-sm font-medium">Administrators</div>
              <div className="text-xs text-muted-foreground">
                {setupData.admin?.length || 0} users
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Institution Details */}
      {setupData.details && (
        <Card data-testid="card-institution-details">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Institution Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium">Institution Name</Label>
                <p className="text-sm text-muted-foreground">{setupData.details.name}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Short Name</Label>
                <p className="text-sm text-muted-foreground">{setupData.details.shortName}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Domain</Label>
                <p className="text-sm text-muted-foreground">{setupData.details.domain}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Academic System</Label>
                <p className="text-sm text-muted-foreground capitalize">{setupData.details.academicSystem}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Credit System</Label>
                <p className="text-sm text-muted-foreground">{setupData.details.defaultCreditSystem?.replace('_', ' ')}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Timezone</Label>
                <p className="text-sm text-muted-foreground">{setupData.details.timezone}</p>
              </div>
            </div>
            
            {setupData.details.address && (
              <div>
                <Label className="text-sm font-medium">Address</Label>
                <p className="text-sm text-muted-foreground">
                  {setupData.details.address}
                  {setupData.details.city && `, ${setupData.details.city}`}
                  {setupData.details.state && `, ${setupData.details.state}`}
                  {setupData.details.postalCode && ` ${setupData.details.postalCode}`}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Branding Configuration */}
      {setupData.branding && (
        <Card data-testid="card-branding-review">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Branding Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Primary Color</Label>
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-6 h-6 rounded border"
                      style={{ backgroundColor: setupData.branding.primaryColor }}
                    />
                    <span className="text-sm text-muted-foreground">{setupData.branding.primaryColor}</span>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Secondary Color</Label>
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-6 h-6 rounded border"
                      style={{ backgroundColor: setupData.branding.secondaryColor }}
                    />
                    <span className="text-sm text-muted-foreground">{setupData.branding.secondaryColor}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Logos</Label>
                  <div className="space-y-2">
                    {setupData.branding.logoLightUrl && (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Light theme logo</span>
                      </div>
                    )}
                    {setupData.branding.logoDarkUrl && (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Dark theme logo</span>
                      </div>
                    )}
                    {setupData.branding.faviconUrl && (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Favicon</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Programs Summary */}
      {setupData.programs && setupData.programs.length > 0 && (
        <Card data-testid="card-programs-review">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Academic Programs ({setupData.programs.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {setupData.programs.map((program, index) => (
                <div key={program.id} className="flex items-center justify-between border rounded-lg p-3" data-testid={`program-review-${index}`}>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{program.code}</Badge>
                    <span className="font-medium">{program.name}</span>
                    <span className="text-sm text-muted-foreground">({program.degreeType})</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{program.department}</span>
                    <span>•</span>
                    <span>{program.creditRequirement} credits</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Administrators Summary */}
      {setupData.admin && setupData.admin.length > 0 && (
        <Card data-testid="card-admin-review">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Administrative Users ({setupData.admin.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {setupData.admin.map((admin, index) => (
                <div key={admin.id} className="flex items-center justify-between border rounded-lg p-3" data-testid={`admin-review-${index}`}>
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{admin.firstName} {admin.lastName}</span>
                    <Badge variant="outline">{admin.role}</Badge>
                    {admin.department && (
                      <span className="text-sm text-muted-foreground">• {admin.department}</span>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {admin.email}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pre-launch Checklist */}
      <Card className="border-amber-200 dark:border-amber-800" data-testid="card-checklist">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Pre-Launch Checklist
          </CardTitle>
          <CardDescription>
            Please confirm the following before activating your institutional setup.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Checkbox
                checked={confirmationChecks.dataAccuracy}
                onCheckedChange={(checked) => handleCheckChange('dataAccuracy', checked as boolean)}
                data-testid="checkbox-data-accuracy"
              />
              <div>
                <Label className="text-sm font-medium">Data Accuracy</Label>
                <p className="text-xs text-muted-foreground">
                  I have reviewed all configuration data and confirm it is accurate and complete.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                checked={confirmationChecks.termsAccepted}
                onCheckedChange={(checked) => handleCheckChange('termsAccepted', checked as boolean)}
                data-testid="checkbox-terms"
              />
              <div>
                <Label className="text-sm font-medium">Terms and Conditions</Label>
                <p className="text-xs text-muted-foreground">
                  I accept the terms of service and understand the responsibilities of system administration.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                checked={confirmationChecks.ferpaCompliance}
                onCheckedChange={(checked) => handleCheckChange('ferpaCompliance', checked as boolean)}
                data-testid="checkbox-ferpa"
              />
              <div>
                <Label className="text-sm font-medium">FERPA Compliance</Label>
                <p className="text-xs text-muted-foreground">
                  I understand FERPA requirements and commit to maintaining student privacy and data security.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                checked={confirmationChecks.technicalRequirements}
                onCheckedChange={(checked) => handleCheckChange('technicalRequirements', checked as boolean)}
                data-testid="checkbox-technical"
              />
              <div>
                <Label className="text-sm font-medium">Technical Requirements</Label>
                <p className="text-xs text-muted-foreground">
                  I confirm that our institution meets the technical requirements for system operation.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Activation */}
      <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20" data-testid="card-activation">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-900 dark:text-green-100">
            <Rocket className="h-5 w-5" />
            Ready for Activation
          </CardTitle>
          <CardDescription className="text-green-700 dark:text-green-300">
            Your institutional setup is complete and ready to be activated. Click the button below to launch your degree audit system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-300">
              <CheckCircle className="h-4 w-4" />
              All configuration steps completed
            </div>
            <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-300">
              <CheckCircle className="h-4 w-4" />
              Administrative users configured
            </div>
            <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-300">
              <CheckCircle className="h-4 w-4" />
              Academic programs set up
            </div>
            <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-300">
              <CheckCircle className="h-4 w-4" />
              Branding and customization applied
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button 
          type="button" 
          variant="outline" 
          onClick={onPrevious}
          data-testid="button-previous"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>

        <Button 
          onClick={onComplete}
          disabled={isLoading || !allChecksComplete || status.percentage < 100}
          size="lg"
          className="px-8"
          data-testid="button-activate-system"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 animate-spin" />
              Activating System...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Rocket className="h-4 w-4" />
              Activate System
            </div>
          )}
        </Button>
      </div>
    </div>
  );
}

function Label({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={className}>{children}</div>;
}