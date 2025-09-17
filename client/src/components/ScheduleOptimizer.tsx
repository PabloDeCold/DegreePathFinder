import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  Target,
  Zap,
  Settings,
  TrendingUp,
  Users,
  BookOpen,
  RefreshCw,
  Download,
  Share2,
  Eye,
  X
} from "lucide-react";
import type {
  ScheduleOptimizationRequest,
  ScheduleOptimizationResult,
  StudentSchedule,
  ScheduleConflict,
  AcademicPlanningPreferences
} from "@shared/schema";

interface ScheduleOptimizerProps {
  studentId: string;
  academicTerm: string;
  courseIds: string[];
  onScheduleSelected?: (schedule: StudentSchedule) => void;
  className?: string;
}

interface OptimizationSettings {
  maxCreditHours: number;
  allowConflicts: boolean;
  prioritizeBalance: boolean;
  includeOnline: boolean;
  preferredStartTime: string;
  preferredEndTime: string;
  maxDailyHours: number;
  breakBetweenClasses: number;
}

export default function ScheduleOptimizer({
  studentId,
  academicTerm,
  courseIds,
  onScheduleSelected,
  className = ""
}: ScheduleOptimizerProps) {
  const [optimizationSettings, setOptimizationSettings] = useState<OptimizationSettings>({
    maxCreditHours: 18,
    allowConflicts: false,
    prioritizeBalance: true,
    includeOnline: true,
    preferredStartTime: "08:00",
    preferredEndTime: "18:00",
    maxDailyHours: 8,
    breakBetweenClasses: 15
  });

  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(null);
  const [showConflicts, setShowConflicts] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<ScheduleOptimizationResult | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch student planning preferences
  const { data: preferences } = useQuery<{ success: boolean; preferences: AcademicPlanningPreferences }>({
    queryKey: ['/api/planning/preferences', studentId],
    enabled: !!studentId,
  });

  // Update settings when preferences are loaded
  useEffect(() => {
    if (preferences?.preferences) {
      const prefs = preferences.preferences;
      setOptimizationSettings(prev => ({
        ...prev,
        maxCreditHours: Number(prefs.maxCreditHours) || 18,
        preferredStartTime: prefs.preferredStartTime || "08:00",
        preferredEndTime: prefs.preferredEndTime || "18:00",
        maxDailyHours: Number(prefs.maxDailyHours) || 8,
        breakBetweenClasses: prefs.breakBetweenClasses || 15
      }));
    }
  }, [preferences]);

  // Schedule optimization mutation
  const optimizeScheduleMutation = useMutation({
    mutationFn: async (request: ScheduleOptimizationRequest) => {
      const response = await apiRequest('POST', '/api/planning/schedules/optimize', request);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to optimize schedule');
      }
      return response.json() as Promise<{ success: boolean } & ScheduleOptimizationResult>;
    },
    onSuccess: (result) => {
      setOptimizationResult(result);
      if (result.schedules && result.schedules.length > 0) {
        setSelectedScheduleId(result.bestScheduleId);
        toast({
          title: "Schedule Optimized!",
          description: `Generated ${result.schedules.length} optimized schedule${result.schedules.length > 1 ? 's' : ''}. Processing time: ${result.optimizationMetrics?.processingTimeMs || 0}ms.`,
        });
      }
    },
    onError: (error) => {
      console.error('Schedule optimization failed:', error);
      toast({
        title: "Optimization Failed",
        description: error.message || "Failed to optimize schedule. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Fetch conflicts for selected schedule
  const { data: conflictsData } = useQuery<{ success: boolean; conflicts: ScheduleConflict[] }>({
    queryKey: ['/api/planning/schedules', selectedScheduleId, 'conflicts'],
    enabled: !!selectedScheduleId && showConflicts,
  });

  const handleOptimizeSchedule = () => {
    if (!courseIds || courseIds.length === 0) {
      toast({
        title: "No Courses Selected",
        description: "Please select courses to include in the schedule optimization.",
        variant: "destructive",
      });
      return;
    }

    const request: ScheduleOptimizationRequest = {
      studentId,
      academicTerm,
      courseIds,
      preferences: {
        preferredStartTime: optimizationSettings.preferredStartTime,
        preferredEndTime: optimizationSettings.preferredEndTime,
        maxDailyHours: optimizationSettings.maxDailyHours,
        breakBetweenClasses: optimizationSettings.breakBetweenClasses,
        maxCreditHours: optimizationSettings.maxCreditHours,
        preferredWorkload: "moderate"
      },
      constraints: {
        maxCreditHours: optimizationSettings.maxCreditHours,
        allowConflicts: optimizationSettings.allowConflicts,
        prioritizeBalance: optimizationSettings.prioritizeBalance,
        includeOnline: optimizationSettings.includeOnline
      }
    };

    optimizeScheduleMutation.mutate(request);
  };

  const selectedSchedule = optimizationResult?.schedules?.find(s => s.id === selectedScheduleId);
  const conflicts = conflictsData?.conflicts || [];

  const getConflictSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'warning';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  const getWorkloadColor = (score: number) => {
    if (score >= 8) return 'text-red-500';
    if (score >= 6) return 'text-yellow-500';
    return 'text-green-500';
  };

  return (
    <div className={`space-y-6 ${className}`} data-testid="schedule-optimizer">
      {/* Optimization Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Optimization Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Credit Hours */}
            <div className="space-y-2">
              <Label>Max Credit Hours</Label>
              <div className="space-y-2">
                <Slider
                  value={[optimizationSettings.maxCreditHours]}
                  onValueChange={(value) => setOptimizationSettings(prev => ({ ...prev, maxCreditHours: value[0] }))}
                  max={21}
                  min={12}
                  step={1}
                  className="w-full"
                  data-testid="slider-max-credits"
                />
                <div className="text-sm text-muted-foreground text-center">
                  {optimizationSettings.maxCreditHours} credits
                </div>
              </div>
            </div>

            {/* Time Preferences */}
            <div className="space-y-2">
              <Label>Preferred Time Window</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="time"
                  value={optimizationSettings.preferredStartTime}
                  onChange={(e) => setOptimizationSettings(prev => ({ ...prev, preferredStartTime: e.target.value }))}
                  data-testid="input-start-time"
                />
                <Input
                  type="time"
                  value={optimizationSettings.preferredEndTime}
                  onChange={(e) => setOptimizationSettings(prev => ({ ...prev, preferredEndTime: e.target.value }))}
                  data-testid="input-end-time"
                />
              </div>
            </div>

            {/* Daily Hours */}
            <div className="space-y-2">
              <Label>Max Daily Hours</Label>
              <div className="space-y-2">
                <Slider
                  value={[optimizationSettings.maxDailyHours]}
                  onValueChange={(value) => setOptimizationSettings(prev => ({ ...prev, maxDailyHours: value[0] }))}
                  max={12}
                  min={4}
                  step={1}
                  className="w-full"
                  data-testid="slider-daily-hours"
                />
                <div className="text-sm text-muted-foreground text-center">
                  {optimizationSettings.maxDailyHours} hours
                </div>
              </div>
            </div>
          </div>

          {/* Advanced Options */}
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="allow-conflicts"
                checked={optimizationSettings.allowConflicts}
                onCheckedChange={(checked) => setOptimizationSettings(prev => ({ ...prev, allowConflicts: checked }))}
                data-testid="switch-allow-conflicts"
              />
              <Label htmlFor="allow-conflicts">Allow minor conflicts</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="prioritize-balance"
                checked={optimizationSettings.prioritizeBalance}
                onCheckedChange={(checked) => setOptimizationSettings(prev => ({ ...prev, prioritizeBalance: checked }))}
                data-testid="switch-prioritize-balance"
              />
              <Label htmlFor="prioritize-balance">Prioritize workload balance</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="include-online"
                checked={optimizationSettings.includeOnline}
                onCheckedChange={(checked) => setOptimizationSettings(prev => ({ ...prev, includeOnline: checked }))}
                data-testid="switch-include-online"
              />
              <Label htmlFor="include-online">Include online courses</Label>
            </div>
          </div>

          {/* Optimize Button */}
          <div className="flex justify-center">
            <Button
              onClick={handleOptimizeSchedule}
              disabled={optimizeScheduleMutation.isPending || !courseIds?.length}
              size="lg"
              className="hover-elevate"
              data-testid="button-optimize-schedule"
            >
              {optimizeScheduleMutation.isPending ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Optimizing...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 mr-2" />
                  Optimize Schedule
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Optimization Results */}
      {optimizationResult && (
        <div className="space-y-4">
          {/* Schedule Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Optimized Schedules ({optimizationResult.schedules?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {optimizationResult.schedules?.map((schedule) => (
                  <Card
                    key={schedule.id}
                    className={`cursor-pointer hover-elevate transition-all duration-200 ${
                      selectedScheduleId === schedule.id ? 'ring-2 ring-primary bg-primary/5' : ''
                    }`}
                    onClick={() => setSelectedScheduleId(schedule.id)}
                    data-testid={`schedule-option-${schedule.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{schedule.name}</h4>
                          {schedule.id === optimizationResult.bestScheduleId && (
                            <Badge variant="default" className="text-xs">Best</Badge>
                          )}
                        </div>
                        
                        <div className="space-y-1 text-sm text-muted-foreground">
                          <div className="flex justify-between">
                            <span>Credits:</span>
                            <span className="font-medium">{schedule.totalCredits}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Conflicts:</span>
                            <span className={`font-medium ${schedule.conflictCount > 0 ? 'text-red-500' : 'text-green-500'}`}>
                              {schedule.conflictCount}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Workload:</span>
                            <span className={`font-medium ${getWorkloadColor(schedule.workloadScore)}`}>
                              {schedule.workloadScore?.toFixed(1) || 'N/A'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Balance:</span>
                            <span className="font-medium">{schedule.balanceScore?.toFixed(1) || 'N/A'}</span>
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>Feasibility Score</span>
                            <span>{schedule.feasibilityScore?.toFixed(0) || 0}%</span>
                          </div>
                          <Progress value={schedule.feasibilityScore || 0} className="h-1" />
                        </div>
                        
                        {schedule.recommendations && schedule.recommendations.length > 0 && (
                          <div className="text-xs text-muted-foreground">
                            <span className="font-medium">Tip:</span> {schedule.recommendations[0]}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Selected Schedule Details */}
          {selectedSchedule && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    {selectedSchedule.name} - Details
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowConflicts(!showConflicts)}
                      data-testid="button-toggle-conflicts"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      {showConflicts ? 'Hide' : 'Show'} Conflicts
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onScheduleSelected?.(selectedSchedule)}
                      data-testid="button-select-schedule"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Select Schedule
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="overview" className="space-y-4">
                  <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="timeline">Timeline</TabsTrigger>
                    <TabsTrigger value="analysis">Analysis</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="overview" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-center">
                            <Clock className="w-8 h-8 mx-auto mb-2 text-primary" />
                            <div className="text-2xl font-bold">{selectedSchedule.totalCredits}</div>
                            <div className="text-sm text-muted-foreground">Total Credits</div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-center">
                            <TrendingUp className="w-8 h-8 mx-auto mb-2 text-primary" />
                            <div className="text-2xl font-bold">{selectedSchedule.workloadScore?.toFixed(1) || 'N/A'}</div>
                            <div className="text-sm text-muted-foreground">Workload Score</div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-center">
                            <Target className="w-8 h-8 mx-auto mb-2 text-primary" />
                            <div className="text-2xl font-bold">{selectedSchedule.feasibilityScore?.toFixed(0) || 0}%</div>
                            <div className="text-sm text-muted-foreground">Feasibility</div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                    
                    {selectedSchedule.recommendations && selectedSchedule.recommendations.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium">Recommendations:</h4>
                        <div className="space-y-1">
                          {selectedSchedule.recommendations.map((rec, index) => (
                            <Alert key={index}>
                              <AlertTriangle className="h-4 w-4" />
                              <AlertDescription>{rec}</AlertDescription>
                            </Alert>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="timeline" className="space-y-4">
                    <div className="space-y-4">
                      {selectedSchedule.timeSlots?.map((slot, index) => (
                        <Card key={index}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium">{slot.dayOfWeek}</div>
                                <div className="text-sm text-muted-foreground">
                                  {slot.startTime} - {slot.endTime}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-medium">{slot.location || 'TBD'}</div>
                                <Badge variant="outline" className="text-xs">
                                  {slot.sessionType}
                                </Badge>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="analysis" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Balance Analysis</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Time Distribution</span>
                              <span>{selectedSchedule.balanceScore?.toFixed(1) || 'N/A'}/10</span>
                            </div>
                            <Progress value={(selectedSchedule.balanceScore || 0) * 10} className="h-2" />
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Workload Analysis</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Intensity Level</span>
                              <span className={getWorkloadColor(selectedSchedule.workloadScore || 0)}>
                                {selectedSchedule.workloadScore?.toFixed(1) || 'N/A'}/10
                              </span>
                            </div>
                            <Progress 
                              value={(selectedSchedule.workloadScore || 0) * 10} 
                              className="h-2"
                            />
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}

          {/* Conflicts Display */}
          {showConflicts && conflicts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                  Schedule Conflicts ({conflicts.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {conflicts.map((conflict) => (
                    <Alert key={conflict.id} variant={getConflictSeverityColor(conflict.severity) as any}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="space-y-1">
                          <div className="font-medium">{conflict.title}</div>
                          <div className="text-sm">{conflict.description}</div>
                          {conflict.suggestedResolution && (
                            <div className="text-sm font-medium">
                              Suggestion: {conflict.suggestedResolution}
                            </div>
                          )}
                        </div>
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}