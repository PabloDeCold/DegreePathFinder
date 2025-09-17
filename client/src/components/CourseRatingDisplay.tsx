import React from "react";
import { Star, Loader2 } from "lucide-react";
import { useCourseAggregates } from "@/hooks/use-course-aggregates";

interface CourseRatingDisplayProps {
  courseId: string;
}

export const CourseRatingDisplay: React.FC<CourseRatingDisplayProps> = ({ courseId }) => {
  const { data: aggregates, isLoading } = useCourseAggregates(courseId);
  
  if (isLoading) {
    return (
      <div className="flex items-center gap-1">
        <Loader2 className="w-3 h-3 animate-spin" />
        <span className="text-xs text-muted-foreground">Loading...</span>
      </div>
    );
  }

  const rating = aggregates?.avgRating || 0;
  const reviewCount = aggregates?.reviewCount || 0;

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-3 h-3 ${
              star <= Math.round(rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
      <span className="text-xs text-muted-foreground ml-1">
        {rating > 0 ? rating.toFixed(1) : '—'} ({reviewCount})
      </span>
    </div>
  );
};