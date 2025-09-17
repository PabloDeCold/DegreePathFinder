import React from "react";
import { Star, GraduationCap, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useCourseAggregates } from "@/hooks/use-course-aggregates";

interface CourseInstructorPreviewProps {
  courseId: string;
}

export const CourseInstructorPreview: React.FC<CourseInstructorPreviewProps> = ({ courseId }) => {
  const { data: aggregates, isLoading } = useCourseAggregates(courseId);
  
  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 bg-muted rounded-full animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-3 bg-muted rounded w-2/3 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  // For now, show placeholder since instructor data is not part of course aggregates
  // Instructor ratings are handled by the InstructorRatingSystem component
  const instructorRating = 0;
  const ratingCount = 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12">
          <AvatarFallback className="bg-primary text-primary-foreground">
            <GraduationCap className="h-6 w-6" />
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="font-medium">
            Course Instructor
          </div>
          <div className="text-sm text-muted-foreground">View instructor tab for details</div>
          <div className="flex items-center gap-1 text-sm">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span>{instructorRating > 0 ? `${instructorRating}/5` : 'No ratings'}</span>
            {ratingCount > 0 && (
              <span className="text-muted-foreground">({ratingCount})</span>
            )}
          </div>
        </div>
      </div>
      
      <div className="text-sm text-muted-foreground">
        Click the "Instructor" tab to view detailed instructor information and ratings.
      </div>
    </div>
  );
};