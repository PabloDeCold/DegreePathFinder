import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { 
  Palette, 
  Upload, 
  Eye, 
  ArrowRight,
  ArrowLeft,
  Image as ImageIcon,
  X,
  Download,
  Sun,
  Moon
} from "lucide-react";
import { institutionBrandingSchema, type InstitutionBranding } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface BrandingStepProps {
  data: Partial<InstitutionBranding>;
  onChange: (data: Partial<InstitutionBranding>) => void;
  onNext: () => void;
  onPrevious: () => void;
  isLoading?: boolean;
  institutionId?: string | null;
}

// Predefined color palettes for quick selection
const colorPalettes = [
  { name: "University Blue", primary: "#1e40af", secondary: "#0ea5e9" },
  { name: "Academic Green", primary: "#059669", secondary: "#10b981" },
  { name: "Traditional Purple", primary: "#7c3aed", secondary: "#a855f7" },
  { name: "Crimson Red", primary: "#dc2626", secondary: "#ef4444" },
  { name: "Golden Orange", primary: "#ea580c", secondary: "#f97316" },
  { name: "Forest Green", primary: "#047857", secondary: "#059669" },
  { name: "Royal Purple", primary: "#6366f1", secondary: "#8b5cf6" },
  { name: "Slate Modern", primary: "#475569", secondary: "#64748b" }
];

