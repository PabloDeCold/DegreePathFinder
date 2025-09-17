import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { useToast } from "@/hooks/use-toast";
import {
  Star,
  GraduationCap,
  BookOpen,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Clock,
  Users,
  Award,
  TrendingUp,
  Calendar,
  Eye,
  Edit,
  MoreVertical,
  Heart,
  Brain,
  Target,
  Zap,
  Shield,
  Lightbulb,
  Coffee,
  UserCheck,
  ChevronDown,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  Loader2,
  BarChart3,
  Activity,
  Sparkles
} from "lucide-react";
import type { InstructorRating, Instructor, InsertInstructorRating } from "@shared/schema";

// Enhanced star rating component for instructor ratings
interface StarRatingProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  readonly?: boolean;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  animated?: boolean;
  label?: string;
}

const StarRating: React.FC<StarRatingProps> = ({
  rating,
  onRatingChange,
  readonly = false,
  size = "md",
  showValue = false,
  animated = true,
  label
}) => {
  const [hoveredRating, setHoveredRating] = useState(0);
  
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5", 
    lg: "w-6 h-6"
  };
  
  const starSize = sizeClasses[size];
  
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={readonly}
            className={`${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} transition-all duration-200 ${animated ? 'hover:rotate-12' : ''}`}
            onMouseEnter={() => !readonly && setHoveredRating(star)}
            onMouseLeave={() => !readonly && setHoveredRating(0)}
            onClick={() => !readonly && onRatingChange?.(star)}
          >
            <Star
              className={`${starSize} transition-all duration-200 ${
                star <= (hoveredRating || rating)
                  ? 'fill-yellow-400 text-yellow-400 drop-shadow-md'
                  : 'text-gray-300 hover:text-yellow-300'
              }`}
            />
          </button>
        ))}
      </div>
      
      {showValue && (
        <span className="text-sm font-semibold text-muted-foreground">
          {rating.toFixed(1)}
        </span>
      )}
      
      {label && (
        <span className="text-xs text-muted-foreground font-medium">
          {label}
        </span>
      )}
    </div>
  );
};

// Gaming-style instructor performance metrics
interface InstructorMetricsProps {
  ratings: any;
  totalRatings: number;
}

