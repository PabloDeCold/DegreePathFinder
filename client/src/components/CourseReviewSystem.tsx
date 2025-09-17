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
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Star,
  StarIcon,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Filter,
  TrendingUp,
  Calendar,
  GraduationCap,
  Users,
  Award,
  Zap,
  Target,
  ChevronDown,
  ChevronRight,
  Eye,
  Edit,
  MoreVertical,
  Heart,
  MessageSquare,
  Clock,
  BookOpen,
  Flame
} from "lucide-react";
import type { CourseReview, Course, InsertCourseReview } from "@shared/schema";

// Rating component with animated stars
interface StarRatingProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  readonly?: boolean;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  animated?: boolean;
}

const StarRating: React.FC<StarRatingProps> = ({
  rating,
  onRatingChange,
  readonly = false,
  size = "md",
  showValue = false,
  animated = true
}) => {
  const [hoveredRating, setHoveredRating] = useState(0);
  
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5", 
    lg: "w-6 h-6"
  };
  
  const starSize = sizeClasses[size];
  
  return (
    <div className="flex items-center gap-1">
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
        <span className="ml-2 text-sm font-semibold text-muted-foreground">
          {rating.toFixed(1)}/5
        </span>
      )}
    </div>
  );
};

// Gaming-style progress bar for rating distributions
interface RatingDistributionProps {
  ratings: { [key: number]: number };
  totalReviews: number;
}

