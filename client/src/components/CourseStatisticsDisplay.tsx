import React from "react";
import { BarChart3, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from "recharts";
import { useCourseAggregates } from "@/hooks/use-course-aggregates";

interface CourseStatisticsDisplayProps {
  courseId: string;
}

export const CourseStatisticsDisplay: React.FC<CourseStatisticsDisplayProps> = ({ courseId }) => {
  const { data: aggregates, isLoading } = useCourseAggregates(courseId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading statistics...</span>
      </div>
    );
  }

  if (!aggregates) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No statistics available for this course yet.</p>
      </div>
    );
  }

  // Since grade distribution isn't available in CourseAggregates, create a placeholder
  const chartData = [
    { name: 'A', value: 0, fill: 'hsl(var(--chart-1))' },
    { name: 'B', value: 0, fill: 'hsl(var(--chart-2))' },
    { name: 'C', value: 0, fill: 'hsl(var(--chart-3))' },
    { name: 'D', value: 0, fill: 'hsl(var(--chart-4))' },
    { name: 'F', value: 0, fill: 'hsl(var(--chart-5))' }
  ];
  
  return (
    <div className="space-y-6">
      {/* Key Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary" data-testid={`text-average-rating-${courseId}`}>
              {aggregates.avgRating ? aggregates.avgRating.toFixed(1) : 'N/A'}
            </div>
            <div className="text-sm text-muted-foreground">Average Rating</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary" data-testid={`text-rating-count-${courseId}`}>
              {aggregates.ratingCount || 'N/A'}
            </div>
            <div className="text-sm text-muted-foreground">Total Ratings</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary" data-testid={`text-difficulty-${courseId}`}>
              {aggregates.avgDifficulty ? `${aggregates.avgDifficulty.toFixed(1)}/5` : 'N/A'}
            </div>
            <div className="text-sm text-muted-foreground">Difficulty</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary" data-testid={`text-study-groups-${courseId}`}>
              {aggregates.studyGroupCount || 'N/A'}
            </div>
            <div className="text-sm text-muted-foreground">Study Groups</div>
          </CardContent>
        </Card>
      </div>
      
      {/* Course Metrics Chart */}
      {aggregates.ratingCount > 0 && (
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Course Metrics Overview
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-64">
                <ChartContainer
                  config={{
                    value: { label: "Count", color: "hsl(var(--chart-1))" }
                  }}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'Ratings', value: aggregates.ratingCount, fill: 'hsl(var(--chart-1))' },
                      { name: 'Reviews', value: aggregates.reviewCount, fill: 'hsl(var(--chart-2))' },
                      { name: 'Study Groups', value: aggregates.studyGroupCount, fill: 'hsl(var(--chart-3))' },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="value" fill="hsl(var(--chart-1))" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
              <div className="h-64 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary mb-2">
                    {aggregates.avgRating ? aggregates.avgRating.toFixed(1) : '0.0'}
                  </div>
                  <div className="text-sm text-muted-foreground mb-4">Average Course Rating</div>
                  <div className="text-2xl font-semibold text-primary">
                    {aggregates.avgDifficulty ? aggregates.avgDifficulty.toFixed(1) : '0.0'}/5
                  </div>
                  <div className="text-xs text-muted-foreground">Difficulty Level</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};