const InstructorMetrics: React.FC<InstructorMetricsProps> = ({ ratings, totalRatings }) => {
  const metrics = [
    {
      key: "teachingQuality",
      label: "Teaching Excellence",
      icon: GraduationCap,
      color: "from-blue-500 to-purple-500",
      bgColor: "from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30"
    },
    {
      key: "clarity",
      label: "Communication",
      icon: MessageSquare,
      color: "from-green-500 to-blue-500", 
      bgColor: "from-green-50 to-blue-50 dark:from-green-950/30 dark:to-blue-950/30"
    },
    {
      key: "helpfulness",
      label: "Student Support",
      icon: Heart,
      color: "from-pink-500 to-red-500",
      bgColor: "from-pink-50 to-red-50 dark:from-pink-950/30 dark:to-red-950/30"
    },
    {
      key: "engagement",
      label: "Class Engagement",
      icon: Sparkles,
      color: "from-yellow-500 to-orange-500",
      bgColor: "from-yellow-50 to-orange-50 dark:from-yellow-950/30 dark:to-orange-950/30"
    },
    {
      key: "fairness",
      label: "Grading Fairness",
      icon: Shield,
      color: "from-indigo-500 to-cyan-500",
      bgColor: "from-indigo-50 to-cyan-50 dark:from-indigo-950/30 dark:to-cyan-950/30"
    },
    {
      key: "organization",
      label: "Course Structure",
      icon: Target,
      color: "from-purple-500 to-pink-500",
      bgColor: "from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30"
    }
  ];

  const getRatingLevel = (rating: number) => {
    if (rating >= 4.5) return { level: "Legendary", color: "text-yellow-600", ring: "ring-yellow-400" };
    if (rating >= 4.0) return { level: "Excellent", color: "text-green-600", ring: "ring-green-400" };
    if (rating >= 3.5) return { level: "Good", color: "text-blue-600", ring: "ring-blue-400" };
    if (rating >= 3.0) return { level: "Average", color: "text-orange-600", ring: "ring-orange-400" };
    return { level: "Needs Improvement", color: "text-red-600", ring: "ring-red-400" };
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {metrics.map((metric) => {
        const rating = ratings[metric.key] || 0;
        const ratingLevel = getRatingLevel(rating);
        const Icon = metric.icon;
        
        return (
          <Card 
            key={metric.key} 
            className={`hover-elevate transition-all duration-300 border-2 bg-gradient-to-br ${metric.bgColor} ${ratingLevel.ring} border-opacity-20`}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-lg bg-gradient-to-r ${metric.color} bg-opacity-10 ring-2 ${ratingLevel.ring} ring-opacity-20`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">{metric.label}</h4>
                  <Badge variant="secondary" className={`text-xs ${ratingLevel.color} bg-opacity-20`}>
                    {ratingLevel.level}
                  </Badge>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <StarRating rating={rating} readonly size="sm" />
                  <span className={`font-bold text-lg ${ratingLevel.color}`}>
                    {rating.toFixed(1)}
                  </span>
                </div>
                
                <Progress 
                  value={rating * 20} 
                  className="h-2"
                />
                
                <p className="text-xs text-muted-foreground">
                  Based on {totalRatings} student{totalRatings !== 1 ? 's' : ''}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

// Historical trend chart for instructor ratings
interface RatingTrendChartProps {
  trendData: Array<{ semester: string; rating: number; count: number }>;
}

const RatingTrendChart: React.FC<RatingTrendChartProps> = ({ trendData }) => {
  const chartConfig = {
    rating: {
      label: "Average Rating",
      color: "hsl(var(--primary))",
    },
  };

  return (
    <Card className="hover-elevate">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Rating Trends Over Time
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="semester" />
              <YAxis domain={[1, 5]} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line 
                type="monotone" 
                dataKey="rating" 
                stroke="var(--color-rating)" 
                strokeWidth={3}
                dot={{ fill: "var(--color-rating)", strokeWidth: 2, r: 6 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};

// Instructor rating display component
interface InstructorRatingDisplayProps {
  rating: InstructorRating;
  instructor: Instructor;
  onHelpful?: (helpful: boolean) => void;
  onReport?: (reason: string) => void;
  canEdit?: boolean;
  onEdit?: () => void;
}

const InstructorRatingDisplay: React.FC<InstructorRatingDisplayProps> = ({
  rating,
  instructor,
  onHelpful,
  onReport,
  canEdit,
  onEdit
}) => {
  const [showFullReview, setShowFullReview] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  
  const timeAgo = (date: string) => {
    const now = new Date();
    const ratingDate = new Date(date);
    const diffMs = now.getTime() - ratingDate.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 30) return `${diffDays} days ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };
  
  const getRatingColor = (rating: number) => {
    if (rating >= 4) return "text-green-600 dark:text-green-400";
    if (rating >= 3) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };
  
  return (
    <Card className="hover-elevate transition-all duration-300 border-l-4 border-l-secondary/30">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10 bg-gradient-to-br from-secondary/20 to-primary/20">
              <AvatarFallback className="font-semibold text-sm bg-gradient-to-br from-secondary/10 to-primary/10">
                {rating.isAnonymous ? "?" : "S"}
              </AvatarFallback>
            </Avatar>
            
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">
                  {rating.isAnonymous ? "Anonymous Student" : "Verified Student"}
                </span>
                <Badge variant={rating.isVerifiedEnrollment ? "secondary" : "outline"} className="text-xs">
                  {rating.isVerifiedEnrollment ? (
                    <>
                      <Award className="w-3 h-3 mr-1" />
                      Verified
                    </>
                  ) : (
                    "Anonymous"
                  )}
                </Badge>
              </div>
              
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                {rating.courseCode && (
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {rating.courseCode}
                  </span>
                )}
                
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {rating.semesterTaken} {rating.yearTaken}
                </span>
                
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {timeAgo(rating.createdAt)}
                </span>
                
                {rating.gradeReceived && (
                  <Badge variant="outline" className="text-xs px-2 py-0">
                    Grade: {rating.gradeReceived}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {canEdit && (
                <DropdownMenuItem onClick={onEdit}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Rating
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => setReportDialogOpen(true)}>
                <Flag className="w-4 h-4 mr-2" />
                Report Rating
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Gaming-style rating display */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/50 dark:to-purple-950/50 rounded-lg border">
            <div className="flex items-center justify-center mb-1">
              <GraduationCap className="w-4 h-4 text-blue-500 mr-1" />
              <span className={`font-bold text-lg ${getRatingColor(rating.teachingQuality)}`}>
                {rating.teachingQuality}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Teaching</p>
          </div>
          
          <div className="text-center p-3 bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-950/50 dark:to-blue-950/50 rounded-lg border">
            <div className="flex items-center justify-center mb-1">
              <MessageSquare className="w-4 h-4 text-green-500 mr-1" />
              <span className={`font-bold text-lg ${getRatingColor(rating.clarity)}`}>
                {rating.clarity}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Clarity</p>
          </div>
          
          <div className="text-center p-3 bg-gradient-to-br from-pink-50 to-red-50 dark:from-pink-950/50 dark:to-red-950/50 rounded-lg border">
            <div className="flex items-center justify-center mb-1">
              <Heart className="w-4 h-4 text-pink-500 mr-1" />
              <span className={`font-bold text-lg ${getRatingColor(rating.helpfulness)}`}>
                {rating.helpfulness}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Support</p>
          </div>
          
          <div className="text-center p-3 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/50 dark:to-orange-950/50 rounded-lg border">
            <div className="flex items-center justify-center mb-1">
              <Sparkles className="w-4 h-4 text-yellow-500 mr-1" />
              <span className={`font-bold text-lg ${getRatingColor(rating.engagement)}`}>
                {rating.engagement}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Engage</p>
          </div>
          
          <div className="text-center p-3 bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-indigo-950/50 dark:to-cyan-950/50 rounded-lg border">
            <div className="flex items-center justify-center mb-1">
              <Shield className="w-4 h-4 text-indigo-500 mr-1" />
              <span className={`font-bold text-lg ${getRatingColor(rating.fairness)}`}>
                {rating.fairness}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Fairness</p>
          </div>
          
          <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50 rounded-lg border">
            <div className="flex items-center justify-center mb-1">
              <Target className="w-4 h-4 text-purple-500 mr-1" />
              <span className={`font-bold text-lg ${getRatingColor(rating.organization)}`}>
                {rating.organization}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Structure</p>
          </div>
        </div>
        
        {/* Review text */}
        {rating.reviewText && (
          <div className="space-y-2">
            <div className={`text-sm leading-relaxed ${!showFullReview && rating.reviewText.length > 300 ? 'line-clamp-4' : ''}`}>
              {rating.reviewText}
            </div>
            
            {rating.reviewText.length > 300 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFullReview(!showFullReview)}
                className="text-primary hover:text-primary/80 p-0 h-auto font-medium"
              >
                {showFullReview ? (
                  <>
                    Show less <ChevronDown className="w-4 h-4 ml-1" />
                  </>
                ) : (
                  <>
                    Show more <ChevronRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
            )}
          </div>
        )}
        
        {/* Interactive elements */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onHelpful?.(true)}
              className="text-muted-foreground hover:text-green-600 transition-colors"
            >
              <ThumbsUp className="w-4 h-4 mr-2" />
              Helpful ({rating.helpfulVotes || 0})
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onHelpful?.(false)}
              className="text-muted-foreground hover:text-red-600 transition-colors"
            >
              <ThumbsDown className="w-4 h-4 mr-2" />
              Not Helpful
            </Button>
          </div>
          
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {rating.attendancePattern && (
              <Badge variant="outline" className="text-xs">
                {rating.attendancePattern}
              </Badge>
            )}
            
            {rating.wouldTakeAgain && (
              <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                Would Take Again
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
      
      {/* Report dialog */}
      <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Rating</DialogTitle>
            <DialogDescription>
              Help us maintain a respectful learning community by reporting inappropriate content.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="report-reason">Reason for reporting</Label>
              <Select value={reportReason} onValueChange={setReportReason}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inappropriate">Inappropriate content</SelectItem>
                  <SelectItem value="spam">Spam or fake rating</SelectItem>
                  <SelectItem value="offensive">Offensive language</SelectItem>
                  <SelectItem value="harassment">Harassment</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setReportDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  onReport?.(reportReason);
                  setReportDialogOpen(false);
                  setReportReason("");
                }}
                disabled={!reportReason}
              >
                Submit Report
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

// Instructor rating creation form
interface InstructorRatingFormProps {
  instructorId: string;
  onSubmit: (rating: Partial<InsertInstructorRating>) => void;
  isSubmitting?: boolean;
}

const InstructorRatingForm: React.FC<InstructorRatingFormProps> = ({
  instructorId,
  onSubmit,
  isSubmitting = false
}) => {
  const [formData, setFormData] = useState<Partial<InsertInstructorRating>>({
    instructorId,
    teachingQuality: 0,
    clarity: 0,
    helpfulness: 0,
    engagement: 0,
    fairness: 0,
    organization: 0,
    reviewText: "",
    courseCode: "",
    semesterTaken: "",
    yearTaken: new Date().getFullYear(),
    isAnonymous: true,
  });
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);
  const semesters = ["Fall", "Spring", "Summer", "Winter"];
  
  const isFormValid = () => {
    return formData.teachingQuality && 
           formData.clarity && 
           formData.helpfulness && 
           formData.engagement &&
           formData.fairness &&
           formData.organization &&
           formData.semesterTaken &&
           formData.yearTaken;
  };
  
  const ratingCategories = [
    {
      key: "teachingQuality",
      label: "Teaching Excellence",
      icon: GraduationCap,
      description: "Overall teaching effectiveness and knowledge delivery",
      color: "from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30"
    },
    {
      key: "clarity",
      label: "Communication & Clarity",
      icon: MessageSquare,
      description: "How clearly concepts and expectations are explained",
      color: "from-green-50 to-blue-50 dark:from-green-950/30 dark:to-blue-950/30"
    },
    {
      key: "helpfulness",
      label: "Student Support",
      icon: Heart,
      description: "Availability, responsiveness, and willingness to help",
      color: "from-pink-50 to-red-50 dark:from-pink-950/30 dark:to-red-950/30"
    },
    {
      key: "engagement",
      label: "Class Engagement",
      icon: Sparkles,
      description: "Ability to make classes interesting and interactive",
      color: "from-yellow-50 to-orange-50 dark:from-yellow-950/30 dark:to-orange-950/30"
    },
    {
      key: "fairness",
      label: "Grading Fairness",
      icon: Shield,
      description: "Consistency and transparency in grading and assessment",
      color: "from-indigo-50 to-cyan-50 dark:from-indigo-950/30 dark:to-cyan-950/30"
    },
    {
      key: "organization",
      label: "Course Structure",
      icon: Target,
      description: "Course organization, syllabus clarity, and time management",
      color: "from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30"
    }
  ];
  
  return (
    <div className="space-y-6">
      {/* Gaming-style rating inputs */}
      <div className="space-y-4">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <Star className="w-5 h-5 text-primary" />
          Rate Your Instructor
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ratingCategories.map((category) => {
            const Icon = category.icon;
            return (
              <div key={category.key} className="space-y-2">
                <Label className="font-semibold flex items-center gap-2">
                  <Icon className="w-4 h-4 text-primary" />
                  {category.label}
                </Label>
                <div className={`p-4 bg-gradient-to-br ${category.color} rounded-lg border`}>
                  <StarRating
                    rating={formData[category.key as keyof typeof formData] as number || 0}
                    onRatingChange={(rating) => setFormData(prev => ({ 
                      ...prev, 
                      [category.key]: rating 
                    }))}
                    size="lg"
                    animated
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    {category.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Course context */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="course-code" className="font-medium">Course Code</Label>
          <Input
            id="course-code"
            placeholder="e.g., CS101"
            value={formData.courseCode}
            onChange={(e) => setFormData(prev => ({ ...prev, courseCode: e.target.value }))}
            data-testid="input-course-code"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="semester" className="font-medium">Semester Taken</Label>
          <Select 
            value={formData.semesterTaken} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, semesterTaken: value }))}
          >
            <SelectTrigger data-testid="select-semester">
              <SelectValue placeholder="Select semester" />
            </SelectTrigger>
            <SelectContent>
              {semesters.map(semester => (
                <SelectItem key={semester} value={semester}>
                  {semester}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="year" className="font-medium">Year Taken</Label>
          <Select 
            value={formData.yearTaken?.toString()} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, yearTaken: parseInt(value) }))}
          >
            <SelectTrigger data-testid="select-year">
              <SelectValue placeholder="Select year" />
            </SelectTrigger>
            <SelectContent>
              {years.map(year => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {/* Additional options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="grade" className="font-medium">Final Grade (Optional)</Label>
          <Select 
            value={formData.gradeReceived || ""} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, gradeReceived: value || undefined }))}
          >
            <SelectTrigger data-testid="select-grade">
              <SelectValue placeholder="Select grade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="A">A</SelectItem>
              <SelectItem value="B">B</SelectItem>
              <SelectItem value="C">C</SelectItem>
              <SelectItem value="D">D</SelectItem>
              <SelectItem value="F">F</SelectItem>
              <SelectItem value="W">W (Withdrawn)</SelectItem>
              <SelectItem value="I">I (Incomplete)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="attendance" className="font-medium">Attendance Pattern</Label>
          <Select 
            value={formData.attendancePattern || ""} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, attendancePattern: value || undefined }))}
          >
            <SelectTrigger data-testid="select-attendance">
              <SelectValue placeholder="Select pattern" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Always">Always attended</SelectItem>
              <SelectItem value="Regularly">Regularly attended</SelectItem>
              <SelectItem value="Sometimes">Sometimes attended</SelectItem>
              <SelectItem value="Rarely">Rarely attended</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {/* Written feedback */}
      <div className="space-y-2">
        <Label htmlFor="review-text" className="font-semibold flex items-center gap-2">
          <MessageSquare className="w-4 h-4" />
          Your Feedback (Optional)
        </Label>
        <Textarea
          id="review-text"
          placeholder="Share your experience with this instructor. What made them effective? What could be improved? How did they impact your learning?"
          value={formData.reviewText}
          onChange={(e) => setFormData(prev => ({ ...prev, reviewText: e.target.value }))}
          className="min-h-[100px] resize-y"
          data-testid="textarea-feedback"
        />
        <p className="text-xs text-muted-foreground">
          Help future students by sharing constructive, respectful feedback about your learning experience.
        </p>
      </div>
      
      {/* Additional options */}
      <div className="flex items-center gap-6">
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="would-take-again"
            checked={formData.wouldTakeAgain || false}
            onChange={(e) => setFormData(prev => ({ ...prev, wouldTakeAgain: e.target.checked }))}
            className="rounded"
            data-testid="checkbox-take-again"
          />
          <Label htmlFor="would-take-again" className="text-sm font-medium">
            Would take a class with this instructor again
          </Label>
        </div>
      </div>
      
      {/* Privacy setting */}
      <div className="flex items-center justify-between p-4 bg-card rounded-lg border">
        <div className="space-y-1">
          <Label className="font-medium flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Privacy Setting
          </Label>
          <p className="text-sm text-muted-foreground">
            Choose whether to submit this rating anonymously or with your verified status.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Label htmlFor="anonymous-toggle" className="text-sm">
            Anonymous
          </Label>
          <input
            type="checkbox"
            id="anonymous-toggle"
            checked={formData.isAnonymous || false}
            onChange={(e) => setFormData(prev => ({ ...prev, isAnonymous: e.target.checked }))}
            className="rounded"
            data-testid="checkbox-anonymous"
          />
        </div>
      </div>
      
      {/* Submit button */}
      <div className="flex justify-end gap-3">
        <Button
          type="button"
          onClick={() => onSubmit(formData)}
          disabled={!isFormValid() || isSubmitting}
          className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white font-semibold px-8 py-2"
          data-testid="button-submit-rating"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <GraduationCap className="w-4 h-4 mr-2" />
              Submit Rating
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

// Main instructor rating system component
interface InstructorRatingSystemProps {
  instructor: Instructor;
  className?: string;
}

export const InstructorRatingSystem: React.FC<InstructorRatingSystemProps> = ({
  instructor,
  className = ""
}) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch instructor ratings
  const { data: ratingsData, isLoading: ratingsLoading } = useQuery({
    queryKey: ["instructor-ratings", instructor.id],
    queryFn: async () => {
      const response = await fetch(`/api/instructors/${instructor.id}/ratings`);
      if (!response.ok) throw new Error("Failed to fetch ratings");
      return response.json();
    }
  });
  
  // Create rating mutation
  const createRatingMutation = useMutation({
    mutationFn: async (ratingData: Partial<InsertInstructorRating>) => {
      const response = await fetch(`/api/instructors/${instructor.id}/ratings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ratingData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit rating");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructor-ratings", instructor.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", instructor.id, "aggregates"] });
      setRatingDialogOpen(false);
      toast({
        title: "Rating Submitted! 🌟",
        description: "Thank you for helping your fellow students make informed decisions!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  const ratings = ratingsData?.ratings || [];
  const averageRatings = ratingsData?.averageRatings || {};
  const totalRatings = ratingsData?.totalRatings || 0;
  
  // Mock trend data - replace with real data from API
  const trendData = [
    { semester: "Fall 2023", rating: 4.2, count: 15 },
    { semester: "Spring 2024", rating: 4.4, count: 18 },
    { semester: "Fall 2024", rating: 4.3, count: 22 },
  ];
  
  return (
    <div className={className}>
      <Card className="border-2 border-secondary/10 hover-elevate">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="w-16 h-16 bg-gradient-to-br from-secondary/20 to-primary/20">
                <AvatarFallback className="text-lg font-bold bg-gradient-to-br from-secondary/10 to-primary/10">
                  {instructor.firstName?.[0]}{instructor.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              
              <div>
                <CardTitle className="text-xl flex items-center gap-2">
                  {instructor.firstName} {instructor.lastName}
                </CardTitle>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">
                    {instructor.title} • {instructor.department}
                  </p>
                  
                  {totalRatings > 0 && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <StarRating 
                          rating={averageRatings.teachingQuality || 0} 
                          readonly 
                          size="sm" 
                        />
                        <span className="text-sm font-medium">
                          {averageRatings.teachingQuality?.toFixed(1)}
                        </span>
                      </div>
                      
                      <Badge variant="secondary" className="text-xs">
                        {totalRatings} rating{totalRatings !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <Dialog open={ratingDialogOpen} onOpenChange={setRatingDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-secondary to-primary hover:from-secondary/90 hover:to-primary/90 text-white font-semibold" data-testid="button-rate-instructor">
                  <GraduationCap className="w-4 h-4 mr-2" />
                  Rate Instructor
                </Button>
              </DialogTrigger>
              
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-primary" />
                    Rate {instructor.firstName} {instructor.lastName}
                  </DialogTitle>
                  <DialogDescription>
                    Help your fellow students by sharing your experience with this instructor.
                  </DialogDescription>
                </DialogHeader>
                
                <InstructorRatingForm
                  instructorId={instructor.id}
                  onSubmit={(ratingData) => createRatingMutation.mutate(ratingData)}
                  isSubmitting={createRatingMutation.isPending}
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="ratings" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Ratings ({totalRatings})
              </TabsTrigger>
              <TabsTrigger value="trends" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Trends
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-6">
              {totalRatings > 0 ? (
                <InstructorMetrics ratings={averageRatings} totalRatings={totalRatings} />
              ) : (
                <div className="text-center py-12 bg-card rounded-lg border-2 border-dashed">
                  <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No ratings yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Be the first to rate this instructor and help your fellow students!
                  </p>
                  <Button onClick={() => setRatingDialogOpen(true)} data-testid="button-first-rating">
                    <GraduationCap className="w-4 h-4 mr-2" />
                    Rate First
                  </Button>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="ratings" className="space-y-4">
              <ScrollArea className="h-[600px]">
                <div className="space-y-4">
                  {ratingsLoading ? (
                    <div className="text-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                      <p className="text-muted-foreground">Loading ratings...</p>
                    </div>
                  ) : ratings.length === 0 ? (
                    <div className="text-center py-12 bg-card rounded-lg border-2 border-dashed">
                      <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-semibold text-lg mb-2">No ratings yet</h3>
                      <p className="text-muted-foreground mb-4">
                        Be the first to share your experience with this instructor!
                      </p>
                      <Button onClick={() => setRatingDialogOpen(true)}>
                        <GraduationCap className="w-4 h-4 mr-2" />
                        Write First Rating
                      </Button>
                    </div>
                  ) : (
                    ratings.map((rating: InstructorRating) => (
                      <InstructorRatingDisplay
                        key={rating.id}
                        rating={rating}
                        instructor={instructor}
                        onHelpful={(helpful) => {
                          toast({
                            title: helpful ? "Marked as helpful! 👍" : "Feedback noted 👎",
                            description: "Thanks for improving the community experience!"
                          });
                        }}
                        onReport={(reason) => {
                          toast({
                            title: "Rating reported",
                            description: "Thank you for helping maintain community standards."
                          });
                        }}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="trends" className="space-y-6">
              {totalRatings > 0 ? (
                <div className="space-y-6">
                  <RatingTrendChart trendData={trendData} />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="hover-elevate">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <BarChart3 className="w-4 h-4 text-primary" />
                          Course Distribution
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {/* Mock course data - replace with real data */}
                          <div className="flex items-center justify-between">
                            <span className="text-sm">CS101 - Intro Programming</span>
                            <Badge variant="secondary">8 ratings</Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">CS201 - Data Structures</span>
                            <Badge variant="secondary">12 ratings</Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">CS301 - Algorithms</span>
                            <Badge variant="secondary">6 ratings</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="hover-elevate">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <Award className="w-4 h-4 text-primary" />
                          Teaching Highlights
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                              <Heart className="w-3 h-3 mr-1" />
                              95% Would Take Again
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                              <MessageSquare className="w-3 h-3 mr-1" />
                              Clear Communicator
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                              <Sparkles className="w-3 h-3 mr-1" />
                              Engaging Classes
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No trend data available</h3>
                  <p className="text-muted-foreground">
                    Trend analysis will appear once this instructor receives multiple ratings.
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default InstructorRatingSystem;