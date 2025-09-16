import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Settings,
  Plus,
  Minus,
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle
} from "lucide-react";
import type { TemplateWithDetails, CustomizeTemplateRequest } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";

const customizationSchema = z.object({
  customizationName: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  totalCreditsRequired: z.number().min(15).max(300),
  modifications: z.object({
    requirements: z.array(z.object({
      id: z.string(),
      action: z.enum(["modify", "remove", "add"]),
      creditValueRequired: z.number().optional(),
      title: z.string().optional(),
      description: z.string().optional(),
      isRequired: z.boolean().optional()
    })).optional(),
    courses: z.array(z.object({
      id: z.string(),
      action: z.enum(["modify", "remove", "add"]),
      creditValue: z.number().optional(),
      title: z.string().optional(),
      isRequired: z.boolean().optional(),
      recommendedTerm: z.number().optional()
    })).optional(),
    general: z.object({
      duration: z.number().optional(),
      difficulty: z.enum(["standard", "accelerated", "intensive"]).optional(),
      transferFriendly: z.boolean().optional()
    }).optional()
  })
});

type CustomizationFormData = z.infer<typeof customizationSchema>;

interface TemplateCustomizationModalProps {
  templateId: string;
  isOpen: boolean;
  onClose: () => void;
  onApply?: (customizationId: string) => void;
}

