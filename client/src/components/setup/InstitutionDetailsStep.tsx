import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Building2, 
  Globe, 
  Calendar, 
  CreditCard,
  Clock,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Mail,
  Phone
} from "lucide-react";
import { institutionSetupDetailsSchema, type InstitutionSetupDetails } from "@shared/schema";

interface InstitutionDetailsStepProps {
  data: Partial<InstitutionSetupDetails>;
  onChange: (data: Partial<InstitutionSetupDetails>) => void;
  onNext: () => void;
  onPrevious: () => void;
  onInitialize?: (data: InstitutionSetupDetails) => Promise<void>;
  isLoading?: boolean;
  institutionId?: string | null;
}

const academicSystems = [
  { value: "semester", label: "Semester System", description: "Fall, Spring, Summer" },
  { value: "quarter", label: "Quarter System", description: "Fall, Winter, Spring, Summer" },
  { value: "trimester", label: "Trimester System", description: "Fall, Winter, Spring" }
];

const creditSystems = [
  { value: "credit_hours", label: "Credit Hours", description: "Traditional semester/quarter hours" },
  { value: "units", label: "Units", description: "California-style unit system" },
  { value: "ects", label: "ECTS", description: "European Credit Transfer System" }
];

const timezones = [
  "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles",
  "America/Phoenix", "America/Anchorage", "Pacific/Honolulu",
  "America/Toronto", "America/Vancouver", "Europe/London", "Europe/Paris"
];

export default function InstitutionDetailsStep({ 
  data, 
  onChange, 
  onNext, 
  onPrevious, 
  onInitialize,
  isLoading,
  institutionId 
}: InstitutionDetailsStepProps) {
  const [formData, setFormData] = useState<Partial<InstitutionSetupDetails>>(data);

  const form = useForm<InstitutionSetupDetails>({
    resolver: zodResolver(institutionSetupDetailsSchema),
    defaultValues: {
      name: data.name || "",
      shortName: data.shortName || "",
      domain: data.domain || "",
      address: data.address || "",
      city: data.city || "",
      state: data.state || "",
      postalCode: data.postalCode || "",
      country: data.country || "United States",
      phone: data.phone || "",
      email: data.email || "",
      website: data.website || "",
      academicSystem: data.academicSystem || "semester",
      defaultCreditSystem: data.defaultCreditSystem || "credit_hours",
      timezone: data.timezone || "America/New_York",
      studentIdFormat: data.studentIdFormat || "YYYY-NNNNNN",
      studentIdPrefix: data.studentIdPrefix || ""
    }
  });

  const watchedValues = form.watch();

  useEffect(() => {
    const updatedData = { ...formData, ...watchedValues };
    setFormData(updatedData);
    onChange(updatedData);
  }, [watchedValues, onChange]);

  const handleSubmit = async (formData: InstitutionSetupDetails) => {
    if (!institutionId && onInitialize) {
      // Initialize setup if not already done
      await onInitialize(formData);
    } else {
      // Continue to next step
      onNext();
    }
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Basic Information */}
          <Card data-testid="card-basic-info">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Basic Information
              </CardTitle>
              <CardDescription>
                Provide the basic details about your educational institution.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Institution Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="University of Example" data-testid="input-institution-name" {...field} />
                      </FormControl>
                      <FormDescription>Full official name of your institution</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="shortName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Short Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="UOE" maxLength={20} data-testid="input-short-name" {...field} />
                      </FormControl>
                      <FormDescription>Abbreviated name or acronym</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="domain"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Domain *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="example.edu" 
                        data-testid="input-domain"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>Your institution's primary domain (used for email and system identification)</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card data-testid="card-contact-info">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Contact Information
              </CardTitle>
              <CardDescription>
                Location and contact details for your institution.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Street address" data-testid="input-address" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input placeholder="City" data-testid="input-city" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State/Province</FormLabel>
                      <FormControl>
                        <Input placeholder="State" data-testid="input-state" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="postalCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Postal Code</FormLabel>
                      <FormControl>
                        <Input placeholder="ZIP/Postal" data-testid="input-postal-code" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl>
                        <Input placeholder="+1 (555) 123-4567" data-testid="input-phone" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="contact@example.edu" data-testid="input-email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website</FormLabel>
                      <FormControl>
                        <Input placeholder="https://www.example.edu" data-testid="input-website" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Academic Configuration */}
          <Card data-testid="card-academic-config">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Academic Configuration
              </CardTitle>
              <CardDescription>
                Configure your institution's academic calendar and credit systems.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="academicSystem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Academic System *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} data-testid="select-academic-system">
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select academic system" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {academicSystems.map((system) => (
                            <SelectItem key={system.value} value={system.value}>
                              <div>
                                <div className="font-medium">{system.label}</div>
                                <div className="text-sm text-muted-foreground">{system.description}</div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="defaultCreditSystem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Credit System *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} data-testid="select-credit-system">
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select credit system" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {creditSystems.map((system) => (
                            <SelectItem key={system.value} value={system.value}>
                              <div>
                                <div className="font-medium">{system.label}</div>
                                <div className="text-sm text-muted-foreground">{system.description}</div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="timezone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Timezone *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} data-testid="select-timezone">
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select timezone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timezones.map((tz) => (
                          <SelectItem key={tz} value={tz}>
                            {tz.replace(/_/g, ' ')}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>Primary timezone for your institution</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Student ID Configuration */}
          <Card data-testid="card-student-id-config">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Student ID Configuration
              </CardTitle>
              <CardDescription>
                Configure how student IDs are formatted at your institution.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="studentIdFormat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student ID Format</FormLabel>
                      <FormControl>
                        <Input placeholder="YYYY-NNNNNN" data-testid="input-student-id-format" {...field} />
                      </FormControl>
                      <FormDescription>
                        Use YYYY for year, N for numbers, A for letters (e.g., YYYY-NNNNNN)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="studentIdPrefix"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student ID Prefix (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="STU" maxLength={10} data-testid="input-student-id-prefix" {...field} />
                      </FormControl>
                      <FormDescription>Optional prefix for all student IDs</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Preview */}
              {watchedValues.studentIdFormat && (
                <div className="p-4 bg-muted rounded-lg">
                  <div className="text-sm font-medium mb-2">Preview:</div>
                  <Badge variant="outline" className="font-mono" data-testid="badge-student-id-preview">
                    {watchedValues.studentIdPrefix && `${watchedValues.studentIdPrefix}-`}
                    {watchedValues.studentIdFormat.replace(/Y/g, '2').replace(/N/g, '3').replace(/A/g, 'X')}
                  </Badge>
                </div>
              )}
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
                  {!institutionId ? "Initializing..." : "Saving..."}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {!institutionId ? "Initialize Setup" : "Continue"}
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