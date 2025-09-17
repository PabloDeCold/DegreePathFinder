import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Clock, BookOpen, Users, X, RefreshCw, Info } from "lucide-react";
import type { Course, CreditSystem } from "@shared/schema";
import { formatCredits, getConversionInfo } from "@shared/creditConversion";

interface CourseCardProps {
  course: Course & {
    convertedCreditValue?: number;
    conversionInfo?: any;
  };
  isDraggable?: boolean;
  onRemove?: () => void;
  showRemove?: boolean;
  showConversions?: boolean;
  preferredCreditSystem?: CreditSystem;
}

export default function CourseCard({ 
  course, 
  isDraggable = true, 
  onRemove, 
  showRemove = false, 
  showConversions = false,
  preferredCreditSystem = "credit_hours"
}: CourseCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: course.id,
    disabled: !isDraggable,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getDepartmentColor = (department: string) => {
    const colors: Record<string, string> = {
      'Business': 'bg-purple-500/20 text-purple-700 border-purple-200',
      'Accounting': 'bg-green-500/20 text-green-700 border-green-200',
      'Finance': 'bg-blue-500/20 text-blue-700 border-blue-200',
      'Marketing': 'bg-pink-500/20 text-pink-700 border-pink-200',
      'Management': 'bg-orange-500/20 text-orange-700 border-orange-200',
      'English': 'bg-indigo-500/20 text-indigo-700 border-indigo-200',
      'Mathematics': 'bg-red-500/20 text-red-700 border-red-200',
      'Economics': 'bg-yellow-500/20 text-yellow-700 border-yellow-200',
    };
    return colors[department] || 'bg-gray-500/20 text-gray-700 border-gray-200';
  };

  const getLevelIcon = (level: string) => {
    return level === 'graduate' ? <Users className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />;
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`
        card-hover cursor-grab active:cursor-grabbing transition-all duration-200
        ${isDragging ? 'opacity-50 shadow-2xl scale-105' : ''}
        ${isDraggable ? 'hover:shadow-lg' : ''}
      `}
      data-testid={`course-card-${course.courseCode}`}
      {...attributes}
      {...listeners}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          {/* Drag Handle */}
          {isDraggable && (
            <div className="flex-shrink-0 mt-1">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </div>
          )}
          
          {/* Course Content */}
          <div className="flex-1 min-w-0">
            {/* Course Code and Title */}
            <div className="flex items-center justify-between mb-2 min-w-0 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-bold text-sm gradient-text truncate" data-testid={`text-course-code-${course.courseCode}`}>
                  {course.courseCode}
                </h3>
                {getLevelIcon(course.level)}
              </div>
              {showRemove && onRemove && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove();
                  }}
                  data-testid={`button-remove-${course.courseCode}`}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
            
            <h4 className="font-medium text-sm text-foreground mb-2 leading-tight break-words [overflow-wrap:anywhere] min-w-0 max-w-full" data-testid={`text-course-title-${course.courseCode}`}>
              {course.title}
            </h4>
            
            {/* Course Details with Credit System Support */}
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {course.creditSystem && course.creditValue ? (
                    <span data-testid={`text-credit-value-${course.courseCode}`}>
                      {formatCredits(Number(course.creditValue), course.creditSystem as any)}
                    </span>
                  ) : (
                    <span data-testid={`text-credit-hours-${course.courseCode}`}>
                      {course.creditHours} credit hours
                    </span>
                  )}
                </div>
                
                {/* Credit Conversion Info */}
                {showConversions && course.convertedCreditValue && course.conversionInfo && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                          <RefreshCw className="h-3 w-3" />
                          <span className="font-medium">
                            {formatCredits(course.convertedCreditValue, preferredCreditSystem)}
                          </span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-xs">
                        <div className="space-y-1">
                          <p className="font-medium">Credit Conversion</p>
                          <p>Original: {course.conversionInfo.original}</p>
                          <p>Converted: {course.conversionInfo.converted}</p>
                          <p className="text-xs text-muted-foreground">
                            {course.conversionInfo.conversionNote}
                          </p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
                
                {/* Credit System Badge */}
                {course.creditSystem && course.creditSystem !== "credit_hours" && (
                  <Badge variant="outline" className="text-sm px-2 py-1">
                    {course.creditSystem === "units" ? "Units" : "Credits"}
                  </Badge>
                )}
              </div>
            </div>
            
            {/* Department Badge and Level */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge 
                  variant="outline" 
                  className={`text-sm font-medium ${getDepartmentColor(course.department)}`}
                  data-testid={`badge-department-${course.courseCode}`}
                >
                  {course.department}
                </Badge>
                
                {course.level === 'graduate' && (
                  <Badge variant="secondary" className="text-sm">
                    Graduate
                  </Badge>
                )}
              </div>
              
              {/* Conversion Indicator */}
              {showConversions && course.convertedCreditValue && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                        <Info className="h-3 w-3" />
                        <span className="text-sm font-medium">Converted</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="max-w-xs">
                      <p className="text-xs">
                        This course value has been converted to your preferred credit system
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
            
            {/* Prerequisites */}
            {course.prerequisites && course.prerequisites.length > 0 && (
              <div className="mt-3 pt-3 border-t border-border/50">
                <div className="text-sm">
                  <span className="font-medium text-foreground mb-1 block">Prerequisites:</span>
                  <div className="flex flex-wrap gap-1">
                    {course.prerequisites.map((prereq, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs px-2 py-1 max-w-full break-words [overflow-wrap:anywhere]">
                        {prereq}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}