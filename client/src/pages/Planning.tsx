import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useGamification } from "@/hooks/use-gamification";
import AchievementToast from "@/components/AchievementToast";
import Celebration from "@/components/Celebration";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { 
  Search, 
  Plus, 
  Calendar, 
  BookOpen, 
  GraduationCap,
  Clock,
  Users,
  Filter
} from "lucide-react";
import type { Course, StudentEnrollment } from "@shared/schema";
import CourseCard from "@/components/CourseCard";
import SemesterColumn from "@/components/SemesterColumn";

// Mock data - will be replaced with real API calls
const mockCourses: Course[] = [
  {
    id: "1",
    courseCode: "BUS101",
    title: "Introduction to Business",
    description: "Fundamental concepts of business operations",
    creditHours: 3,
    prerequisites: null,
    department: "Business",
    level: "undergraduate",
    isActive: 1
  },
  {
    id: "2", 
    courseCode: "ACCT201",
    title: "Financial Accounting",
    description: "Basic principles of financial accounting",
    creditHours: 3,
    prerequisites: null,
    department: "Accounting",
    level: "undergraduate",
    isActive: 1
  },
  {
    id: "3",
    courseCode: "FIN301",
    title: "Corporate Finance", 
    description: "Financial management and investment decisions",
    creditHours: 3,
    prerequisites: ["ACCT201"],
    department: "Finance",
    level: "undergraduate",
    isActive: 1
  },
  {
    id: "4",
    courseCode: "MKT301",
    title: "Marketing Principles",
    description: "Fundamentals of marketing strategy",
    creditHours: 3,
    prerequisites: null,
    department: "Marketing", 
    level: "undergraduate",
    isActive: 1
  },
  {
    id: "5",
    courseCode: "MGT401",
    title: "Strategic Management",
    description: "Business strategy and competitive analysis",
    creditHours: 3,
    prerequisites: ["BUS101", "FIN301"],
    department: "Management",
    level: "undergraduate",
    isActive: 1
  },
  {
    id: "6",
    courseCode: "ENG101",
    title: "College Writing",
    description: "Academic writing and communication skills",
    creditHours: 3,
    prerequisites: null,
    department: "English",
    level: "undergraduate", 
    isActive: 1
  },
  {
    id: "7",
    courseCode: "MATH201",
    title: "Business Statistics",
    description: "Statistical analysis for business decisions",
    creditHours: 3,
    prerequisites: null,
    department: "Mathematics",
    level: "undergraduate",
    isActive: 1
  },
  {
    id: "8",
    courseCode: "ECON201", 
    title: "Microeconomics",
    description: "Individual and firm economic behavior",
    creditHours: 3,
    prerequisites: null,
    department: "Economics",
    level: "undergraduate",
    isActive: 1
  }
];

interface PlannedCourse {
  course: Course;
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

export default function Planning() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [availableCourses] = useState<Course[]>(mockCourses);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [newAchievements, setNewAchievements] = useState<any[]>([]);

  // Mock student ID for API calls
  const mockStudentId = "fc376996-defd-419b-8260-1e7bc3db4749";

  // Use centralized gamification hook
  const { triggerPlanCreated } = useGamification({
    studentId: mockStudentId,
    onAchievementUnlocked: (achievements) => {
      setNewAchievements(achievements);
      setCelebrationActive(true);
    },
    onCelebration: () => {
      setCelebrationActive(true);
    }
  });

  const handleCelebration = () => {
    setCelebrationActive(true);
  };

  const handleCelebrationComplete = () => {
    setCelebrationActive(false);
    setNewAchievements([]);
  };
  
