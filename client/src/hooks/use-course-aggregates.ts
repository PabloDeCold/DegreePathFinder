import { useQuery } from "@tanstack/react-query";

// Course aggregates data structure from backend
export interface CourseAggregates {
  courseId: string;
  avgRating: number;
  ratingCount: number;
  reviewCount: number;
  studyGroupCount: number;
  avgDifficulty: number;
}

// API response wrapper
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Hook to fetch course collaborative features aggregate data
 * Returns unified data for ratings, reviews, and study groups
 */
export function useCourseAggregates(courseId: string) {
  return useQuery<ApiResponse<CourseAggregates>, Error, CourseAggregates>({
    queryKey: ['/api/courses', courseId, 'aggregates'],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${courseId}/aggregates`);
      if (!response.ok) {
        throw new Error(`Failed to fetch course aggregates: ${response.status}`);
      }
      return response.json();
    },
    enabled: !!courseId,
    staleTime: 2 * 60 * 1000, // 2 minutes - collaborative data changes frequently
    select: (data: ApiResponse<CourseAggregates>) => data.data!,
  });
}