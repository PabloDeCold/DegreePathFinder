import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Filter, ChevronDown, X, Loader2 } from "lucide-react";
import type { Course, StudentEnrollment, CourseSearchResult, CourseAutocompleteResult } from "@shared/schema";

// API Response wrapper types
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

interface AutocompleteApiResponse {
  success: boolean;
  suggestions?: Course[];
  error?: string;
}

interface CourseSearchFilters {
  query?: string;
  departments?: string[];
  levels?: string[];
  tags?: string[];
  difficultyLevels?: string[];
  deliveryModes?: string[];
  availableSeatsOnly?: boolean;
  hasLabComponent?: boolean;
  isWritingIntensive?: boolean;
  catalogYear?: string;
  minCredits?: number;
  maxCredits?: number;
  minRating?: number;
}

interface CourseTableProps {
  courses?: Course[]; // Made optional since we'll fetch from API
  enrollments?: StudentEnrollment[];
  onAddCourse?: (course: Course) => void;
  showActions?: boolean;
  enableAdvancedSearch?: boolean; // New prop to enable/disable advanced features
}

export default function CourseTable({ 
  courses: propCourses, 
  enrollments = [], 
  onAddCourse, 
  showActions = true,
  enableAdvancedSearch = true
}: CourseTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [filters, setFilters] = useState<CourseSearchFilters>({});
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<HTMLDivElement>(null);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Build search filters
  const searchFilters = {
    ...filters,
    query: debouncedSearchTerm || undefined,
  };

  // Fetch courses using advanced search API when advanced search is enabled
  const { data: searchResults, isLoading: isSearchLoading } = useQuery<ApiResponse<CourseSearchResult>>({
    queryKey: ['/api/courses/search', searchFilters],
    enabled: enableAdvancedSearch && Object.keys(searchFilters).some(key => {
      const value = searchFilters[key as keyof CourseSearchFilters];
      return value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0);
    }),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch autocomplete suggestions
  const { data: autocompleteResults } = useQuery<AutocompleteApiResponse>({
    queryKey: ['/api/courses/autocomplete', { q: searchTerm, limit: 8 }],
    enabled: enableAdvancedSearch && searchTerm.length > 0 && showAutocomplete,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fallback to basic courses fetch when not using advanced search
  const { data: basicCourses, isLoading: isBasicLoading } = useQuery<Course[]>({
    queryKey: ['/api/courses'],
    enabled: !enableAdvancedSearch || !Object.keys(searchFilters).some(key => {
      const value = searchFilters[key as keyof CourseSearchFilters];
      return value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0);
    }),
  });

  // Determine which courses to display
  const courses = enableAdvancedSearch && searchResults?.success && searchResults.data
    ? searchResults.data.courses 
    : propCourses || basicCourses || [];

  const isLoading = enableAdvancedSearch ? isSearchLoading : isBasicLoading;

  // Get departments from API results or fallback
  const departments = Array.from(new Set(courses.map((course: Course) => course.department))).sort();

  // Filter courses for basic search when not using advanced API
  const filteredCourses = !enableAdvancedSearch || (!debouncedSearchTerm && Object.keys(filters).length === 0) 
    ? courses.filter((course: Course) => {
        if (!searchTerm) return true;
        return course.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
               course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
               course.department.toLowerCase().includes(searchTerm.toLowerCase());
      })
    : courses;

  // Handle autocomplete selection
  const handleAutocompleteSelect = useCallback((suggestion: Course) => {
    setSearchTerm(suggestion.courseCode + ' - ' + suggestion.title);
    setShowAutocomplete(false);
    setSelectedSuggestionIndex(-1);
  }, []);

  // Handle keyboard navigation in autocomplete
  const handleSearchKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!showAutocomplete || !autocompleteResults?.suggestions) return;

    const suggestions = autocompleteResults.suggestions;
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedSuggestionIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedSuggestionIndex(prev => prev > 0 ? prev - 1 : prev);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedSuggestionIndex >= 0) {
          handleAutocompleteSelect(suggestions[selectedSuggestionIndex]);
        }
        break;
      case 'Escape':
        setShowAutocomplete(false);
        setSelectedSuggestionIndex(-1);
        break;
    }
  }, [showAutocomplete, autocompleteResults, selectedSuggestionIndex, handleAutocompleteSelect]);

  // Close autocomplete when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (autocompleteRef.current && !autocompleteRef.current.contains(event.target as Node) &&
          searchInputRef.current && !searchInputRef.current.contains(event.target as Node)) {
        setShowAutocomplete(false);
        setSelectedSuggestionIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Get active filter count
  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.departments?.length) count++;
    if (filters.levels?.length) count++;
    if (filters.tags?.length) count++;
    if (filters.difficultyLevels?.length) count++;
    if (filters.deliveryModes?.length) count++;
    if (filters.availableSeatsOnly) count++;
    if (filters.hasLabComponent) count++;
    if (filters.isWritingIntensive) count++;
    if (filters.minCredits !== undefined || filters.maxCredits !== undefined) count++;
    if (filters.minRating !== undefined) count++;
    return count;
  };

  // Clear all filters
  const clearAllFilters = () => {
    setFilters({});
    setFilterPopoverOpen(false);
  };

  // Get enrollment status for a course
  const getEnrollmentStatus = (courseId: string) => {
    const enrollment = enrollments.find(e => e.courseId === courseId);
    return enrollment?.status || null;
  };

  const getStatusBadge = (status: string | null, grade?: string) => {
    if (!status) return null;
    
    switch (status) {
      case "completed":
        return <Badge variant="default" data-testid={`badge-completed`}>Completed {grade ? `(${grade})` : ''}</Badge>;
      case "enrolled":
      case "in_progress":
        return <Badge variant="secondary" data-testid={`badge-enrolled`}>In Progress</Badge>;
      case "dropped":
        return <Badge variant="destructive" data-testid={`badge-dropped`}>Dropped</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card data-testid="card-course-table" className="card-hover glass-effect slide-up">
      <CardHeader>
        <CardTitle className="text-xl font-bold gradient-text">Course Catalog</CardTitle>
        
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 slide-up">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-primary" />
            <Input
              ref={searchInputRef}
              placeholder="Search courses by code, title, or department..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                if (enableAdvancedSearch) {
                  setShowAutocomplete(e.target.value.length > 0);
                  setSelectedSuggestionIndex(-1);
                }
              }}
              onFocus={() => {
                if (enableAdvancedSearch && searchTerm.length > 0) {
                  setShowAutocomplete(true);
                }
              }}
              onKeyDown={handleSearchKeyDown}
              className="pl-9 hover-elevate font-medium"
              data-testid="input-course-search"
            />
            
            {/* Autocomplete Dropdown */}
            {enableAdvancedSearch && showAutocomplete && autocompleteResults?.suggestions && (
              <div 
                ref={autocompleteRef}
                className="absolute top-full left-0 right-0 z-50 mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-auto"
                data-testid="autocomplete-dropdown"
              >
                {autocompleteResults.suggestions.map((suggestion: Course, index: number) => (
                  <div
                    key={suggestion.id}
                    className={`px-3 py-2 cursor-pointer hover:bg-muted ${
                      index === selectedSuggestionIndex ? 'bg-muted' : ''
                    }`}
                    onClick={() => handleAutocompleteSelect(suggestion)}
                    data-testid={`autocomplete-suggestion-${index}`}
                  >
                    <div className="font-medium text-sm">
                      {suggestion.courseCode} - {suggestion.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {suggestion.department} • {suggestion.creditHours} credits
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex gap-2">
            {/* Basic Department Filter - always visible */}
            <Select 
              value={filters.departments?.[0] || "all"} 
              onValueChange={(value) => {
                if (value === "all") {
                  setFilters(prev => ({ ...prev, departments: undefined }));
                } else {
                  setFilters(prev => ({ ...prev, departments: [value] }));
                }
              }}
            >
              <SelectTrigger className="w-40 hover-elevate font-medium" data-testid="select-department-filter">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Basic Level Filter - always visible */}
            <Select 
              value={filters.levels?.[0] || "all"} 
              onValueChange={(value) => {
                if (value === "all") {
                  setFilters(prev => ({ ...prev, levels: undefined }));
                } else {
                  setFilters(prev => ({ ...prev, levels: [value] }));
                }
              }}
            >
              <SelectTrigger className="w-36 hover-elevate font-medium" data-testid="select-level-filter">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="undergraduate">Undergraduate</SelectItem>
                <SelectItem value="graduate">Graduate</SelectItem>
              </SelectContent>
            </Select>

            {/* Advanced Filters Popover - only show when advanced search is enabled */}
            {enableAdvancedSearch && (
              <Popover open={filterPopoverOpen} onOpenChange={setFilterPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="default"
                    className="hover-elevate font-medium relative"
                    data-testid="button-advanced-filters"
                  >
                    <Filter className="h-4 w-4 mr-1" />
                    Filters
                    <ChevronDown className="h-3 w-3 ml-1" />
                    {getActiveFilterCount() > 0 && (
                      <Badge 
                        variant="secondary" 
                        className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs flex items-center justify-center"
                        data-testid="filter-count-badge"
                      >
                        {getActiveFilterCount()}
                      </Badge>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="end">
                  <div className="p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-sm">Advanced Filters</h4>
                      {getActiveFilterCount() > 0 && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={clearAllFilters}
                          className="h-6 px-2 text-xs"
                          data-testid="button-clear-filters"
                        >
                          <X className="h-3 w-3 mr-1" />
                          Clear
                        </Button>
                      )}
                    </div>
                    
                    <ScrollArea className="h-96">
                      <div className="space-y-4 pr-3">
                        {/* Course Attributes */}
                        <div className="space-y-2">
                          <Label className="text-xs font-medium text-muted-foreground">COURSE ATTRIBUTES</Label>
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <Checkbox 
                                id="available-seats"
                                checked={filters.availableSeatsOnly || false}
                                onCheckedChange={(checked) => 
                                  setFilters(prev => ({ ...prev, availableSeatsOnly: checked as boolean }))
                                }
                                data-testid="checkbox-available-seats"
                              />
                              <Label htmlFor="available-seats" className="text-sm">Available seats only</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox 
                                id="lab-component"
                                checked={filters.hasLabComponent || false}
                                onCheckedChange={(checked) => 
                                  setFilters(prev => ({ ...prev, hasLabComponent: checked as boolean }))
                                }
                                data-testid="checkbox-lab-component"
                              />
                              <Label htmlFor="lab-component" className="text-sm">Has lab component</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox 
                                id="writing-intensive"
                                checked={filters.isWritingIntensive || false}
                                onCheckedChange={(checked) => 
                                  setFilters(prev => ({ ...prev, isWritingIntensive: checked as boolean }))
                                }
                                data-testid="checkbox-writing-intensive"
                              />
                              <Label htmlFor="writing-intensive" className="text-sm">Writing intensive</Label>
                            </div>
                          </div>
                        </div>

                        <Separator />

                        {/* Credit Range */}
                        <div className="space-y-2">
                          <Label className="text-xs font-medium text-muted-foreground">CREDIT HOURS</Label>
                          <div className="space-y-3">
                            <div className="space-y-2">
                              <div className="flex justify-between text-xs text-muted-foreground">
                                <span>{filters.minCredits || 0} credits</span>
                                <span>{filters.maxCredits || 6} credits</span>
                              </div>
                              <Slider
                                value={[filters.minCredits || 0, filters.maxCredits || 6]}
                                onValueChange={([min, max]) => 
                                  setFilters(prev => ({ ...prev, minCredits: min, maxCredits: max }))
                                }
                                max={6}
                                min={0}
                                step={1}
                                className="w-full"
                                data-testid="slider-credit-range"
                              />
                            </div>
                          </div>
                        </div>

                        <Separator />

                        {/* Difficulty Level */}
                        <div className="space-y-2">
                          <Label className="text-xs font-medium text-muted-foreground">DIFFICULTY LEVEL</Label>
                          <Select 
                            value={filters.difficultyLevels?.[0] || "all"} 
                            onValueChange={(value) => {
                              if (value === "all") {
                                setFilters(prev => ({ ...prev, difficultyLevels: undefined }));
                              } else {
                                setFilters(prev => ({ ...prev, difficultyLevels: [value] }));
                              }
                            }}
                          >
                            <SelectTrigger className="w-full" data-testid="select-difficulty-filter">
                              <SelectValue placeholder="Any difficulty" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">Any difficulty</SelectItem>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <Separator />

                        {/* Delivery Mode */}
                        <div className="space-y-2">
                          <Label className="text-xs font-medium text-muted-foreground">DELIVERY MODE</Label>
                          <Select 
                            value={filters.deliveryModes?.[0] || "all"} 
                            onValueChange={(value) => {
                              if (value === "all") {
                                setFilters(prev => ({ ...prev, deliveryModes: undefined }));
                              } else {
                                setFilters(prev => ({ ...prev, deliveryModes: [value] }));
                              }
                            }}
                          >
                            <SelectTrigger className="w-full" data-testid="select-delivery-mode-filter">
                              <SelectValue placeholder="Any delivery mode" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">Any delivery mode</SelectItem>
                              <SelectItem value="in_person">In Person</SelectItem>
                              <SelectItem value="online">Online</SelectItem>
                              <SelectItem value="hybrid">Hybrid</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </ScrollArea>
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-8" data-testid="loading-courses">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span className="text-muted-foreground">Loading courses...</span>
          </div>
        )}
        
        {/* Results Summary */}
        {!isLoading && enableAdvancedSearch && searchResults?.success && searchResults.data && (
          <div className="flex items-center justify-between mb-4 text-sm text-muted-foreground">
            <span data-testid="results-summary">
              {searchResults.data.totalCount} course{searchResults.data.totalCount !== 1 ? 's' : ''} found
              {debouncedSearchTerm && ` for "${debouncedSearchTerm}"`}
            </span>
            {searchResults.data.facets && (
              <span className="text-xs">
                Results displayed
              </span>
            )}
          </div>
        )}
        
        {!isLoading && (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course Code</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Credits</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Status</TableHead>
                  {enableAdvancedSearch && <TableHead>Details</TableHead>}
                  {showActions && <TableHead>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCourses.map((course: Course) => {
                  const status = getEnrollmentStatus(course.id);
                  const enrollment = enrollments.find(e => e.courseId === course.id);
                  
                  return (
                    <TableRow key={course.id} className="hover-elevate" data-testid={`row-course-${course.courseCode}`}>
                      <TableCell className="font-mono font-medium" data-testid={`text-course-code-${course.courseCode}`}>
                        {course.courseCode}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium" data-testid={`text-course-title-${course.courseCode}`}>
                            {course.title}
                          </div>
                          {course.prerequisites && course.prerequisites.length > 0 && (
                            <div className="text-sm text-muted-foreground">
                              Prerequisites: {course.prerequisites.join(", ")}
                            </div>
                          )}
                          {/* Enhanced course info for advanced search */}
                          {enableAdvancedSearch && (
                            <div className="flex gap-1 mt-1">
                              {course.hasLabComponent && (
                                <Badge variant="outline" className="text-xs">Lab</Badge>
                              )}
                              {course.isWritingIntensive && (
                                <Badge variant="outline" className="text-xs">Writing</Badge>
                              )}
                              {course.deliveryMode && course.deliveryMode !== 'in_person' && (
                                <Badge variant="outline" className="text-xs capitalize">{course.deliveryMode}</Badge>
                              )}
                              {course.difficultyLevel && course.difficultyLevel !== 'intermediate' && (
                                <Badge variant="outline" className="text-xs capitalize">{course.difficultyLevel}</Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell data-testid={`text-department-${course.courseCode}`}>
                        {course.department}
                      </TableCell>
                      <TableCell data-testid={`text-credits-${course.courseCode}`}>
                        {course.creditHours}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" data-testid={`badge-level-${course.courseCode}`}>
                          {course.level}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(status, enrollment?.grade || undefined)}
                      </TableCell>
                      {enableAdvancedSearch && (
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {course.availableSeats !== undefined && (
                              <div className="text-xs">
                                {course.availableSeats} seats
                              </div>
                            )}
                            {course.tags && course.tags.length > 0 && (
                              <div className="text-xs truncate" title={course.tags.join(', ')}>
                                {course.tags.slice(0, 2).join(', ')}
                                {course.tags.length > 2 && '...'}
                              </div>
                            )}
                          </div>
                        </TableCell>
                      )}
                      {showActions && (
                        <TableCell>
                          {!status && onAddCourse && (
                            <Button 
                              size="sm" 
                              onClick={() => onAddCourse(course)}
                              data-testid={`button-add-course-${course.courseCode}`}
                            >
                              Add Course
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            
            {filteredCourses.length === 0 && (
              <div className="text-center py-8 text-muted-foreground" data-testid="text-no-courses">
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Loading courses...</span>
                  </div>
                ) : (
                  <div>
                    <p>No courses found matching your criteria.</p>
                    {getActiveFilterCount() > 0 && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={clearAllFilters}
                        className="mt-2"
                        data-testid="button-clear-filters-empty"
                      >
                        Clear filters
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}