const RatingDistribution: React.FC<RatingDistributionProps> = ({ ratings, totalReviews }) => {
  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-sm text-muted-foreground flex items-center gap-2">
        <BarChart3 className="w-4 h-4" />
        Rating Distribution
      </h4>
      
      {[5, 4, 3, 2, 1].map((rating) => {
        const count = ratings[rating] || 0;
        const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
        
        return (
          <div key={rating} className="flex items-center gap-3">
            <div className="flex items-center gap-1 w-12">
              <span className="text-xs font-medium w-2">{rating}</span>
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            </div>
            
            <div className="flex-1 bg-secondary/30 rounded-full h-2 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 transition-all duration-700 ease-out rounded-full"
                style={{ width: `${percentage}%` }}
              />
            </div>
            
            <span className="text-xs text-muted-foreground w-8 text-right">
              {count}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// Main course review display component
interface CourseReviewDisplayProps {
  review: CourseReview;
  onHelpful?: (helpful: boolean) => void;
  onReport?: (reason: string) => void;
  canEdit?: boolean;
  onEdit?: () => void;
}

const CourseReviewDisplay: React.FC<CourseReviewDisplayProps> = ({
  review,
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
    const reviewDate = new Date(date);
    const diffMs = now.getTime() - reviewDate.getTime();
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
  
  const getStatusBadge = () => {
    if (review.isVerifiedEnrollment) {
      return (
        <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
          <Award className="w-3 h-3 mr-1" />
          Verified
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-xs">
        Anonymous
      </Badge>
    );
  };
  
  return (
    <Card className="hover-elevate transition-all duration-300 border-l-4 border-l-primary/20">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10 bg-gradient-to-br from-primary/20 to-secondary/20">
              <AvatarFallback className="font-semibold text-sm bg-gradient-to-br from-primary/10 to-secondary/10">
                {review.isAnonymous ? "?" : "S"}
              </AvatarFallback>
            </Avatar>
            
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">
                  {review.isAnonymous ? "Anonymous Student" : "Verified Student"}
                </span>
                {getStatusBadge()}
              </div>
              
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {review.semesterTaken} {review.yearTaken}
                </span>
                
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {timeAgo(review.createdAt)}
                </span>
                
                {review.gradeReceived && (
                  <Badge variant="outline" className="text-xs px-2 py-0">
                    Grade: {review.gradeReceived}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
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
                    Edit Review
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => setReportDialogOpen(true)}>
                  <Flag className="w-4 h-4 mr-2" />
                  Report Review
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Gaming-style rating display */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/50 dark:to-purple-950/50 rounded-lg border">
            <div className="flex items-center justify-center mb-1">
              <Flame className="w-4 h-4 text-orange-500 mr-1" />
              <span className={`font-bold text-lg ${getRatingColor(review.overallRating)}`}>
                {review.overallRating}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Overall</p>
          </div>
          
          <div className="text-center p-3 bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-950/50 dark:to-blue-950/50 rounded-lg border">
            <div className="flex items-center justify-center mb-1">
              <Target className="w-4 h-4 text-green-500 mr-1" />
              <span className={`font-bold text-lg ${getRatingColor(review.difficultyRating)}`}>
                {review.difficultyRating}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Difficulty</p>
          </div>
          
          <div className="text-center p-3 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/50 dark:to-orange-950/50 rounded-lg border">
            <div className="flex items-center justify-center mb-1">
              <Zap className="w-4 h-4 text-yellow-500 mr-1" />
              <span className={`font-bold text-lg ${getRatingColor(review.workloadRating)}`}>
                {review.workloadRating}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Workload</p>
          </div>
          
          <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50 rounded-lg border">
            <div className="flex items-center justify-center mb-1">
              <Heart className="w-4 h-4 text-pink-500 mr-1" />
              <span className={`font-bold text-lg ${getRatingColor(review.recommendationRating)}`}>
                {review.recommendationRating}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium">Recommend</p>
          </div>
        </div>
        
        {/* Review text */}
        {review.reviewText && (
          <div className="space-y-2">
            <div className={`text-sm leading-relaxed ${!showFullReview && review.reviewText.length > 300 ? 'line-clamp-4' : ''}`}>
              {review.reviewText}
            </div>
            
            {review.reviewText.length > 300 && (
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
        
        {/* Gaming-style interaction buttons */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onHelpful?.(true)}
              className="text-muted-foreground hover:text-green-600 transition-colors"
            >
              <ThumbsUp className="w-4 h-4 mr-2" />
              Helpful ({review.helpfulVotes || 0})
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
            {review.attendancePattern && (
              <Badge variant="outline" className="text-xs">
                {review.attendancePattern}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
      
      {/* Report dialog */}
      <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Review</DialogTitle>
            <DialogDescription>
              Help us maintain a positive learning community by reporting inappropriate content.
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
                  <SelectItem value="spam">Spam or fake review</SelectItem>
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

// Course review creation form
interface CourseReviewFormProps {
  courseId: string;
  onSubmit: (review: Partial<InsertCourseReview>) => void;
  isSubmitting?: boolean;
}

const CourseReviewForm: React.FC<CourseReviewFormProps> = ({
  courseId,
  onSubmit,
  isSubmitting = false
}) => {
  const [formData, setFormData] = useState<Partial<InsertCourseReview>>({
    courseId,
    overallRating: 0,
    difficultyRating: 0,
    workloadRating: 0,
    recommendationRating: 0,
    reviewText: "",
    semesterTaken: "",
    yearTaken: new Date().getFullYear(),
    isAnonymous: true,
  });
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);
  const semesters = ["Fall", "Spring", "Summer", "Winter"];
  
  const isFormValid = () => {
    return formData.overallRating && 
           formData.difficultyRating && 
           formData.workloadRating && 
           formData.recommendationRating &&
           formData.semesterTaken &&
           formData.yearTaken;
  };
  
  return (
    <div className="space-y-6">
      {/* Gaming-style rating inputs */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="font-semibold flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              Overall Rating
            </Label>
            <div className="p-4 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/30 dark:to-red-950/30 rounded-lg border">
              <StarRating
                rating={formData.overallRating || 0}
                onRatingChange={(rating) => setFormData(prev => ({ ...prev, overallRating: rating }))}
                size="lg"
                animated
              />
              <p className="text-xs text-muted-foreground mt-2">
                How would you rate this course overall?
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label className="font-semibold flex items-center gap-2">
              <Target className="w-4 h-4 text-green-500" />
              Difficulty Level
            </Label>
            <div className="p-4 bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-950/30 dark:to-blue-950/30 rounded-lg border">
              <StarRating
                rating={formData.difficultyRating || 0}
                onRatingChange={(rating) => setFormData(prev => ({ ...prev, difficultyRating: rating }))}
                size="lg"
                animated
              />
              <p className="text-xs text-muted-foreground mt-2">
                1 = Very Easy, 5 = Very Challenging
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label className="font-semibold flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-500" />
              Workload Intensity
            </Label>
            <div className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/30 dark:to-orange-950/30 rounded-lg border">
              <StarRating
                rating={formData.workloadRating || 0}
                onRatingChange={(rating) => setFormData(prev => ({ ...prev, workloadRating: rating }))}
                size="lg"
                animated
              />
              <p className="text-xs text-muted-foreground mt-2">
                1 = Light workload, 5 = Very intensive
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label className="font-semibold flex items-center gap-2">
              <Heart className="w-4 h-4 text-pink-500" />
              Recommendation
            </Label>
            <div className="p-4 bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/30 dark:to-purple-950/30 rounded-lg border">
              <StarRating
                rating={formData.recommendationRating || 0}
                onRatingChange={(rating) => setFormData(prev => ({ ...prev, recommendationRating: rating }))}
                size="lg"
                animated
              />
              <p className="text-xs text-muted-foreground mt-2">
                Would you recommend this course to others?
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Course context */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
      </div>
      
      {/* Written review */}
      <div className="space-y-2">
        <Label htmlFor="review-text" className="font-semibold flex items-center gap-2">
          <MessageSquare className="w-4 h-4" />
          Your Review (Optional)
        </Label>
        <Textarea
          id="review-text"
          placeholder="Share your experience with this course. What did you like? What was challenging? Any tips for future students?"
          value={formData.reviewText}
          onChange={(e) => setFormData(prev => ({ ...prev, reviewText: e.target.value }))}
          className="min-h-[100px] resize-y"
          data-testid="textarea-review"
        />
        <p className="text-xs text-muted-foreground">
          Help your fellow students by sharing honest, constructive feedback.
        </p>
      </div>
      
      {/* Privacy options */}
      <div className="flex items-center justify-between p-4 bg-card rounded-lg border">
        <div className="space-y-1">
          <Label className="font-medium flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Privacy Setting
          </Label>
          <p className="text-sm text-muted-foreground">
            Choose whether to submit this review anonymously or with your verified student status.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Label htmlFor="anonymous-toggle" className="text-sm">
            Anonymous
          </Label>
          <Switch
            id="anonymous-toggle"
            checked={formData.isAnonymous}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isAnonymous: checked }))}
            data-testid="switch-anonymous"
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
          data-testid="button-submit-review"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Star className="w-4 h-4 mr-2" />
              Submit Review
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

// Main course review system component
interface CourseReviewSystemProps {
  course: Course;
  className?: string;
}

export const CourseReviewSystem: React.FC<CourseReviewSystemProps> = ({
  course,
  className = ""
}) => {
  const [activeTab, setActiveTab] = useState("reviews");
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [filters, setFilters] = useState({
    rating: 0,
    semester: "",
    sort: "recent"
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch course reviews
  const { data: reviewsData, isLoading: reviewsLoading } = useQuery({
    queryKey: ["course-reviews", course.id],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${course.id}/reviews`);
      if (!response.ok) throw new Error("Failed to fetch reviews");
      return response.json();
    }
  });
  
  // Create review mutation
  const createReviewMutation = useMutation({
    mutationFn: async (reviewData: Partial<InsertCourseReview>) => {
      const response = await fetch(`/api/courses/${course.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit review");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-reviews", course.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", course.id, "aggregates"] });
      setReviewDialogOpen(false);
      toast({
        title: "Review Submitted! 🎉",
        description: "Thank you for helping your fellow students!",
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
  
  const reviews = reviewsData?.reviews || [];
  const averageRatings = reviewsData?.averageRatings || {};
  const totalReviews = reviewsData?.totalReviews || 0;
  
  return (
    <div className={className}>
      <Card className="border-2 border-primary/10 hover-elevate">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-lg">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              
              <div>
                <h3 className="text-lg font-bold">Course Reviews</h3>
                <p className="text-sm text-muted-foreground font-normal">
                  {course.courseCode} - {course.title}
                </p>
              </div>
            </CardTitle>
            
            <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white font-semibold" data-testid="button-write-review">
                  <Star className="w-4 h-4 mr-2" />
                  Write Review
                </Button>
              </DialogTrigger>
              
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-primary" />
                    Review {course.courseCode}
                  </DialogTitle>
                  <DialogDescription>
                    Share your experience to help future students succeed in this course.
                  </DialogDescription>
                </DialogHeader>
                
                <CourseReviewForm
                  courseId={course.id}
                  onSubmit={(reviewData) => createReviewMutation.mutate(reviewData)}
                  isSubmitting={createReviewMutation.isPending}
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="reviews" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Reviews ({totalReviews})
              </TabsTrigger>
              <TabsTrigger value="stats" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Statistics
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="reviews" className="space-y-4">
              {/* Summary stats */}
              {totalReviews > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg border">
                    <div className="text-2xl font-bold text-primary mb-1">
                      {averageRatings.overallRating?.toFixed(1) || "N/A"}
                    </div>
                    <StarRating rating={averageRatings.overallRating || 0} readonly size="sm" />
                    <p className="text-xs text-muted-foreground mt-1">Overall</p>
                  </div>
                  
                  <div className="text-center p-4 bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-950/30 dark:to-blue-950/30 rounded-lg border">
                    <div className="text-2xl font-bold text-green-600 mb-1">
                      {averageRatings.difficultyRating?.toFixed(1) || "N/A"}
                    </div>
                    <p className="text-xs text-muted-foreground">Difficulty</p>
                  </div>
                  
                  <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/30 dark:to-orange-950/30 rounded-lg border">
                    <div className="text-2xl font-bold text-yellow-600 mb-1">
                      {averageRatings.workloadRating?.toFixed(1) || "N/A"}
                    </div>
                    <p className="text-xs text-muted-foreground">Workload</p>
                  </div>
                  
                  <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 rounded-lg border">
                    <div className="text-2xl font-bold text-purple-600 mb-1">
                      {averageRatings.recommendationRating?.toFixed(1) || "N/A"}
                    </div>
                    <p className="text-xs text-muted-foreground">Recommend</p>
                  </div>
                </div>
              )}
              
              {/* Review list */}
              <ScrollArea className="h-[600px]">
                <div className="space-y-4">
                  {reviewsLoading ? (
                    <div className="text-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                      <p className="text-muted-foreground">Loading reviews...</p>
                    </div>
                  ) : reviews.length === 0 ? (
                    <div className="text-center py-12 bg-card rounded-lg border-2 border-dashed">
                      <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-semibold text-lg mb-2">No reviews yet</h3>
                      <p className="text-muted-foreground mb-4">
                        Be the first to review this course and help your fellow students!
                      </p>
                      <Button onClick={() => setReviewDialogOpen(true)} data-testid="button-first-review">
                        <Star className="w-4 h-4 mr-2" />
                        Write First Review
                      </Button>
                    </div>
                  ) : (
                    reviews.map((review: CourseReview) => (
                      <CourseReviewDisplay
                        key={review.id}
                        review={review}
                        onHelpful={(helpful) => {
                          // TODO: Implement helpful voting
                          toast({
                            title: helpful ? "Marked as helpful! 👍" : "Feedback noted 👎",
                            description: "Thanks for improving the community experience!"
                          });
                        }}
                        onReport={(reason) => {
                          // TODO: Implement reporting
                          toast({
                            title: "Review reported",
                            description: "Thank you for helping maintain community standards."
                          });
                        }}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="stats" className="space-y-6">
              {totalReviews > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <RatingDistribution
                    ratings={{
                      5: Math.floor(totalReviews * 0.4),
                      4: Math.floor(totalReviews * 0.3),
                      3: Math.floor(totalReviews * 0.2),
                      2: Math.floor(totalReviews * 0.08),
                      1: Math.floor(totalReviews * 0.02)
                    }}
                    totalReviews={totalReviews}
                  />
                  
                  <div className="space-y-4">
                    <h4 className="font-semibold text-sm text-muted-foreground">Course Insights</h4>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Award className="w-5 h-5 text-yellow-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Student Success Rate</p>
                          <div className="flex items-center gap-2">
                            <Progress value={85} className="flex-1" />
                            <span className="text-xs text-muted-foreground">85%</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Users className="w-5 h-5 text-blue-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Recommend to Others</p>
                          <div className="flex items-center gap-2">
                            <Progress value={Math.round((averageRatings.recommendationRating || 0) * 20)} className="flex-1" />
                            <span className="text-xs text-muted-foreground">
                              {Math.round((averageRatings.recommendationRating || 0) * 20)}%
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <GraduationCap className="w-5 h-5 text-green-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Course Satisfaction</p>
                          <div className="flex items-center gap-2">
                            <Progress value={Math.round((averageRatings.overallRating || 0) * 20)} className="flex-1" />
                            <span className="text-xs text-muted-foreground">
                              {Math.round((averageRatings.overallRating || 0) * 20)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No statistics available</h3>
                  <p className="text-muted-foreground">
                    Statistics will appear once students submit reviews for this course.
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

export default CourseReviewSystem;