import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { 
  GraduationCap, 
  BookOpen, 
  Clock, 
  Users, 
  Star,
  Award,
  Plus,
  Settings,
  Download,
  CheckCircle
} from "lucide-react";
import type { TemplateWithDetails } from "@shared/schema";

interface TemplatePreviewModalProps {
  templateId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onApply?: (templateId: string) => void;
  onCustomize?: (templateId: string) => void;
}

export function TemplatePreviewModal({
  templateId,
  isOpen,
  onClose,
  onApply,
  onCustomize
}: TemplatePreviewModalProps) {
  const [showCustomizationModal, setShowCustomizationModal] = useState(false);

  // Fetch template details
  const { data: template, isLoading } = useQuery<TemplateWithDetails>({
    queryKey: ["/api/templates", templateId],
    enabled: !!templateId && isOpen
  });

  const handleApply = () => {
    if (templateId && onApply) {
      onApply(templateId);
    }
    onClose();
  };

  const handleCustomize = () => {
    if (templateId && onCustomize) {
      onCustomize(templateId);
    } else {
      setShowCustomizationModal(true);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "standard": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "accelerated": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "intensive": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {isLoading ? (
            <div className="space-y-4 p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-6 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
                <div className="h-20 bg-muted rounded"></div>
              </div>
            </div>
          ) : template ? (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <DialogTitle className="text-2xl flex items-center gap-3">
                      <GraduationCap className="w-6 h-6" />
                      {template.name}
                    </DialogTitle>
                    <DialogDescription>
                      {template.description}
                    </DialogDescription>
                  </div>
                  <Badge variant="secondary" className="text-sm">
                    {template.degreeLevel}
                  </Badge>
                </div>
              </DialogHeader>

              <div className="space-y-6">
                {/* Template Overview */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Program Overview</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold font-mono text-primary">
                          {template.totalCreditsRequired}
                        </div>
                        <div className="text-sm text-muted-foreground">Total Credits</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold font-mono text-primary">
                          {template.requirements.length}
                        </div>
                        <div className="text-sm text-muted-foreground">Requirements</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold font-mono text-primary">
                          {template.courses.length}
                        </div>
                        <div className="text-sm text-muted-foreground">Courses</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold font-mono text-primary">
                          {template.duration || "4"} {template.degreeLevel.includes("A") ? "yrs" : "yrs"}
                        </div>
                        <div className="text-sm text-muted-foreground">Duration</div>
                      </div>
                    </div>

                    <Separator />

                    <div className="flex flex-wrap gap-2">
                      <Badge className={getDifficultyColor(template.difficulty)} variant="secondary">
                        {template.difficulty}
                      </Badge>
                      {template.transferFriendly && (
                        <Badge variant="outline">Transfer Friendly</Badge>
                      )}
                      <Badge variant="outline">{template.academicSystem}</Badge>
                      <Badge variant="outline">{template.creditSystem}</Badge>
                    </div>

                    {template.tags && template.tags.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium">Subject Areas</h4>
                        <div className="flex flex-wrap gap-1">
                          {template.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Usage Statistics */}
                {template.usageStats && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Usage Statistics
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className="text-xl font-semibold font-mono">
                            {template.usageStats.totalUsage}
                          </div>
                          <div className="text-sm text-muted-foreground">Total Uses</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xl font-semibold font-mono">
                            {template.usageStats.recentUsage}
                          </div>
                          <div className="text-sm text-muted-foreground">Recent (30d)</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xl font-semibold font-mono flex items-center justify-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            {template.usageStats.averageRating.toFixed(1)}
                          </div>
                          <div className="text-sm text-muted-foreground">Rating</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xl font-semibold font-mono">
                            {template.usageStats.customizations}
                          </div>
                          <div className="text-sm text-muted-foreground">Customizations</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Detailed Information Tabs */}
                <Tabs defaultValue="requirements" className="space-y-4">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="requirements">Requirements</TabsTrigger>
                    <TabsTrigger value="courses">Course Sequence</TabsTrigger>
                    <TabsTrigger value="details">Additional Details</TabsTrigger>
                  </TabsList>

                  <TabsContent value="requirements" className="space-y-4">
                    <div className="grid gap-4">
                      {template.requirements.map((requirement) => (
                        <Card key={requirement.id}>
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-base">{requirement.title}</CardTitle>
                              <Badge variant="outline" className="font-mono">
                                {requirement.creditValueRequired} credits
                              </Badge>
                            </div>
                            {requirement.description && (
                              <CardDescription className="text-sm">
                                {requirement.description}
                              </CardDescription>
                            )}
                          </CardHeader>
                          <CardContent className="space-y-2">
                            <div className="flex items-center gap-4 text-sm">
                              <span className="font-medium">Type:</span>
                              <Badge variant="secondary">{requirement.requirementType}</Badge>
                              <span className="font-medium">Category:</span>
                              <span>{requirement.category}</span>
                            </div>
                            
                            {requirement.minGradeRequired && (
                              <div className="text-sm">
                                <span className="font-medium">Minimum Grade:</span> {requirement.minGradeRequired}
                              </div>
                            )}

                            {((requirement.clinicalHours ?? 0) > 0 || (requirement.labHours ?? 0) > 0 || requirement.internshipRequired || requirement.capstoneRequired) && (
                              <div className="space-y-1">
                                <div className="text-sm font-medium">Special Requirements:</div>
                                <div className="text-sm text-muted-foreground space-y-1">
                                  {(requirement.clinicalHours ?? 0) > 0 && (
                                    <div>• {requirement.clinicalHours} clinical hours</div>
                                  )}
                                  {(requirement.labHours ?? 0) > 0 && (
                                    <div>• {requirement.labHours} lab hours</div>
                                  )}
                                  {requirement.internshipRequired && (
                                    <div>• Internship required</div>
                                  )}
                                  {requirement.capstoneRequired && (
                                    <div>• Capstone project required</div>
                                  )}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="courses" className="space-y-4">
                    <div className="space-y-4">
                      {template.courses.slice(0, 20).map((course) => (
                        <div key={course.id} className="flex items-center gap-4 p-3 border rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium">{course.courseCode}: {course.title}</div>
                            <div className="text-sm text-muted-foreground">
                              {course.description}
                            </div>
                          </div>
                          <div className="text-right space-y-1">
                            <Badge variant="outline" className="font-mono">{course.creditValue} credits</Badge>
                            {course.recommendedTerm && (
                              <div className="text-xs text-muted-foreground">
                                Term <span className="font-mono">{course.recommendedTerm}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                      
                      {template.courses.length > 20 && (
                        <div className="text-center text-sm text-muted-foreground">
                          And <span className="font-mono">{template.courses.length - 20}</span> more courses...
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="details" className="space-y-4">
                    <div className="grid gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Academic Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="font-medium">Major:</span> {template.major}
                            </div>
                            {template.concentration && (
                              <div>
                                <span className="font-medium">Concentration:</span> {template.concentration}
                              </div>
                            )}
                            <div>
                              <span className="font-medium">Category:</span> {template.category}
                            </div>
                            {template.subcategory && (
                              <div>
                                <span className="font-medium">Subcategory:</span> {template.subcategory}
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>

                      {template.accreditationBodies && template.accreditationBodies.length > 0 && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">Accreditation</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              {template.accreditationBodies.map((body, index) => (
                                <div key={index} className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-green-600" />
                                  {body}
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  <Button 
                    onClick={handleApply}
                    className="flex-1"
                    data-testid="button-apply-template"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Apply Template
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={handleCustomize}
                    className="flex-1"
                    data-testid="button-customize-template"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Customize First
                  </Button>
                  <Button 
                    variant="outline"
                    size="icon"
                    data-testid="button-download-template"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Template Customization Modal */}
      {showCustomizationModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-card border rounded-lg shadow-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-2">Template Customization</h3>
            <p className="text-muted-foreground mb-4">
              Template customization feature is coming soon. For now, you can apply the template as-is.
            </p>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowCustomizationModal(false)}
              >
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  setShowCustomizationModal(false);
                  if (templateId && onApply) {
                    onApply(templateId);
                  }
                  onClose();
                }}
              >
                Apply Template
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}