export function TemplateCustomizationModal({
  templateId,
  isOpen,
  onClose,
  onApply
}: TemplateCustomizationModalProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const { toast } = useToast();

  // Fetch template details
  const { data: template, isLoading } = useQuery<TemplateWithDetails>({
    queryKey: ["/api/templates", templateId],
    enabled: !!templateId && isOpen
  });

  // Form setup
  const form = useForm<CustomizationFormData>({
    resolver: zodResolver(customizationSchema),
    defaultValues: {
      customizationName: "",
      description: "",
      totalCreditsRequired: Number(template?.totalCreditsRequired) || 120,
      modifications: {
        requirements: [],
        courses: [],
        general: {}
      }
    }
  });

  // Initialize form when template loads
  React.useEffect(() => {
    if (template) {
      form.reset({
        customizationName: `${template.name} - Custom`,
        description: `Customized version of ${template.name}`,
        totalCreditsRequired: Number(template.totalCreditsRequired),
        modifications: {
          requirements: [],
          courses: [],
          general: {
            duration: Number(template.duration) || undefined,
            difficulty: template.difficulty as "standard" | "accelerated" | "intensive" | undefined,
            transferFriendly: template.transferFriendly
          }
        }
      });
    }
  }, [template, form]);

  // Create customization mutation
  const createCustomizationMutation = useMutation({
    mutationFn: async (data: CustomizeTemplateRequest) => {
      const response = await apiRequest('POST', `/api/templates/${templateId}/customize`, data);
      return await response.json();
    },
    onSuccess: (result: any) => {
      toast({
        title: "Template Customized",
        description: "Your template customization has been saved successfully."
      });
      
      // Invalidate template queries
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      
      if (onApply && result.customizationId) {
        onApply(result.customizationId);
      }
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Customization Failed",
        description: error.message || "Failed to create template customization",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: CustomizationFormData) => {
    createCustomizationMutation.mutate({
      templateId,
      institutionId: "current", // This would come from auth context
      customizationName: data.customizationName,
      description: data.description,
      modifications: data.modifications
    });
  };

  const handleResetToDefault = () => {
    if (template) {
      form.reset({
        customizationName: `${template.name} - Custom`,
        description: `Customized version of ${template.name}`,
        totalCreditsRequired: Number(template.totalCreditsRequired),
        modifications: {
          requirements: [],
          courses: [],
          general: {
            duration: Number(template.duration) || undefined,
            difficulty: template.difficulty as "standard" | "accelerated" | "intensive" | undefined,
            transferFriendly: template.transferFriendly
          }
        }
      });
    }
  };

  if (!template) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-3">
            <Settings className="w-6 h-6" />
            Customize Template: {template.name}
          </DialogTitle>
          <DialogDescription>
            Modify this template to meet your institution's specific requirements.
            Changes will be saved as a custom template version.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="requirements">Requirements</TabsTrigger>
                <TabsTrigger value="courses">Courses</TabsTrigger>
                <TabsTrigger value="review">Review</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Customization Details</CardTitle>
                    <CardDescription>
                      Provide a name and description for your customized template.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="customizationName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Customization Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter a name for this customization"
                              {...field}
                              data-testid="input-customization-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Describe the changes you're making to this template"
                              rows={3}
                              {...field}
                              data-testid="textarea-customization-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>General Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="totalCreditsRequired"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Credits Required</FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              min={15}
                              max={300}
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              data-testid="input-total-credits"
                            />
                          </FormControl>
                          <FormDescription>
                            Minimum 15 credits, maximum 300 credits
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="modifications.general.difficulty"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Difficulty Level</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select difficulty" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="standard">Standard</SelectItem>
                                <SelectItem value="accelerated">Accelerated</SelectItem>
                                <SelectItem value="intensive">Intensive</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="modifications.general.duration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Duration (Years)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number"
                                min={1}
                                max={8}
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="modifications.general.transferFriendly"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                              <FormLabel>Transfer Friendly</FormLabel>
                              <FormDescription>
                                Accept transfer credits
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="requirements" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Requirement Modifications</CardTitle>
                    <CardDescription>
                      Modify, add, or remove degree requirements. Changes will be applied to your custom template.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {template.requirements.map((requirement) => (
                        <div key={requirement.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium">{requirement.title}</h4>
                            <Badge variant="outline">
                              {requirement.creditValueRequired} credits
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {requirement.description}
                          </p>
                          
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              <Settings className="w-4 h-4 mr-2" />
                              Modify
                            </Button>
                            <Button variant="outline" size="sm">
                              <Minus className="w-4 h-4 mr-2" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      ))}

                      <Button variant="outline" className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Add New Requirement
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="courses" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Course Modifications</CardTitle>
                    <CardDescription>
                      Modify course details, sequences, and requirements.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {template.courses.slice(0, 10).map((course) => (
                        <div key={course.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium">{course.courseCode}: {course.title}</div>
                            <div className="text-sm text-muted-foreground">
                              {course.creditValue} credits
                              {course.recommendedTerm && ` • Term ${course.recommendedTerm}`}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              <Settings className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Minus className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}

                      {template.courses.length > 10 && (
                        <div className="text-center text-sm text-muted-foreground py-2">
                          And {template.courses.length - 10} more courses...
                        </div>
                      )}

                      <Button variant="outline" className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Add New Course
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="review" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      Review Customization
                    </CardTitle>
                    <CardDescription>
                      Review your changes before creating the customized template.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div>
                        <strong>Customization Name:</strong> {form.watch("customizationName")}
                      </div>
                      <div>
                        <strong>Description:</strong> {form.watch("description")}
                      </div>
                      <div>
                        <strong>Total Credits:</strong> {form.watch("totalCreditsRequired")}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <h4 className="font-medium">Summary of Changes:</h4>
                      <div className="text-sm text-muted-foreground">
                        <div>• Modified general settings</div>
                        <div>• 0 requirement modifications</div>
                        <div>• 0 course modifications</div>
                      </div>
                    </div>

                    {form.formState.errors && Object.keys(form.formState.errors).length > 0 && (
                      <div className="p-3 border border-red-200 rounded-lg bg-red-50 dark:bg-red-950 dark:border-red-800">
                        <div className="flex items-center gap-2 text-red-800 dark:text-red-200">
                          <AlertTriangle className="w-4 h-4" />
                          <span className="font-medium">Please fix the following errors:</span>
                        </div>
                        <ul className="mt-2 text-sm text-red-700 dark:text-red-300 list-disc list-inside">
                          {Object.values(form.formState.errors).map((error, index) => (
                            <li key={index}>{error.message}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={handleResetToDefault}
                data-testid="button-reset-customization"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset to Default
              </Button>
              <div className="flex-1" />
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createCustomizationMutation.isPending}
                data-testid="button-save-customization"
              >
                <Save className="w-4 h-4 mr-2" />
                {createCustomizationMutation.isPending ? "Saving..." : "Save Customization"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}