  // Initialize semester plans for 4-year degree
  const [semesterPlans, setSemesterPlans] = useState<SemesterPlan[]>([
    { id: "fall-2024", title: "Fall 2024", year: 2024, season: "Fall", courses: [], maxCredits: 18 },
    { id: "spring-2025", title: "Spring 2025", year: 2025, season: "Spring", courses: [], maxCredits: 18 },
    { id: "fall-2025", title: "Fall 2025", year: 2025, season: "Fall", courses: [], maxCredits: 18 },
    { id: "spring-2026", title: "Spring 2026", year: 2026, season: "Spring", courses: [], maxCredits: 18 },
    { id: "fall-2026", title: "Fall 2026", year: 2026, season: "Fall", courses: [], maxCredits: 18 },
    { id: "spring-2027", title: "Spring 2027", year: 2027, season: "Spring", courses: [], maxCredits: 18 },
    { id: "fall-2027", title: "Fall 2027", year: 2027, season: "Fall", courses: [], maxCredits: 18 },
    { id: "spring-2028", title: "Spring 2028", year: 2028, season: "Spring", courses: [], maxCredits: 18 },
  ]);

  // Enhanced sensors for mobile touch interaction
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Minimum distance before drag starts
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250, // Long press activation for mobile
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor)
  );

  // Get unique departments for filter
  const departments = Array.from(new Set(availableCourses.map(course => course.department))).sort();

  // Filter available courses
  const filteredCourses = availableCourses.filter(course => {
    const matchesSearch = 
      course.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDepartment = selectedDepartment === "all" || course.department === selectedDepartment;
    
    // Don't show courses that are already planned
    const isAlreadyPlanned = semesterPlans.some(semester => 
      semester.courses.some(planned => planned.course.id === course.id)
    );
    
    return matchesSearch && matchesDepartment && !isAlreadyPlanned;
  });

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    
    // Haptic feedback for mobile devices
    if ('vibrate' in navigator) {
      navigator.vibrate(100);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    
    // Haptic feedback for mobile devices
    if ('vibrate' in navigator) {
      navigator.vibrate(over ? 200 : 100); // Different feedback for success vs cancel
    }
    
    if (!over) return;
    
    const activeId = active.id as string;
    const overId = over.id as string;
    
    // Check if dropping on a semester
    const targetSemester = semesterPlans.find(semester => semester.id === overId);
    if (!targetSemester) return;
    
    // Find the course being dragged
    let draggedCourse: Course | null = null;
    let sourceSemesterId: string | null = null;
    
    // Check if dragging from available courses
    draggedCourse = availableCourses.find(course => course.id === activeId) || null;
    
    // Check if dragging from another semester
    if (!draggedCourse) {
      for (const semester of semesterPlans) {
        const plannedCourse = semester.courses.find(pc => pc.course.id === activeId);
        if (plannedCourse) {
          draggedCourse = plannedCourse.course;
          sourceSemesterId = semester.id;
          break;
        }
      }
    }
    
    if (!draggedCourse) return;
    
    // Calculate current credits in target semester
    const currentCredits = targetSemester.courses.reduce((sum, pc) => sum + pc.course.creditHours, 0);
    
    // Check if adding this course would exceed credit limit
    if (currentCredits + draggedCourse.creditHours > targetSemester.maxCredits) {
      // You could show a toast here instead
      console.log(`Cannot add course: would exceed ${targetSemester.maxCredits} credit limit`);
      return;
    }
    
    setSemesterPlans(prev => {
      const newPlans = [...prev];
      
      // Remove from source semester if moving between semesters
      if (sourceSemesterId) {
        const sourceIndex = newPlans.findIndex(s => s.id === sourceSemesterId);
        if (sourceIndex !== -1) {
          newPlans[sourceIndex] = {
            ...newPlans[sourceIndex],
            courses: newPlans[sourceIndex].courses.filter(pc => pc.course.id !== activeId)
          };
        }
      }
      
      // Add to target semester
      const targetIndex = newPlans.findIndex(s => s.id === overId);
      if (targetIndex !== -1) {
        const plannedCourse: PlannedCourse = {
          course: draggedCourse!,
          semester: targetSemester.title,
          year: targetSemester.year
        };
        
        newPlans[targetIndex] = {
          ...newPlans[targetIndex],
          courses: [...newPlans[targetIndex].courses, plannedCourse]
        };
      }
      
      return newPlans;
    });
  };

  const removeCourseFromPlan = (courseId: string, semesterId: string) => {
    setSemesterPlans(prev => {
      const newPlans = [...prev];
      const semesterIndex = newPlans.findIndex(s => s.id === semesterId);
      
      if (semesterIndex !== -1) {
        newPlans[semesterIndex] = {
          ...newPlans[semesterIndex],
          courses: newPlans[semesterIndex].courses.filter(pc => pc.course.id !== courseId)
        };
      }
      
      return newPlans;
    });
  };

  const totalPlannedCredits = semesterPlans.reduce(
    (total, semester) => total + semester.courses.reduce((sum, pc) => sum + pc.course.creditHours, 0),
    0
  );

  return (
    <div className="p-6 space-y-6 slide-up">
      {/* Header */}
      <div className="flex items-center justify-between slide-up">
        <div>
          <h1 className="text-3xl font-bold gradient-text" data-testid="heading-course-planning">
            Course Planning
          </h1>
          <p className="text-muted-foreground font-medium">
            Drag and drop courses to plan your academic journey
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="pulse-glow font-semibold" data-testid="badge-total-credits">
            {totalPlannedCredits} Credits Planned
          </Badge>
          <Button 
            variant="outline" 
            data-testid="button-save-plan"
            onClick={() => {
              // Trigger plan_created gamification event
              triggerPlanCreated({
                totalCredits: totalPlannedCredits,
                semestersPlanned: semesterPlans.filter(s => s.courses.length > 0).length
              });
            }}
            disabled={gamificationEventMutation.isPending || totalPlannedCredits === 0}
          >
            <Calendar className="h-4 w-4 mr-2" />
            {gamificationEventMutation.isPending ? "Saving..." : "Save Plan"}
          </Button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Available Courses Panel */}
          <div className="lg:col-span-1">
            <Card className="card-hover glass-effect h-[calc(100vh-200px)]" data-testid="card-available-courses">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 font-bold gradient-text">
                  <BookOpen className="h-5 w-5" />
                  Available Courses
                </CardTitle>
                
                {/* Search and Filter */}
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search courses..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 hover-elevate"
                      data-testid="input-search-courses"
                    />
                  </div>
                  
                  <select
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    className="w-full p-2 border rounded-md bg-background hover-elevate"
                    data-testid="select-department-filter"
                  >
                    <option value="all">All Departments</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
              </CardHeader>
              
              <CardContent className="p-0">
                <ScrollArea className="h-[calc(100vh-360px)]">
                  <div className="p-4 space-y-3">
                    <SortableContext items={filteredCourses.map(c => c.id)} strategy={verticalListSortingStrategy}>
                      {filteredCourses.map((course, index) => (
                        <div key={course.id} style={{animationDelay: `${index * 50}ms`}}>
                          <CourseCard course={course} isDraggable />
                        </div>
                      ))}
                    </SortableContext>
                    
                    {filteredCourses.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground" data-testid="text-no-available-courses">
                        <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No courses available</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Semester Planning Grid */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {semesterPlans.map((semester, index) => (
                <div key={semester.id} style={{animationDelay: `${index * 100}ms`}}>
                  <SemesterColumn 
                    semester={semester}
                    onRemoveCourse={removeCourseFromPlan}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeId ? (
            <div className="transform rotate-2 opacity-90">
              <CourseCard 
                course={availableCourses.find(c => c.id === activeId) || 
                       semesterPlans.flatMap(s => s.courses).find(pc => pc.course.id === activeId)?.course!} 
                isDraggable={false}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Achievement Toast for celebrations */}
      <AchievementToast
        achievements={newAchievements}
        onCelebrate={handleCelebration}
      />

      {/* Celebration effects */}
      <Celebration
        isActive={celebrationActive}
        onComplete={handleCelebrationComplete}
        intensity="medium"
      />
    </div>
  );
}