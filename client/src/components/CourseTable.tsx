import React, { useState, useEffect, useRef, useCallback } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { RiskAssessmentIndicator } from "./RiskAssessmentIndicator";
import PrerequisiteGraphVisualization from "./PrerequisiteGraphVisualization";
import CoursePathwayMapping from "./CoursePathwayMapping";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { 
  Search, 
  Filter, 
  ChevronDown, 
  X, 
  Loader2, 
  ChevronRight, 
  ChevronUp, 
  Star, 
  Clock, 
  MapPin, 
  BookOpen, 
  Users, 
  TrendingUp, 
  BarChart3,
  Eye,
  Mail,
  Phone,
  Calendar,
  Award,
  GraduationCap
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from "recharts";
import type { Course, StudentEnrollment, CourseSearchResult, CourseAutocompleteResult, Instructor, CourseStatistics, CourseReview } from "@shared/schema";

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
  studentId?: string; // For AI risk assessment
  student?: any; // Student data for AI context
  progress?: any; // Student progress for AI context
  requirements?: any; // Student requirements for AI context
  completedCourses?: string[]; // Completed course codes
}

export default function CourseTable({ 
  courses: propCourses, 
  enrollments = [], 
  onAddCourse, 
  showActions = true,
  enableAdvancedSearch = true,
  studentId,
  student,
  progress,
  requirements,
  completedCourses = []
}: CourseTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [filters, setFilters] = useState<CourseSearchFilters>({});
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseDetailsOpen, setCourseDetailsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('overview');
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

  // Helper functions for enhanced features
  const toggleRowExpansion = (courseId: string) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(courseId)) {
        newSet.delete(courseId);
      } else {
        newSet.add(courseId);
      }
      return newSet;
    });
  };

  const openCourseDetails = (course: Course) => {
    setSelectedCourse(course);
    setCourseDetailsOpen(true);
  };

  // Mock data for instructors and statistics (replace with API calls)
  const getMockInstructorData = (courseId: string): Instructor => ({
    id: `inst-${courseId}`,
    tenantId: 'dev-tenant',
    firstName: 'Dr. Sarah',
    lastName: 'Johnson',
    email: 'sarah.johnson@university.edu',
    title: 'Professor',
    department: 'Computer Science',
    officeLocation: 'Science Building 204',
    officeHours: [{day: 'Monday', time: '2:00-4:00 PM'}, {day: 'Wednesday', time: '10:00-12:00 PM'}],
    phoneNumber: '(555) 123-4567',
    biography: 'Dr. Johnson has over 15 years of experience in computer science education and research.',
    degrees: [{degree: 'Ph.D. Computer Science', institution: 'MIT', year: 2008}],
    specializations: ['Machine Learning', 'Data Science', 'Algorithms'],
    researchInterests: ['AI Education', 'Learning Analytics'],
    coursesTeaching: ['CS101', 'CS201', 'CS301'],
    maximumCourseLoad: 4,
    preferredSchedule: {},
    isActive: true,
    availableForAdvising: true,
    profileImageUrl: null,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  const getMockStatisticsData = (courseId: string): CourseStatistics => ({
    id: `stat-${courseId}`,
    tenantId: 'dev-tenant',
    courseId,
    academicTerm: 'Fall 2024',
    year: 2024,
    totalSections: 3,
    totalEnrollment: 87,
    averageEnrollmentPerSection: '29',
    capacityUtilization: '0.85',
    gradeDistribution: {A: 25, B: 35, C: 20, D: 5, F: 2},
    averageGpa: '3.2',
    passRate: '0.92',
    withdrawalRate: '0.08',
    averageInstructorRating: '4.3',
    instructorRatingCount: 78,
    averageTimeToCompletion: '16',
    averageStudyHoursPerWeek: '8.5',
    difficultyRating: '3.7',
    lastCalculated: new Date(),
    sampleSize: 87,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  const getMockReviewsData = (courseId: string): CourseReview[] => [
    {
      id: `review-1-${courseId}`,
      tenantId: 'dev-tenant',
      courseId,
      studentId: 'student-1',
      instructorId: `inst-${courseId}`,
      sectionId: null,
      overallRating: 5,
      difficultyRating: 4,
      workloadRating: 3,
      recommendationRating: 5,
      reviewText: 'Great course! Very well organized and the professor explains concepts clearly.',
      instructorFeedback: 'Professor Johnson is amazing - very helpful and engaging.',
      courseworkFeedback: 'Assignments were challenging but fair. Good mix of theory and practice.',
      semesterTaken: 'Spring 2024',
      yearTaken: 2024,
      gradeReceived: 'A',
      attendancePattern: 'regular',
      isVerifiedEnrollment: true,
      helpfulVotes: 12,
      reportCount: 0,
      isAnonymous: false,
      isApproved: true,
      moderatedBy: null,
      moderationNotes: null,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: `review-2-${courseId}`,
      tenantId: 'dev-tenant',
      courseId,
      studentId: 'student-2',
      instructorId: `inst-${courseId}`,
      sectionId: null,
      overallRating: 4,
      difficultyRating: 5,
      workloadRating: 4,
      recommendationRating: 4,
      reviewText: 'Challenging but rewarding. Be prepared to put in significant effort.',
      instructorFeedback: 'Knowledgeable instructor, sometimes moves quickly through material.',
      courseworkFeedback: 'Heavy workload but you learn a lot. Projects are real-world relevant.',
      semesterTaken: 'Fall 2023',
      yearTaken: 2023,
      gradeReceived: 'B+',
      attendancePattern: 'regular',
      isVerifiedEnrollment: true,
      helpfulVotes: 8,
      reportCount: 0,
      isAnonymous: true,
      isApproved: true,
      moderatedBy: null,
      moderationNotes: null,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  return (
    <>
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
                  <TableHead className="w-8"></TableHead>
                  <TableHead>Course Code</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Credits</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Status</TableHead>
                  {enableAdvancedSearch && <TableHead>Details</TableHead>}
                  {enableAdvancedSearch && studentId && <TableHead>AI Risk</TableHead>}
                  {showActions && <TableHead>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCourses.map((course: Course) => {
                  const status = getEnrollmentStatus(course.id);
                  const enrollment = enrollments.find(e => e.courseId === course.id);
                  const isExpanded = expandedRows.has(course.id);
                  const instructor = getMockInstructorData(course.id);
                  const statistics = getMockStatisticsData(course.id);
                  const reviews = getMockReviewsData(course.id);
                  
                  return (
                    <React.Fragment key={course.id}>
                      <TableRow className="hover-elevate" data-testid={`row-course-${course.courseCode}`}>
                        <TableCell className="w-8">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => toggleRowExpansion(course.id)}
                            data-testid={`button-expand-${course.courseCode}`}
                          >
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                        </TableCell>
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
                      {enableAdvancedSearch && studentId && (
                        <TableCell>
                          <RiskAssessmentIndicator
                            course={course}
                            studentId={studentId}
                            student={student}
                            progress={progress}
                          />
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
                      
                      {/* Expanded Content Row */}
                      {isExpanded && (
                        <TableRow>
                          <TableCell colSpan={showActions && enableAdvancedSearch && studentId ? 10 : (showActions && enableAdvancedSearch ? 9 : (showActions || enableAdvancedSearch ? 8 : 7))} className="p-0">
                            <div className="bg-muted/30 border-t">
                              <div className="p-6 space-y-6">
                                {/* Course Details Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  {/* Left Column - Course Information */}
                                  <div className="space-y-4">
                                    <div>
                                      <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                                        <BookOpen className="h-4 w-4 text-primary" />
                                        Course Information
                                      </h4>
                                      <div className="space-y-2 text-sm">
                                        {course.description && (
                                          <div>
                                            <span className="font-medium text-muted-foreground">Description:</span>
                                            <p className="mt-1">{course.description}</p>
                                          </div>
                                        )}
                                        
                                        {course.learningOutcomes && course.learningOutcomes.length > 0 && (
                                          <div>
                                            <span className="font-medium text-muted-foreground">Learning Outcomes:</span>
                                            <ul className="mt-1 list-disc list-inside space-y-1">
                                              {course.learningOutcomes.slice(0, 3).map((outcome, idx) => (
                                                <li key={idx} className="text-muted-foreground">{outcome}</li>
                                              ))}
                                            </ul>
                                          </div>
                                        )}
                                        
                                        {(course.prerequisites && course.prerequisites.length > 0) || 
                                         (course.corequisites && course.corequisites.length > 0) && (
                                          <div>
                                            <span className="font-medium text-muted-foreground">Requirements:</span>
                                            <div className="mt-1 space-y-1">
                                              {course.prerequisites && course.prerequisites.length > 0 && (
                                                <div className="flex flex-wrap gap-1">
                                                  <span className="text-xs text-muted-foreground">Prerequisites:</span>
                                                  {course.prerequisites.map((prereq, idx) => (
                                                    <Badge key={idx} variant="outline" className="text-xs">{prereq}</Badge>
                                                  ))}
                                                </div>
                                              )}
                                              {course.corequisites && course.corequisites.length > 0 && (
                                                <div className="flex flex-wrap gap-1">
                                                  <span className="text-xs text-muted-foreground">Corequisites:</span>
                                                  {course.corequisites.map((coreq, idx) => (
                                                    <Badge key={idx} variant="outline" className="text-xs">{coreq}</Badge>
                                                  ))}
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    
                                    {/* Course Attributes */}
                                    <div>
                                      <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                                        <Award className="h-4 w-4 text-secondary" />
                                        Course Attributes
                                      </h4>
                                      <div className="flex flex-wrap gap-2">
                                        <Badge variant="outline" className="text-xs">
                                          {course.creditHours} Credit Hours
                                        </Badge>
                                        {course.hasLabComponent && (
                                          <Badge variant="outline" className="text-xs">Lab Component</Badge>
                                        )}
                                        {course.isWritingIntensive && (
                                          <Badge variant="outline" className="text-xs">Writing Intensive</Badge>
                                        )}
                                        {course.deliveryMode && course.deliveryMode !== 'in_person' && (
                                          <Badge variant="outline" className="text-xs capitalize">{course.deliveryMode}</Badge>
                                        )}
                                        {course.difficultyLevel && (
                                          <Badge variant="outline" className="text-xs capitalize">{course.difficultyLevel} Level</Badge>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  {/* Right Column - Instructor & Statistics */}
                                  <div className="space-y-4">
                                    {/* Instructor Information */}
                                    <div>
                                      <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                                        <GraduationCap className="h-4 w-4 text-primary" />
                                        Instructor
                                      </h4>
                                      <HoverCard>
                                        <HoverCardTrigger asChild>
                                          <div className="flex items-center gap-3 p-3 rounded-md border bg-card hover-elevate cursor-pointer">
                                            <Avatar className="h-10 w-10">
                                              <AvatarImage src={instructor.profileImageUrl || undefined} />
                                              <AvatarFallback className="bg-primary text-primary-foreground">
                                                {instructor.firstName[0]}{instructor.lastName[0]}
                                              </AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                              <div className="font-medium text-sm">
                                                {instructor.title} {instructor.firstName} {instructor.lastName}
                                              </div>
                                              <div className="text-xs text-muted-foreground">
                                                {instructor.department}
                                              </div>
                                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                                <span>{statistics.averageInstructorRating}/5</span>
                                                <span>({statistics.instructorRatingCount} reviews)</span>
                                              </div>
                                            </div>
                                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                              <Eye className="h-4 w-4" />
                                            </Button>
                                          </div>
                                        </HoverCardTrigger>
                                        <HoverCardContent className="w-80">
                                          <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                              <Avatar className="h-12 w-12">
                                                <AvatarImage src={instructor.profileImageUrl || undefined} />
                                                <AvatarFallback className="bg-primary text-primary-foreground">
                                                  {instructor.firstName[0]}{instructor.lastName[0]}
                                                </AvatarFallback>
                                              </Avatar>
                                              <div>
                                                <div className="font-semibold">
                                                  {instructor.title} {instructor.firstName} {instructor.lastName}
                                                </div>
                                                <div className="text-sm text-muted-foreground">{instructor.department}</div>
                                                <div className="flex items-center gap-1 text-sm">
                                                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                                  <span>{statistics.averageInstructorRating}/5</span>
                                                </div>
                                              </div>
                                            </div>
                                            
                                            {instructor.biography && (
                                              <p className="text-sm text-muted-foreground line-clamp-3">
                                                {instructor.biography}
                                              </p>
                                            )}
                                            
                                            <div className="space-y-2 text-sm">
                                              <div className="flex items-center gap-2">
                                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                                <span>{instructor.officeLocation}</span>
                                              </div>
                                              <div className="flex items-center gap-2">
                                                <Clock className="h-4 w-4 text-muted-foreground" />
                                                <span>Office Hours: {Array.isArray(instructor.officeHours) ? instructor.officeHours.slice(0, 2).map((oh: any) => `${oh.day} ${oh.time}`).join(', ') : 'TBD'}</span>
                                              </div>
                                              <div className="flex items-center gap-2">
                                                <Mail className="h-4 w-4 text-muted-foreground" />
                                                <span className="text-primary">{instructor.email}</span>
                                              </div>
                                            </div>
                                            
                                            {instructor.specializations && instructor.specializations.length > 0 && (
                                              <div>
                                                <div className="font-medium text-sm mb-1">Specializations:</div>
                                                <div className="flex flex-wrap gap-1">
                                                  {instructor.specializations.map((spec, idx) => (
                                                    <Badge key={idx} variant="secondary" className="text-xs">{spec}</Badge>
                                                  ))}
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        </HoverCardContent>
                                      </HoverCard>
                                    </div>
                                    
                                    {/* Quick Statistics */}
                                    <div>
                                      <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                                        <BarChart3 className="h-4 w-4 text-secondary" />
                                        Course Statistics
                                      </h4>
                                      <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div className="p-2 rounded bg-card border">
                                          <div className="text-xs text-muted-foreground">Avg GPA</div>
                                          <div className="font-semibold text-lg">{parseFloat(statistics.averageGpa || '0').toFixed(1)}</div>
                                        </div>
                                        <div className="p-2 rounded bg-card border">
                                          <div className="text-xs text-muted-foreground">Pass Rate</div>
                                          <div className="font-semibold text-lg">{(parseFloat(statistics.passRate || '0') * 100).toFixed(0)}%</div>
                                        </div>
                                        <div className="p-2 rounded bg-card border">
                                          <div className="text-xs text-muted-foreground">Difficulty</div>
                                          <div className="font-semibold text-lg">{parseFloat(statistics.difficultyRating || '0').toFixed(1)}/5</div>
                                        </div>
                                        <div className="p-2 rounded bg-card border">
                                          <div className="text-xs text-muted-foreground">Study Hrs/Wk</div>
                                          <div className="font-semibold text-lg">{parseFloat(statistics.averageStudyHoursPerWeek || '0').toFixed(1)}</div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Action Buttons */}
                                <div className="flex items-center justify-between pt-4 border-t">
                                  <div className="flex items-center gap-2">
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => openCourseDetails(course)}
                                      data-testid={`button-view-details-${course.courseCode}`}
                                    >
                                      <Eye className="h-4 w-4 mr-1" />
                                      View Full Details
                                    </Button>
                                    {course.syllabusUrl && (
                                      <Button variant="outline" size="sm" asChild>
                                        <a href={course.syllabusUrl} target="_blank" rel="noopener noreferrer">
                                          <BookOpen className="h-4 w-4 mr-1" />
                                          Syllabus
                                        </a>
                                      </Button>
                                    )}
                                  </div>
                                  
                                  <div className="text-xs text-muted-foreground">
                                    {course.availableSeats !== undefined && (
                                      <span>Available Seats: {course.availableSeats}/{course.maxEnrollment || 25}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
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
      
      {/* Course Details Dialog */}
      <Dialog open={courseDetailsOpen} onOpenChange={setCourseDetailsOpen}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        {selectedCourse && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <div className="font-mono text-primary">{selectedCourse.courseCode}</div>
                <div className="h-6 border-l border-border"></div>
                <div>{selectedCourse.title}</div>
              </DialogTitle>
              <DialogDescription>
                {selectedCourse.department} • {selectedCourse.creditHours} Credits • {selectedCourse.level}
              </DialogDescription>
            </DialogHeader>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="prerequisites" data-testid="tab-prerequisites">Prerequisites</TabsTrigger>
                <TabsTrigger value="pathways" data-testid="tab-pathways">Pathways</TabsTrigger>
                <TabsTrigger value="syllabus">Syllabus</TabsTrigger>
                <TabsTrigger value="statistics">Statistics</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              
              <div className="max-h-[60vh] overflow-y-auto mt-4">
                <TabsContent value="overview" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Course Information */}
                    <div className="md:col-span-2 space-y-4">
                      {selectedCourse.description && (
                        <div>
                          <h3 className="font-semibold mb-2">Course Description</h3>
                          <p className="text-muted-foreground">{selectedCourse.description}</p>
                        </div>
                      )}
                      
                      {selectedCourse.learningOutcomes && selectedCourse.learningOutcomes.length > 0 && (
                        <div>
                          <h3 className="font-semibold mb-2">Learning Outcomes</h3>
                          <ul className="space-y-1 text-muted-foreground">
                            {selectedCourse.learningOutcomes.map((outcome, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                                <span>{outcome}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {((selectedCourse.prerequisites && selectedCourse.prerequisites.length > 0) || 
                        (selectedCourse.corequisites && selectedCourse.corequisites.length > 0)) && (
                        <div>
                          <h3 className="font-semibold mb-2">Requirements</h3>
                          <div className="space-y-2">
                            {selectedCourse.prerequisites && selectedCourse.prerequisites.length > 0 && (
                              <div>
                                <div className="text-sm font-medium mb-1">Prerequisites:</div>
                                <div className="flex flex-wrap gap-1">
                                  {selectedCourse.prerequisites.map((prereq, idx) => (
                                    <Badge key={idx} variant="outline">{prereq}</Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            {selectedCourse.corequisites && selectedCourse.corequisites.length > 0 && (
                              <div>
                                <div className="text-sm font-medium mb-1">Corequisites:</div>
                                <div className="flex flex-wrap gap-1">
                                  {selectedCourse.corequisites.map((coreq, idx) => (
                                    <Badge key={idx} variant="outline">{coreq}</Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Instructor Card */}
                    <div className="space-y-4">
                      <Card>
                        <CardContent className="p-4">
                          <h3 className="font-semibold mb-3 flex items-center gap-2">
                            <GraduationCap className="h-5 w-5 text-primary" />
                            Instructor
                          </h3>
                          
                          {(() => {
                            const instructor = getMockInstructorData(selectedCourse.id);
                            const statistics = getMockStatisticsData(selectedCourse?.id || '');
                            return (
                              <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-12 w-12">
                                    <AvatarImage src={instructor.profileImageUrl || undefined} />
                                    <AvatarFallback className="bg-primary text-primary-foreground">
                                      {instructor.firstName[0]}{instructor.lastName[0]}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1">
                                    <div className="font-medium">
                                      {instructor.title} {instructor.firstName} {instructor.lastName}
                                    </div>
                                    <div className="text-sm text-muted-foreground">{instructor.department}</div>
                                    <div className="flex items-center gap-1 text-sm">
                                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                      <span>{statistics.averageInstructorRating}/5</span>
                                      <span className="text-muted-foreground">({statistics.instructorRatingCount})</span>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-muted-foreground" />
                                    <span>{instructor.officeLocation}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-primary">{instructor.email}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                      <div className="font-medium text-xs text-muted-foreground mb-1">Office Hours:</div>
                                      {Array.isArray(instructor.officeHours) ? instructor.officeHours.map((oh: {day: string, time: string}, idx: number) => (
                                        <div key={idx} className="text-xs">{oh.day}: {oh.time}</div>
                                      )) : <div className="text-xs">TBD</div>}
                                    </div>
                                  </div>
                                </div>
                                
                                {instructor.specializations && instructor.specializations.length > 0 && (
                                  <div>
                                    <div className="font-medium text-sm mb-1">Specializations:</div>
                                    <div className="flex flex-wrap gap-1">
                                      {instructor.specializations.map((spec, idx) => (
                                        <Badge key={idx} variant="secondary" className="text-xs">{spec}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="prerequisites" className="mt-0">
                  {activeTab === 'prerequisites' && (
                    <PrerequisiteGraphVisualization
                      courseId={selectedCourse.id}
                      student={student}
                      enrollments={enrollments}
                      completedCourses={completedCourses}
                      onCourseClick={(course) => {
                        console.log('Course clicked in prerequisite graph:', course);
                      }}
                      className="h-[50vh]"
                    />
                  )}
                </TabsContent>
                
                <TabsContent value="pathways" className="mt-0">
                  {activeTab === 'pathways' && (
                    <CoursePathwayMapping
                      studentId={studentId || ""}
                      student={student}
                      progress={progress}
                      requirements={requirements}
                      completedCourses={completedCourses}
                      className="h-[50vh]"
                    />
                  )}
                </TabsContent>
                
                <TabsContent value="syllabus" className="space-y-4">
                  <div className="text-center py-8 text-muted-foreground">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <h3 className="font-semibold mb-2">Syllabus Information</h3>
                    <p>Detailed syllabus content will be loaded here.</p>
                    {selectedCourse.syllabusUrl && (
                      <Button className="mt-4" asChild>
                        <a href={selectedCourse.syllabusUrl} target="_blank" rel="noopener noreferrer">
                          Download Syllabus
                        </a>
                      </Button>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="statistics" className="space-y-6">
                  {(() => {
                    const statistics = getMockStatisticsData(selectedCourse?.id || '');
                    const gradeDistribution = statistics.gradeDistribution as Record<string, number> || {};
                    const chartData = [
                      { name: 'A', value: gradeDistribution.A || 0, fill: 'hsl(var(--chart-1))' },
                      { name: 'B', value: gradeDistribution.B || 0, fill: 'hsl(var(--chart-2))' },
                      { name: 'C', value: gradeDistribution.C || 0, fill: 'hsl(var(--chart-3))' },
                      { name: 'D', value: gradeDistribution.D || 0, fill: 'hsl(var(--chart-4))' },
                      { name: 'F', value: gradeDistribution.F || 0, fill: 'hsl(var(--chart-5))' }
                    ];
                    
                    return (
                      <>
                        {/* Key Statistics */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <Card>
                            <CardContent className="p-4 text-center">
                              <div className="text-2xl font-bold text-primary">{statistics.averageGpa}</div>
                              <div className="text-sm text-muted-foreground">Average GPA</div>
                            </CardContent>
                          </Card>
                          <Card>
                            <CardContent className="p-4 text-center">
                              <div className="text-2xl font-bold text-primary">{((parseFloat(statistics.passRate || '0')) * 100).toFixed(0)}%</div>
                              <div className="text-sm text-muted-foreground">Pass Rate</div>
                            </CardContent>
                          </Card>
                          <Card>
                            <CardContent className="p-4 text-center">
                              <div className="text-2xl font-bold text-primary">{parseFloat(statistics.difficultyRating || '0').toFixed(1)}/5</div>
                              <div className="text-sm text-muted-foreground">Difficulty</div>
                            </CardContent>
                          </Card>
                          <Card>
                            <CardContent className="p-4 text-center">
                              <div className="text-2xl font-bold text-primary">{statistics.averageStudyHoursPerWeek}</div>
                              <div className="text-sm text-muted-foreground">Study Hrs/Week</div>
                            </CardContent>
                          </Card>
                        </div>
                        
                        {/* Grade Distribution Chart */}
                        <Card>
                          <CardContent className="p-6">
                            <h3 className="font-semibold mb-4 flex items-center gap-2">
                              <BarChart3 className="h-5 w-5 text-primary" />
                              Grade Distribution
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="h-64">
                                <ChartContainer
                                  config={{
                                    value: { label: "Students", color: "hsl(var(--chart-1))" }
                                  }}
                                >
                                  <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                      <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={40}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                      >
                                        {chartData.map((entry, index) => (
                                          <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                      </Pie>
                                      <ChartTooltip content={<ChartTooltipContent />} />
                                    </PieChart>
                                  </ResponsiveContainer>
                                </ChartContainer>
                              </div>
                              <div className="h-64">
                                <ChartContainer
                                  config={{
                                    value: { label: "Students", color: "hsl(var(--chart-1))" }
                                  }}
                                >
                                  <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData}>
                                      <CartesianGrid strokeDasharray="3 3" />
                                      <XAxis dataKey="name" />
                                      <YAxis />
                                      <ChartTooltip content={<ChartTooltipContent />} />
                                      <Bar dataKey="value" fill="hsl(var(--chart-1))" />
                                    </BarChart>
                                  </ResponsiveContainer>
                                </ChartContainer>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </>
                    );
                  })()}
                </TabsContent>
                
                <TabsContent value="reviews" className="space-y-4">
                  {(() => {
                    const reviews = getMockReviewsData(selectedCourse.id);
                    const statistics = getMockStatisticsData(selectedCourse?.id || '');
                    
                    return (
                      <>
                        {/* Review Summary */}
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center gap-6">
                              <div className="text-center">
                                <div className="text-3xl font-bold text-primary">{statistics.averageInstructorRating}/5</div>
                                <div className="flex items-center justify-center gap-1 my-1">
                                  {Array.from({length: 5}, (_, i) => (
                                    <Star 
                                      key={i} 
                                      className={`h-4 w-4 ${i < Math.floor(parseFloat(statistics.averageInstructorRating || '0')) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                                    />
                                  ))}
                                </div>
                                <div className="text-sm text-muted-foreground">{statistics.instructorRatingCount} reviews</div>
                              </div>
                              <div className="flex-1">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm w-20">Difficulty:</span>
                                    <div className="flex-1 bg-muted rounded-full h-2">
                                      <div className="bg-primary rounded-full h-2" style={{width: `${(parseFloat(statistics.difficultyRating || '0') / 5) * 100}%`}}></div>
                                    </div>
                                    <span className="text-sm w-8">{statistics.difficultyRating}/5</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm w-20">Pass Rate:</span>
                                    <div className="flex-1 bg-muted rounded-full h-2">
                                      <div className="bg-green-500 rounded-full h-2" style={{width: `${parseFloat(statistics.passRate || '0') * 100}%`}}></div>
                                    </div>
                                    <span className="text-sm w-8">{(parseFloat(statistics.passRate || '0') * 100).toFixed(0)}%</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                        
                        {/* Individual Reviews */}
                        <div className="space-y-4">
                          {reviews.map((review) => (
                            <Card key={review.id}>
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1">
                                      {Array.from({length: 5}, (_, i) => (
                                        <Star 
                                          key={i} 
                                          className={`h-3 w-3 ${i < review.overallRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                                        />
                                      ))}
                                    </div>
                                    <Badge variant="outline" className="text-xs">
                                      {review.gradeReceived}
                                    </Badge>
                                    <span className="text-sm text-muted-foreground">
                                      {review.semesterTaken} {review.yearTaken}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                    <Users className="h-3 w-3" />
                                    <span>{review.helpfulVotes} helpful</span>
                                  </div>
                                </div>
                                
                                {review.reviewText && (
                                  <p className="text-sm mb-2">{review.reviewText}</p>
                                )}
                                
                                {review.instructorFeedback && (
                                  <div className="text-sm mb-2">
                                    <span className="font-medium text-muted-foreground">Instructor:</span> {review.instructorFeedback}
                                  </div>
                                )}
                                
                                {review.courseworkFeedback && (
                                  <div className="text-sm mb-2">
                                    <span className="font-medium text-muted-foreground">Coursework:</span> {review.courseworkFeedback}
                                  </div>
                                )}
                                
                                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mt-3 pt-3 border-t">
                                  <span>Difficulty: {review.difficultyRating}/5</span>
                                  <span>Workload: {review.workloadRating}/5</span>
                                  <span>Would Recommend: {review.recommendationRating}/5</span>
                                  <span>Attendance: {review.attendancePattern}</span>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </>
                    );
                  })()}
                </TabsContent>
              </div>
            </Tabs>
          </>
        )}
        </DialogContent>
      </Dialog>
    </>
  );
}