export default function BrandingStep({ 
  data, 
  onChange, 
  onNext, 
  onPrevious, 
  isLoading,
  institutionId 
}: BrandingStepProps) {
  const [formData, setFormData] = useState<Partial<InstitutionBranding>>(data);
  const [previewMode, setPreviewMode] = useState<"light" | "dark">("light");
  const [uploadingAsset, setUploadingAsset] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InstitutionBranding>({
    resolver: zodResolver(institutionBrandingSchema),
    defaultValues: {
      primaryColor: data.primaryColor || "#8B5CF6",
      secondaryColor: data.secondaryColor || "#06B6D4",
      logoLightUrl: data.logoLightUrl || null,
      logoDarkUrl: data.logoDarkUrl || null,
      faviconUrl: data.faviconUrl || null,
      customCss: data.customCss || null
    }
  });

  const watchedValues = form.watch();

  useEffect(() => {
    const updatedData = { ...formData, ...watchedValues };
    setFormData(updatedData);
    onChange(updatedData);
  }, [watchedValues, onChange]);

  // File upload mutation
  const uploadAssetMutation = useMutation({
    mutationFn: async ({ file, assetType }: { file: File; assetType: string }) => {
      if (!institutionId) throw new Error("Institution ID not found");
      
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch(`/api/setup/${institutionId}/upload/${assetType}`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      return response.json();
    },
    onSuccess: (data, variables) => {
      const { assetType } = variables;
      
      // Update form with new asset URL
      if (assetType === 'logo_light') {
        form.setValue('logoLightUrl', data.assetUrl);
      } else if (assetType === 'logo_dark') {
        form.setValue('logoDarkUrl', data.assetUrl);
      } else if (assetType === 'favicon') {
        form.setValue('faviconUrl', data.assetUrl);
      }
      
      toast({
        title: "Upload Successful",
        description: `${assetType.replace('_', ' ')} uploaded successfully.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload asset",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setUploadingAsset(null);
    }
  });

  const handleFileUpload = async (file: File, assetType: string) => {
    setUploadingAsset(assetType);
    await uploadAssetMutation.mutateAsync({ file, assetType });
  };

  const handleColorPaletteSelect = (palette: typeof colorPalettes[0]) => {
    form.setValue('primaryColor', palette.primary);
    form.setValue('secondaryColor', palette.secondary);
  };

  const handleSubmit = async (formData: InstitutionBranding) => {
    onNext();
  };

  const getPreviewStyle = () => {
    const style: any = {
      '--primary': watchedValues.primaryColor || '#8B5CF6',
      '--secondary': watchedValues.secondaryColor || '#06B6D4',
    };
    
    if (previewMode === 'dark') {
      style.backgroundColor = '#0f172a';
      style.color = '#f1f5f9';
    } else {
      style.backgroundColor = '#ffffff';
      style.color = '#0f172a';
    }
    
    return style;
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Color Configuration */}
          <Card data-testid="card-color-config">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Brand Colors
              </CardTitle>
              <CardDescription>
                Choose colors that represent your institution's brand identity.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Quick Color Palettes */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Quick Color Palettes</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {colorPalettes.map((palette) => (
                    <Button
                      key={palette.name}
                      type="button"
                      variant="outline"
                      className="h-auto p-3 flex-col gap-2"
                      onClick={() => handleColorPaletteSelect(palette)}
                      data-testid={`button-palette-${palette.name.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <div className="flex gap-1">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: palette.primary }}
                        />
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: palette.secondary }}
                        />
                      </div>
                      <span className="text-xs">{palette.name}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Custom Color Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="primaryColor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Color</FormLabel>
                      <div className="flex gap-3">
                        <FormControl>
                          <Input
                            type="color"
                            className="w-12 h-10 p-1 border rounded cursor-pointer"
                            data-testid="input-primary-color"
                            {...field}
                          />
                        </FormControl>
                        <FormControl>
                          <Input
                            type="text"
                            placeholder="#8B5CF6"
                            className="flex-1"
                            data-testid="input-primary-color-text"
                            {...field}
                          />
                        </FormControl>
                      </div>
                      <FormDescription>Main brand color used for headers and primary elements</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="secondaryColor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Secondary Color</FormLabel>
                      <div className="flex gap-3">
                        <FormControl>
                          <Input
                            type="color"
                            className="w-12 h-10 p-1 border rounded cursor-pointer"
                            data-testid="input-secondary-color"
                            {...field}
                          />
                        </FormControl>
                        <FormControl>
                          <Input
                            type="text"
                            placeholder="#06B6D4"
                            className="flex-1"
                            data-testid="input-secondary-color-text"
                            {...field}
                          />
                        </FormControl>
                      </div>
                      <FormDescription>Accent color for buttons and highlights</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Logo and Assets */}
          <Card data-testid="card-assets">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5" />
                Logos and Assets
              </CardTitle>
              <CardDescription>
                Upload your institutional logos and favicon. Recommended formats: PNG, SVG, or JPG.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Light Logo */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Light Theme Logo</Label>
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors">
                    {watchedValues.logoLightUrl ? (
                      <div className="space-y-3">
                        <img 
                          src={watchedValues.logoLightUrl} 
                          alt="Light logo" 
                          className="max-h-16 mx-auto"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => form.setValue('logoLightUrl', null)}
                          data-testid="button-remove-light-logo"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                        <div>
                          <Label
                            htmlFor="light-logo-upload"
                            className="cursor-pointer text-sm font-medium text-primary hover:text-primary/80"
                          >
                            {uploadingAsset === 'logo_light' ? 'Uploading...' : 'Upload Light Logo'}
                          </Label>
                          <input
                            id="light-logo-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileUpload(file, 'logo_light');
                            }}
                            data-testid="input-light-logo-upload"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">PNG, SVG, or JPG up to 5MB</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Dark Logo */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Dark Theme Logo</Label>
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors">
                    {watchedValues.logoDarkUrl ? (
                      <div className="space-y-3">
                        <div className="bg-gray-900 p-2 rounded">
                          <img 
                            src={watchedValues.logoDarkUrl} 
                            alt="Dark logo" 
                            className="max-h-16 mx-auto"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => form.setValue('logoDarkUrl', null)}
                          data-testid="button-remove-dark-logo"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                        <div>
                          <Label
                            htmlFor="dark-logo-upload"
                            className="cursor-pointer text-sm font-medium text-primary hover:text-primary/80"
                          >
                            {uploadingAsset === 'logo_dark' ? 'Uploading...' : 'Upload Dark Logo'}
                          </Label>
                          <input
                            id="dark-logo-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileUpload(file, 'logo_dark');
                            }}
                            data-testid="input-dark-logo-upload"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">PNG, SVG, or JPG up to 5MB</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Favicon */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Favicon</Label>
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors">
                    {watchedValues.faviconUrl ? (
                      <div className="space-y-3">
                        <img 
                          src={watchedValues.faviconUrl} 
                          alt="Favicon" 
                          className="w-8 h-8 mx-auto"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => form.setValue('faviconUrl', null)}
                          data-testid="button-remove-favicon"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                        <div>
                          <Label
                            htmlFor="favicon-upload"
                            className="cursor-pointer text-sm font-medium text-primary hover:text-primary/80"
                          >
                            {uploadingAsset === 'favicon' ? 'Uploading...' : 'Upload Favicon'}
                          </Label>
                          <input
                            id="favicon-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileUpload(file, 'favicon');
                            }}
                            data-testid="input-favicon-upload"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">Square image, preferably 32x32px</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card data-testid="card-preview">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  <CardTitle>Preview</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPreviewMode(previewMode === 'light' ? 'dark' : 'light')}
                    data-testid="button-toggle-preview-mode"
                  >
                    {previewMode === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                    {previewMode === 'light' ? 'Dark' : 'Light'} Mode
                  </Button>
                </div>
              </div>
              <CardDescription>
                See how your branding will look in the application.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                className="rounded-lg border p-6 transition-all duration-200"
                style={getPreviewStyle()}
                data-testid="preview-container"
              >
                {/* Mock Header */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-current/10">
                  <div className="flex items-center gap-3">
                    {(previewMode === 'light' ? watchedValues.logoLightUrl : watchedValues.logoDarkUrl) ? (
                      <img 
                        src={previewMode === 'light' ? watchedValues.logoLightUrl! : watchedValues.logoDarkUrl!}
                        alt="Logo preview"
                        className="h-8"
                      />
                    ) : (
                      <div 
                        className="w-8 h-8 rounded"
                        style={{ backgroundColor: watchedValues.primaryColor }}
                      />
                    )}
                    <span className="font-semibold">University Portal</span>
                  </div>
                  <Badge style={{ backgroundColor: watchedValues.secondaryColor, color: 'white' }}>
                    Student Dashboard
                  </Badge>
                </div>

                {/* Mock Content */}
                <div className="space-y-4">
                  <h3 
                    className="text-lg font-semibold"
                    style={{ color: watchedValues.primaryColor }}
                  >
                    Degree Audit Dashboard
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div 
                      className="p-4 rounded-lg border"
                      style={{ borderColor: watchedValues.primaryColor + '20', backgroundColor: watchedValues.primaryColor + '05' }}
                    >
                      <h4 className="font-medium mb-2">Progress Overview</h4>
                      <div 
                        className="h-2 rounded-full mb-2"
                        style={{ backgroundColor: watchedValues.primaryColor + '20' }}
                      >
                        <div 
                          className="h-2 rounded-full w-2/3"
                          style={{ backgroundColor: watchedValues.primaryColor }}
                        />
                      </div>
                      <p className="text-sm opacity-70">67% Complete</p>
                    </div>
                    
                    <div 
                      className="p-4 rounded-lg"
                      style={{ backgroundColor: watchedValues.secondaryColor + '10' }}
                    >
                      <h4 className="font-medium mb-2">Current Semester</h4>
                      <p className="text-sm opacity-70">Fall 2024 • 15 Credits</p>
                      <Button 
                        size="sm" 
                        className="mt-2"
                        style={{ 
                          backgroundColor: watchedValues.secondaryColor,
                          color: 'white'
                        }}
                      >
                        View Courses
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Custom CSS (Advanced) */}
          <Card data-testid="card-custom-css">
            <CardHeader>
              <CardTitle>Advanced Customization (Optional)</CardTitle>
              <CardDescription>
                Add custom CSS to further customize the appearance of your application.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="customCss"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custom CSS</FormLabel>
                    <FormControl>
                      <textarea
                        className="w-full p-3 border rounded-md font-mono text-sm resize-y"
                        rows={4}
                        placeholder="/* Add custom CSS here */
.custom-header {
  font-family: 'Your Custom Font';
}"
                        data-testid="input-custom-css"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Use CSS to add custom fonts, animations, or styling. Changes will be applied system-wide.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
              type="submit" 
              disabled={isLoading}
              data-testid="button-next"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></div>
                  Saving...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </div>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}