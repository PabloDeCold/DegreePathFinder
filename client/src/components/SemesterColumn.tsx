import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Calendar, Plus, AlertTriangle, CheckCircle } from "lucide-react";
import CourseCard from "./CourseCard";

interface PlannedCourse {
  course: {
    id: string;
    courseCode: string;
    title: string;
    description: string;
    creditHours: number;
    prerequisites: string[] | null;
    department: string;
    level: string;
    isActive: number;
  };
  semester: string;
  year: number;
}

interface SemesterPlan {
  id: string;
  title: string;
  year: number;
  season: string;
  courses: PlannedCourse[];
  maxCredits: number;
}

interface SemesterColumnProps {
  semester: SemesterPlan;
  onRemoveCourse: (courseId: string, semesterId: string) => void;
}

export default function SemesterColumn({ semester, onRemoveCourse }: SemesterColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: semester.id,
  });

  const currentCredits = semester.courses.reduce((sum, pc) => sum + pc.course.creditHours, 0);
  const isOverloaded = currentCredits > semester.maxCredits;
  const isNearLimit = currentCredits > semester.maxCredits * 0.8;

  const getSeasonIcon = (season: string) => {
    return <Calendar className="h-4 w-4" />;
  };

  const getSeasonColor = (season: string) => {
    const colors: Record<string, string> = {
      'Fall': 'from-orange-500 to-red-500',
      'Spring': 'from-green-500 to-blue-500',
      'Summer': 'from-yellow-500 to-orange-500',
      'Winter': 'from-blue-500 to-purple-500',
    };
    return colors[season] || 'from-gray-500 to-gray-600';
  };

  return (
    <Card 
      ref={setNodeRef}
      className={`
        card-hover transition-all duration-200 h-[400px] flex flex-col
        ${isOver ? 'ring-2 ring-primary/50 shadow-lg bg-primary/5' : ''}
        ${isOverloaded ? 'border-destructive/50' : ''}
      `}
      data-testid={`semester-column-${semester.id}`}
    >
      {/* Header */}
      <CardHeader className="pb-3 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getSeasonIcon(semester.season)}
            <CardTitle className={`text-lg font-bold bg-gradient-to-r ${getSeasonColor(semester.season)} bg-clip-text text-transparent`}>
              {semester.title}
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge 
              variant={isOverloaded ? "destructive" : isNearLimit ? "secondary" : "outline"}
              className={`font-semibold ${isOverloaded ? 'pulse-glow' : ''}`}
              data-testid={`badge-credits-${semester.id}`}
            >
              {currentCredits}/{semester.maxCredits}
            </Badge>
          </div>
        </div>
        
        {/* Credit Status */}
        <div className="flex items-center gap-2 text-sm">
          {isOverloaded ? (
            <div className="flex items-center gap-1 text-destructive">
              <AlertTriangle className="h-3 w-3" />
              <span className="font-medium">Overloaded</span>
            </div>
          ) : currentCredits > 0 ? (
            <div className="flex items-center gap-1 text-green-600">
              <CheckCircle className="h-3 w-3" />
              <span className="font-medium">{currentCredits} credits planned</span>
            </div>
          ) : (
            <span className="text-muted-foreground">No courses planned</span>
          )}
        </div>
      </CardHeader>

      {/* Drop Zone */}
      <CardContent className="flex-1 flex flex-col p-3 overflow-hidden">
        <div 
          className={`
            flex-1 rounded-lg border-2 border-dashed p-3 transition-all duration-200 overflow-y-auto
            ${isOver ? 'border-primary bg-primary/5' : 'border-border/50'}
            ${semester.courses.length === 0 ? 'flex items-center justify-center' : ''}
          `}
        >
          {semester.courses.length === 0 ? (
            <div className="text-center text-muted-foreground">
              <Plus className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-medium">Drop courses here</p>
              <p className="text-xs mt-1">or click to add</p>
            </div>
          ) : (
            <SortableContext 
              items={semester.courses.map(pc => pc.course.id)} 
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {semester.courses.map((plannedCourse, index) => (
                  <div 
                    key={plannedCourse.course.id}
                    style={{animationDelay: `${index * 50}ms`}}
                  >
                    <CourseCard
                      course={plannedCourse.course}
                      isDraggable={true}
                      showRemove={true}
                      onRemove={() => onRemoveCourse(plannedCourse.course.id, semester.id)}
                    />
                  </div>
                ))}
              </div>
            </SortableContext>
          )}
        </div>
      </CardContent>
    </Card>
  );
}