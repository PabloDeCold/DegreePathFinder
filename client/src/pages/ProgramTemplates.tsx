import { useState, useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
import { LoadingSkeleton, ErrorState, EmptyState } from "@/components/ui/query-states";
import { useStandardizedQuery, useStandardizedMutation, QueryKeys, QueryConfigs } from "@/hooks/use-standardized-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Search, 
  Filter, 
  Star, 
  Users, 
  GraduationCap, 
  Clock, 
  Award, 
  BookOpen,
  Eye,
  Download,
  Plus
} from "lucide-react";
import type { 
  TemplateSearchFilters, 
  TemplateSearchResult, 
  TemplatePreview 
} from "@shared/schema";
import { TemplatePreviewModal } from "@/components/templates/TemplatePreviewModal";
import { queryClient, apiRequest, getAuthContext } from "@/lib/queryClient";

export default function ProgramTemplates() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<TemplateSearchFilters>({
    limit: 20,
    offset: 0,
    sortBy: "name",
    sortOrder: "asc"
  });
  const [selectedDegreeLevel, setSelectedDegreeLevel] = useState<string>("all");
  const [previewTemplateId, setPreviewTemplateId] = useState<string | null>(null);
  const { toast } = useToast();
  const authContext = useMemo(() => getAuthContext(), []);

  // Build query parameters
  const queryParams = {
    ...filters,
    ...(searchQuery && { search: searchQuery }),
    ...(filters.degreeLevel && { degreeLevel: filters.degreeLevel })
  };

  // Fetch templates based on current filters using standardized query
  const templatesQuery = useStandardizedQuery<TemplateSearchResult>({
    queryKey: ["/api/templates", queryParams],
    enabled: !!authContext,
    ...QueryConfigs.templates,
    showToastOnError: false, // Handle in UI
    errorTitle: "Failed to load templates",
    emptyDataCheck: (data) => !data || !data.templates || data.templates.length === 0
  });
  const searchResult = templatesQuery.data;
  const isLoading = templatesQuery.isLoading;
  const isError = templatesQuery.error;
  const refetch = templatesQuery.refetch;

  // Fetch popular templates using standardized query
  const popularQuery = useStandardizedQuery<TemplatePreview[]>({
    queryKey: ["/api/templates/popular", { limit: 6 }],
    enabled: !!authContext,
    ...QueryConfigs.templates,
    showToastOnError: false, // Handle in UI
    errorTitle: "Failed to load popular templates",
    emptyDataCheck: (data) => !data || data.length === 0
  });
  const popularTemplates = popularQuery.data;
  const isLoadingPopular = popularQuery.isLoading;

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setFilters(prev => ({
      ...prev,
      major: query,
      offset: 0
    }));
  };

  const handleFilterChange = (key: keyof TemplateSearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      offset: 0
    }));
  };

  const handleDegreeLevelFilter = (degreeLevel: string) => {
    setSelectedDegreeLevel(degreeLevel);
    handleFilterChange("degreeLevel", degreeLevel === "all" ? undefined : degreeLevel);
  };

  // Template application mutation using standardized mutation
  const applyTemplateMutation = useStandardizedMutation<any, string>({
    mutationFn: async (templateId: string) => {
      const authContext = getAuthContext();
      if (!authContext) {
        throw new Error("Authentication required");
      }
      
      const response = await apiRequest('POST', `/api/templates/${templateId}/apply`, {
        templateId,
        institutionId: authContext.tenantId
      });
      return await response.json();
    },
    showSuccessToast: true,
    successTitle: "Template Applied Successfully",
    onSuccessMessage: (result) => `Degree program created successfully. Program ID: ${result.createdProgramId || 'N/A'}`,
    showErrorToast: true,
    errorTitle: "Application Failed",
    onErrorMessage: (error) => {
      if (error.message?.includes('Authentication required')) {
        return "Please log in to apply templates";
      } else if (error.message?.includes('401')) {
        return "Authentication expired. Please log in again.";
      } else if (error.message?.includes('403')) {
        return "You don't have permission to apply templates";
      } else if (error.message) {
        return error.message;
      }
      return "Failed to apply template";
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
    }
  });

  const handleApplyTemplate = (templateId: string) => {
    applyTemplateMutation.mutate(templateId);
  };

  const handleCustomizeTemplate = (templateId: string) => {
    setPreviewTemplateId(templateId);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "standard": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "accelerated": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "intensive": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const getDegreeLevelIcon = (degreeLevel: string) => {
    switch (degreeLevel) {
      case "AA":
      case "AS":
        return <Award className="w-4 h-4" />;
      case "BA":
      case "BS":
        return <GraduationCap className="w-4 h-4" />;
      case "MA":
      case "MS":
        return <BookOpen className="w-4 h-4" />;
      case "PhD":
        return <Star className="w-4 h-4" />;
      default:
        return <GraduationCap className="w-4 h-4" />;
    }
  };

  // Authentication required state
  if (!authContext) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="page-program-templates">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-semibold">Authentication Required</h2>
          <p className="text-muted-foreground">
            Please log in to browse and apply program templates.
          </p>
          <Button variant="default" data-testid="button-login-required">
            Log In Required
          </Button>
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="page-program-templates">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-semibold">Unable to Load Templates</h2>
          <p className="text-muted-foreground">
            There was an error loading program templates. Please try again.
          </p>
          <Button 
            variant="default" 
            onClick={() => refetch()}
            data-testid="button-retry-templates"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6" data-testid="page-program-templates">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Program Templates</h1>
        <p className="text-muted-foreground">
          Browse and apply pre-configured degree program templates to streamline your institution's setup.
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Search & Filter Templates
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by major, field of study, or keywords..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                  data-testid="input-template-search"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select 
                value={selectedDegreeLevel} 
                onValueChange={handleDegreeLevelFilter}
                data-testid="select-degree-level"
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Degree Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="AA">Associate (AA)</SelectItem>
                  <SelectItem value="AS">Associate (AS)</SelectItem>
                  <SelectItem value="BA">Bachelor (BA)</SelectItem>
                  <SelectItem value="BS">Bachelor (BS)</SelectItem>
                  <SelectItem value="MA">Master (MA)</SelectItem>
                  <SelectItem value="MS">Master (MS)</SelectItem>
                  <SelectItem value="PhD">Doctoral (PhD)</SelectItem>
                </SelectContent>
              </Select>

              <Select 
                value={filters.sortBy} 
                onValueChange={(value) => handleFilterChange("sortBy", value)}
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="usageCount">Popularity</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="totalCredits">Credits</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Quick Filter Tags */}
          <div className="flex flex-wrap gap-2">
            {searchResult?.filters?.availableCategories?.slice(0, 6).map((category: string) => (
              <Badge
                key={category}
                variant="outline"
                className="cursor-pointer hover-elevate"
                onClick={() => handleFilterChange("category", category)}
                data-testid={`filter-category-${category.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {category}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="browse" className="space-y-6">
        <TabsList>
          <TabsTrigger value="browse" data-testid="tab-browse">Browse All</TabsTrigger>
          <TabsTrigger value="popular" data-testid="tab-popular">Popular</TabsTrigger>
          <TabsTrigger value="recent" data-testid="tab-recent">Recently Added</TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="space-y-6">
          {/* Search Results */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-3 bg-muted rounded"></div>
                      <div className="h-3 bg-muted rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <>
              {/* Results Header */}
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {searchResult ? `${searchResult.totalCount} templates found` : "Loading templates..."}
                </p>
              </div>

              {/* Template Grid */}
              {searchResult && searchResult.templates && searchResult.templates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {searchResult.templates.map((template: any) => (
                    <TemplateCard 
                      key={template.template.id} 
                      template={template} 
                      onPreview={setPreviewTemplateId}
                      onApply={handleApplyTemplate}
                    />
                  ))}
                </div>
              ) : searchResult ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    No templates found matching your search criteria. Try adjusting your filters.
                  </p>
                </div>
              ) : null}

              {/* Load More */}
              {searchResult && searchResult.templates.length < searchResult.totalCount && (
                <div className="text-center">
                  <Button 
                    variant="outline"
                    onClick={() => handleFilterChange("limit", filters.limit + 20)}
                    data-testid="button-load-more"
                  >
                    Load More Templates
                  </Button>
                </div>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="popular" className="space-y-6">
          {isLoadingPopular ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-3 bg-muted rounded"></div>
                      <div className="h-3 bg-muted rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : popularTemplates && popularTemplates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularTemplates.map((template: any) => (
                <TemplateCard 
                  key={template.template.id} 
                  template={template} 
                  showPopularBadge 
                  onPreview={setPreviewTemplateId}
                  onApply={handleApplyTemplate}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No popular templates available at the moment.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="recent" className="space-y-6">
          <p className="text-muted-foreground text-center py-8">
            Recently added templates will appear here as new content is published.
          </p>
        </TabsContent>
      </Tabs>

      {/* Template Preview Modal */}
      <TemplatePreviewModal
        templateId={previewTemplateId}
        isOpen={!!previewTemplateId}
        onClose={() => setPreviewTemplateId(null)}
        onApply={handleApplyTemplate}
        onCustomize={handleCustomizeTemplate}
      />
    </div>
  );
}

// Template Card Component  
function TemplateCard({ 
  template, 
  showPopularBadge = false,
  onPreview,
  onApply
}: { 
  template: TemplatePreview; 
  showPopularBadge?: boolean;
  onPreview?: (templateId: string) => void;
  onApply?: (templateId: string) => void;
}) {
  const handlePreview = () => {
    if (onPreview) {
      onPreview(template.template.id);
    }
  };

  const handleApply = () => {
    if (onApply) {
      onApply(template.template.id);
    }
  };

  return (
    <Card className="group hover-elevate cursor-pointer transition-all duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {getDegreeLevelIcon(template.template.degreeLevel)}
            <Badge variant="secondary">{template.template.degreeLevel}</Badge>
          </div>
          {showPopularBadge && (
            <Badge variant="default" className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
              Popular
            </Badge>
          )}
        </div>
        
        <CardTitle className="text-lg group-hover:text-primary transition-colors">
          {template.template.name}
        </CardTitle>
        <CardDescription className="line-clamp-2">
          {template.template.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Template Stats */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span>{template.template.totalCreditsRequired} credits</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span>{template.template.usageCount} uses</span>
          </div>
        </div>

        {/* Template Difficulty */}
        <Badge 
          className={getTemplateCardDifficultyColor(template.template.difficulty)}
          variant="secondary"
        >
          {template.template.difficulty}
        </Badge>

        {/* Requirements Summary */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">Requirements Overview</h4>
          <div className="text-xs text-muted-foreground space-y-1">
            <div>• {template.requirementSummary.totalRequirements} requirement categories</div>
            <div>• {template.requirementSummary.coreCredits} core credits</div>
            <div>• {template.requirementSummary.electiveCredits} elective credits</div>
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="outline" 
            onClick={handlePreview}
            className="flex-1"
            data-testid={`button-preview-${template.template.id}`}
          >
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </Button>
          <Button 
            size="sm" 
            onClick={handleApply}
            className="flex-1"
            data-testid={`button-apply-${template.template.id}`}
          >
            <Plus className="w-4 h-4 mr-2" />
            Apply
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function getDegreeLevelIcon(degreeLevel: string) {
  switch (degreeLevel) {
    case "AA":
    case "AS":
      return <Award className="w-4 h-4" />;
    case "BA":
    case "BS":
      return <GraduationCap className="w-4 h-4" />;
    case "MA":
    case "MS":
      return <BookOpen className="w-4 h-4" />;
    case "PhD":
      return <Star className="w-4 h-4" />;
    default:
      return <GraduationCap className="w-4 h-4" />;
  }
}

function getTemplateCardDifficultyColor(difficulty: string) {
  switch (difficulty) {
    case "standard": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "accelerated": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    case "intensive": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  }
}