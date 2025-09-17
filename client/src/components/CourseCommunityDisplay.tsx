import React from "react";
import { Users, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useCourseAggregates } from "@/hooks/use-course-aggregates";

interface CourseCommunityDisplayProps {
  courseId: string;
}

export const CourseCommunityDisplay: React.FC<CourseCommunityDisplayProps> = ({ courseId }) => {
  const { data: aggregates, isLoading } = useCourseAggregates(courseId);
  
  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Loader2 className="w-3 h-3 animate-spin" />
      </div>
    );
  }

  const studyGroupCount = aggregates?.studyGroupCount || 0;
  const reviewCount = aggregates?.reviewCount || 0;

  return (
    <div className="flex items-center gap-2">
      <Badge variant="secondary" className="text-xs" data-testid={`badge-study-groups-${courseId}`}>
        <Users className="w-3 h-3 mr-1" />
        {studyGroupCount} Groups
      </Badge>
      <Badge variant="outline" className="text-xs" data-testid={`badge-reviews-${courseId}`}>
        {reviewCount} Reviews
      </Badge>
    </div>
  );
};