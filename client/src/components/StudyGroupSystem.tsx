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
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Users,
  Plus,
  Search,
  Calendar,
  MapPin,
  Clock,
  BookOpen,
  Star,
  Crown,
  Target,
  Zap,
  Coffee,
  Brain,
  Heart,
  Trophy,
  Shield,
  Sparkles,
  Activity,
  TrendingUp,
  MessageSquare,
  Video,
  Mic,
  Settings,
  Filter,
  ChevronDown,
  ChevronRight,
  MoreVertical,
  Edit,
  Trash,
  UserPlus,
  UserMinus,
  Mail,
  Phone,
  ExternalLink,
  Loader2,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info
} from "lucide-react";
import type { StudyGroup, StudyGroupMember, StudySession, Course, InsertStudyGroup, InsertStudyGroupMember, InsertStudySession } from "@shared/schema";

// Gaming-style achievement badges for study groups
interface AchievementBadgeProps {
  type: string;
  count: number;
  threshold: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  title: string;
}

const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  type,
  count,
  threshold,
  icon: Icon,
  color,
  title
}) => {
  const progress = Math.min((count / threshold) * 100, 100);
  const isUnlocked = count >= threshold;
  
  return (
    <div className={`p-3 rounded-lg border-2 transition-all duration-300 ${
      isUnlocked 
        ? `bg-gradient-to-br ${color} border-opacity-50 hover:scale-105` 
        : 'bg-muted border-muted-foreground/20 opacity-60'
    }`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${isUnlocked ? 'text-white' : 'text-muted-foreground'}`} />
        <span className={`text-xs font-semibold ${isUnlocked ? 'text-white' : 'text-muted-foreground'}`}>
          {title}
        </span>
      </div>
      
      <div className="space-y-1">
        <Progress value={progress} className="h-1" />
        <p className={`text-xs ${isUnlocked ? 'text-white/80' : 'text-muted-foreground'}`}>
          {count}/{threshold}
        </p>
      </div>
    </div>
  );
};

// Study group card component with gaming-style design
interface StudyGroupCardProps {
  group: StudyGroup & { memberCount: number; hasOpenSpots: boolean; isMember: boolean };
  course?: Course;
  onJoin?: () => void;
  onLeave?: () => void;
  onViewDetails?: () => void;
  canEdit?: boolean;
  onEdit?: () => void;
}

const StudyGroupCard: React.FC<StudyGroupCardProps> = ({
  group,
  course,
  onJoin,
  onLeave,
  onViewDetails,
  canEdit,
  onEdit
}) => {
  const getGroupTypeColor = (type: string) => {
    switch (type) {
      case 'study': return 'from-blue-500 to-cyan-500';
      case 'project': return 'from-green-500 to-emerald-500';
      case 'exam_prep': return 'from-orange-500 to-red-500';
      case 'tutoring': return 'from-purple-500 to-pink-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  const getGroupTypeIcon = (type: string) => {
    switch (type) {
      case 'study': return BookOpen;
      case 'project': return Target;
      case 'exam_prep': return Zap;
      case 'tutoring': return Heart;
      default: return Users;
    }
  };

  const GroupIcon = getGroupTypeIcon(group.groupType);
  const groupColor = getGroupTypeColor(group.groupType);

  return (
    <Card className="hover-elevate transition-all duration-300 border-2 border-primary/10 overflow-hidden">
      <div className={`h-2 bg-gradient-to-r ${groupColor}`} />
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-gradient-to-r ${groupColor} bg-opacity-10`}>
              <GroupIcon className="w-5 h-5 text-white" />
            </div>
            
            <div>
              <CardTitle className="text-base font-bold">{group.name}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {group.groupType.replace('_', ' ')}
                </Badge>
                
                {!group.isPublic && (
                  <Badge variant="outline" className="text-xs">
                    <Shield className="w-3 h-3 mr-1" />
                    Private
                  </Badge>
                )}
                
                {group.hasOpenSpots ? (
                  <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Open
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-xs text-orange-600 dark:text-orange-400">
                    <XCircle className="w-3 h-3 mr-1" />
                    Full
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            {canEdit && (
              <Button variant="ghost" size="sm" onClick={onEdit}>
                <Edit className="w-4 h-4" />
              </Button>
            )}
            
            <Button variant="ghost" size="sm" onClick={onViewDetails}>
              <MoreVertical className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Group description */}
        {group.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {group.description}
          </p>
        )}
        
        {/* Group stats */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              {group.memberCount}/{group.maxMembers}
            </span>
            
            {group.meetingSchedule && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {group.meetingSchedule}
              </span>
            )}
            
            {group.preferredLocation && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {group.preferredLocation}
              </span>
            )}
          </div>
        </div>
        
        {/* Study preferences tags */}
        {group.studyPreferences && (
          <div className="flex flex-wrap gap-1">
            {group.studyPreferences.split(',').slice(0, 3).map((pref, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {pref.trim()}
              </Badge>
            ))}
            {group.studyPreferences.split(',').length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{group.studyPreferences.split(',').length - 3} more
              </Badge>
            )}
          </div>
        )}
        
        {/* Action buttons */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onViewDetails}
            className="flex-1"
            data-testid={`button-view-${group.id}`}
          >
            <Info className="w-4 h-4 mr-2" />
            View Details
          </Button>
          
          {group.isMember ? (
            <Button
              variant="outline"
              size="sm"
              onClick={onLeave}
              className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
              data-testid={`button-leave-${group.id}`}
            >
              <UserMinus className="w-4 h-4 mr-2" />
              Leave
            </Button>
          ) : group.hasOpenSpots ? (
            <Button
              size="sm"
              onClick={onJoin}
              className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white"
              data-testid={`button-join-${group.id}`}
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Join
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              disabled
              data-testid={`button-full-${group.id}`}
            >
              <XCircle className="w-4 h-4 mr-2" />
              Full
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// Study group creation form
interface StudyGroupFormProps {
  courseId: string;
  onSubmit: (group: Partial<InsertStudyGroup>) => void;
  isSubmitting?: boolean;
  initialData?: Partial<StudyGroup>;
  mode?: 'create' | 'edit';
}

const StudyGroupForm: React.FC<StudyGroupFormProps> = ({
  courseId,
  onSubmit,
  isSubmitting = false,
  initialData,
  mode = 'create'
}) => {
  const [formData, setFormData] = useState<Partial<InsertStudyGroup>>({
    courseId,
    name: "",
    description: "",
    groupType: "study",
    maxMembers: 5,
    isPublic: true,
    meetingSchedule: "",
    preferredLocation: "",
    studyPreferences: "",
    skillLevel: "mixed",
    ...initialData
  });
  
  const studyPreferenceOptions = [
    "Library Study", "Online Meetings", "Coffee Shops", "Campus Study Rooms",
    "Morning Sessions", "Evening Sessions", "Weekend Study", "Quick Reviews",
    "Deep Dive Sessions", "Practice Problems", "Group Projects", "Exam Prep",
    "Note Sharing", "Peer Teaching", "Silent Study", "Discussion Based"
  ];
  
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>(
    initialData?.studyPreferences?.split(', ') || []
  );
  
  const isFormValid = () => {
    return formData.name && 
           formData.groupType && 
           formData.maxMembers && 
           formData.maxMembers > 0 && 
           formData.maxMembers <= 20;
  };
  
  const handleSubmit = () => {
    const submitData = {
      ...formData,
      studyPreferences: selectedPreferences.join(', ')
    };
    onSubmit(submitData);
  };
  
  return (
    <div className="space-y-6">
      {/* Basic group info */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="group-name" className="font-semibold">Group Name</Label>
          <Input
            id="group-name"
            placeholder="e.g., CS101 Study Squad, Math Wizards, Project Team Alpha"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            data-testid="input-group-name"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="description" className="font-semibold">Description</Label>
          <Textarea
            id="description"
            placeholder="Describe your study group's goals, meeting style, and what new members can expect..."
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="min-h-[80px]"
            data-testid="textarea-description"
          />
        </div>
      </div>
      
      {/* Group settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="group-type" className="font-medium">Group Type</Label>
          <Select 
            value={formData.groupType} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, groupType: value as any }))}
          >
            <SelectTrigger data-testid="select-group-type">
              <SelectValue placeholder="Select group type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="study">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Study Group
                </div>
              </SelectItem>
              <SelectItem value="project">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  Project Team
                </div>
              </SelectItem>
              <SelectItem value="exam_prep">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Exam Prep
                </div>
              </SelectItem>
              <SelectItem value="tutoring">
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  Peer Tutoring
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="max-members" className="font-medium">Max Members</Label>
          <Select 
            value={formData.maxMembers?.toString()} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, maxMembers: parseInt(value) }))}
          >
            <SelectTrigger data-testid="select-max-members">
              <SelectValue placeholder="Select max size" />
            </SelectTrigger>
            <SelectContent>
              {[3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map(size => (
                <SelectItem key={size} value={size.toString()}>
                  {size} members
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="skill-level" className="font-medium">Skill Level</Label>
          <Select 
            value={formData.skillLevel} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, skillLevel: value }))}
          >
            <SelectTrigger data-testid="select-skill-level">
              <SelectValue placeholder="Select skill level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="beginner">Beginner Friendly</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="advanced">Advanced</SelectItem>
              <SelectItem value="mixed">Mixed Levels</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="privacy" className="font-medium">Privacy</Label>
          <div className="flex items-center space-x-2 p-3 border rounded-lg">
            <Checkbox
              id="is-public"
              checked={formData.isPublic}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isPublic: checked as boolean }))}
              data-testid="checkbox-public"
            />
            <Label htmlFor="is-public" className="text-sm">
              Public group (visible to all students in this course)
            </Label>
          </div>
        </div>
      </div>
      
      {/* Meeting preferences */}
      <div className="space-y-4">
        <h3 className="font-semibold text-base">Meeting Preferences</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="schedule" className="font-medium">Preferred Schedule</Label>
            <Input
              id="schedule"
              placeholder="e.g., Tuesdays 7PM, Weekends, Before exams"
              value={formData.meetingSchedule}
              onChange={(e) => setFormData(prev => ({ ...prev, meetingSchedule: e.target.value }))}
              data-testid="input-schedule"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="location" className="font-medium">Preferred Location</Label>
            <Input
              id="location"
              placeholder="e.g., Library, Student Center, Online"
              value={formData.preferredLocation}
              onChange={(e) => setFormData(prev => ({ ...prev, preferredLocation: e.target.value }))}
              data-testid="input-location"
            />
          </div>
        </div>
      </div>
      
      {/* Study preferences */}
      <div className="space-y-4">
        <h3 className="font-semibold text-base">Study Preferences</h3>
        <p className="text-sm text-muted-foreground">
          Select study styles and preferences that match your group's approach.
        </p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {studyPreferenceOptions.map((preference) => (
            <div key={preference} className="flex items-center space-x-2">
              <Checkbox
                id={`pref-${preference}`}
                checked={selectedPreferences.includes(preference)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setSelectedPreferences(prev => [...prev, preference]);
                  } else {
                    setSelectedPreferences(prev => prev.filter(p => p !== preference));
                  }
                }}
                data-testid={`checkbox-${preference.toLowerCase().replace(/\s+/g, '-')}`}
              />
              <Label htmlFor={`pref-${preference}`} className="text-sm">
                {preference}
              </Label>
            </div>
          ))}
        </div>
      </div>
      
      {/* Submit button */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={!isFormValid() || isSubmitting}
          className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white font-semibold px-8 py-2"
          data-testid="button-submit-group"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {mode === 'create' ? 'Creating...' : 'Updating...'}
            </>
          ) : (
            <>
              <Users className="w-4 h-4 mr-2" />
              {mode === 'create' ? 'Create Study Group' : 'Update Group'}
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

// Study session scheduling component  
interface StudySessionFormProps {
  groupId: string;
  onSubmit: (session: Partial<InsertStudySession>) => void;
  isSubmitting?: boolean;
}

const StudySessionForm: React.FC<StudySessionFormProps> = ({
  groupId,
  onSubmit,
  isSubmitting = false
}) => {
  const [formData, setFormData] = useState<Partial<InsertStudySession>>({
    groupId,
    title: "",
    description: "",
    scheduledDate: "",
    scheduledTime: "",
    duration: 120,
    location: "",
    sessionType: "study",
    maxAttendees: 0
  });
  
  const isFormValid = () => {
    return formData.title && 
           formData.scheduledDate && 
           formData.scheduledTime && 
           formData.duration;
  };
  
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="session-title" className="font-semibold">Session Title</Label>
        <Input
          id="session-title"
          placeholder="e.g., Chapter 5 Review, Project Planning, Final Exam Prep"
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          data-testid="input-session-title"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="session-description" className="font-medium">Description (Optional)</Label>
        <Textarea
          id="session-description"
          placeholder="What will you cover in this study session?"
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          className="min-h-[60px]"
          data-testid="textarea-session-description"
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date" className="font-medium">Date</Label>
          <Input
            id="date"
            type="date"
            value={formData.scheduledDate}
            onChange={(e) => setFormData(prev => ({ ...prev, scheduledDate: e.target.value }))}
            min={new Date().toISOString().split('T')[0]}
            data-testid="input-date"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="time" className="font-medium">Time</Label>
          <Input
            id="time"
            type="time"
            value={formData.scheduledTime}
            onChange={(e) => setFormData(prev => ({ ...prev, scheduledTime: e.target.value }))}
            data-testid="input-time"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="duration" className="font-medium">Duration (minutes)</Label>
          <Select 
            value={formData.duration?.toString()} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, duration: parseInt(value) }))}
          >
            <SelectTrigger data-testid="select-duration">
              <SelectValue placeholder="Select duration" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="60">1 hour</SelectItem>
              <SelectItem value="90">1.5 hours</SelectItem>
              <SelectItem value="120">2 hours</SelectItem>
              <SelectItem value="150">2.5 hours</SelectItem>
              <SelectItem value="180">3 hours</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="session-location" className="font-medium">Location</Label>
          <Input
            id="session-location"
            placeholder="e.g., Library Room 203, Zoom, Student Center"
            value={formData.location}
            onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
            data-testid="input-session-location"
          />
        </div>
      </div>
      
      <div className="flex justify-end gap-3 pt-4">
        <Button
          type="button"
          onClick={() => onSubmit(formData)}
          disabled={!isFormValid() || isSubmitting}
          className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white font-semibold"
          data-testid="button-create-session"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Scheduling...
            </>
          ) : (
            <>
              <Calendar className="w-4 h-4 mr-2" />
              Schedule Session
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

// Main study group system component
interface StudyGroupSystemProps {
  course: Course;
  className?: string;
}

export const StudyGroupSystem: React.FC<StudyGroupSystemProps> = ({
  course,
  className = ""
}) => {
  const [activeTab, setActiveTab] = useState("discover");
  const [createGroupDialogOpen, setCreateGroupDialogOpen] = useState(false);
  const [createSessionDialogOpen, setCreateSessionDialogOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    groupType: "",
    skillLevel: "",
    hasOpenSpots: true
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch study groups for course
  const { data: studyGroupsData, isLoading: groupsLoading } = useQuery({
    queryKey: ["study-groups", course.id],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${course.id}/study-groups`);
      if (!response.ok) throw new Error("Failed to fetch study groups");
      return response.json();
    }
  });
  
  // Create study group mutation
  const createGroupMutation = useMutation({
    mutationFn: async (groupData: Partial<InsertStudyGroup>) => {
      const response = await fetch(`/api/courses/${course.id}/study-groups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(groupData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create study group");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study-groups", course.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", course.id, "aggregates"] });
      setCreateGroupDialogOpen(false);
      toast({
        title: "Study Group Created! 🎉",
        description: "Your study group is ready for members to join!",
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
  
  // Join study group mutation
  const joinGroupMutation = useMutation({
    mutationFn: async (groupId: string) => {
      const response = await fetch(`/api/study-groups/${groupId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to join study group");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study-groups", course.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", course.id, "aggregates"] });
      toast({
        title: "Joined Study Group! 🤝",
        description: "Welcome to your new study group!",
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
  
  // Leave study group mutation
  const leaveGroupMutation = useMutation({
    mutationFn: async (groupId: string) => {
      const response = await fetch(`/api/study-groups/${groupId}/leave`, {
        method: "DELETE",
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to leave study group");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study-groups", course.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", course.id, "aggregates"] });
      toast({
        title: "Left Study Group",
        description: "You have left the study group.",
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
  
  const studyGroups = studyGroupsData?.studyGroups || [];
  
  // Filter study groups based on current filters
  const filteredGroups = studyGroups.filter((group: any) => {
    if (filters.groupType && group.groupType !== filters.groupType) return false;
    if (filters.skillLevel && group.skillLevel !== filters.skillLevel) return false;
    if (filters.hasOpenSpots && !group.hasOpenSpots) return false;
    return true;
  });
  
  return (
    <div className={className}>
      <Card className="border-2 border-primary/10 hover-elevate">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-lg">
                <Users className="w-5 h-5 text-primary" />
              </div>
              
              <div>
                <h3 className="text-lg font-bold">Study Groups</h3>
                <p className="text-sm text-muted-foreground font-normal">
                  {course.courseCode} - Collaborative Learning
                </p>
              </div>
            </CardTitle>
            
            <Dialog open={createGroupDialogOpen} onOpenChange={setCreateGroupDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white font-semibold" data-testid="button-create-group">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Group
                </Button>
              </DialogTrigger>
              
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Create Study Group for {course.courseCode}
                  </DialogTitle>
                  <DialogDescription>
                    Set up a study group to connect with classmates and enhance your learning experience.
                  </DialogDescription>
                </DialogHeader>
                
                <StudyGroupForm
                  courseId={course.id}
                  onSubmit={(groupData) => createGroupMutation.mutate(groupData)}
                  isSubmitting={createGroupMutation.isPending}
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="discover" className="flex items-center gap-2">
                <Search className="w-4 h-4" />
                Discover ({filteredGroups.length})
              </TabsTrigger>
              <TabsTrigger value="my-groups" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                My Groups
              </TabsTrigger>
              <TabsTrigger value="achievements" className="flex items-center gap-2">
                <Trophy className="w-4 h-4" />
                Achievements
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="discover" className="space-y-4">
              {/* Filters */}
              <Card className="p-4">
                <div className="flex items-center gap-4">
                  <Filter className="w-4 h-4 text-muted-foreground" />
                  
                  <Select 
                    value={filters.groupType} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, groupType: value }))}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Group Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="study">Study Group</SelectItem>
                      <SelectItem value="project">Project Team</SelectItem>
                      <SelectItem value="exam_prep">Exam Prep</SelectItem>
                      <SelectItem value="tutoring">Peer Tutoring</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select 
                    value={filters.skillLevel} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, skillLevel: value }))}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Skill Level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                      <SelectItem value="mixed">Mixed</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="open-spots"
                      checked={filters.hasOpenSpots}
                      onCheckedChange={(checked) => setFilters(prev => ({ ...prev, hasOpenSpots: checked as boolean }))}
                    />
                    <Label htmlFor="open-spots" className="text-sm">
                      Only show groups with open spots
                    </Label>
                  </div>
                </div>
              </Card>
              
              {/* Study groups grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupsLoading ? (
                  <div className="col-span-full text-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    <p className="text-muted-foreground">Loading study groups...</p>
                  </div>
                ) : filteredGroups.length === 0 ? (
                  <div className="col-span-full text-center py-12 bg-card rounded-lg border-2 border-dashed">
                    <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">No study groups found</h3>
                    <p className="text-muted-foreground mb-4">
                      Be the first to create a study group for this course!
                    </p>
                    <Button onClick={() => setCreateGroupDialogOpen(true)} data-testid="button-first-group">
                      <Plus className="w-4 h-4 mr-2" />
                      Create First Group
                    </Button>
                  </div>
                ) : (
                  filteredGroups.map((group: any) => (
                    <StudyGroupCard
                      key={group.id}
                      group={group}
                      course={course}
                      onJoin={() => joinGroupMutation.mutate(group.id)}
                      onLeave={() => leaveGroupMutation.mutate(group.id)}
                      onViewDetails={() => {
                        // TODO: Implement group details modal
                        toast({
                          title: "Group Details",
                          description: "Group details modal coming soon!",
                        });
                      }}
                    />
                  ))
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="my-groups" className="space-y-4">
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">Your Study Groups</h3>
                <p className="text-muted-foreground">
                  Groups you're a member of will appear here.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="achievements" className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Study Group Achievements</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <AchievementBadge
                    type="joiner"
                    count={2}
                    threshold={5}
                    icon={Users}
                    color="from-blue-500 to-cyan-500"
                    title="Team Player"
                  />
                  
                  <AchievementBadge
                    type="creator"
                    count={1}
                    threshold={3}
                    icon={Crown}
                    color="from-purple-500 to-pink-500"
                    title="Group Leader"
                  />
                  
                  <AchievementBadge
                    type="helper"
                    count={0}
                    threshold={10}
                    icon={Heart}
                    color="from-green-500 to-emerald-500"
                    title="Study Buddy"
                  />
                  
                  <AchievementBadge
                    type="organizer"
                    count={0}
                    threshold={5}
                    icon={Calendar}
                    color="from-orange-500 to-red-500"
                    title="Event Planner"
                  />
                  
                  <AchievementBadge
                    type="mentor"
                    count={0}
                    threshold={15}
                    icon={GraduationCap}
                    color="from-indigo-500 to-purple-500"
                    title="Peer Mentor"
                  />
                  
                  <AchievementBadge
                    type="superstar"
                    count={0}
                    threshold={50}
                    icon={Star}
                    color="from-yellow-500 to-orange-500"
                    title="Study Superstar"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default StudyGroupSystem;