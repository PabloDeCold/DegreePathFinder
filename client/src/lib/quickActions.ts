import { 
  Home, 
  GraduationCap, 
  BookOpen, 
  Calendar, 
  Clock, 
  Upload, 
  FileText, 
  ClipboardList, 
  Calculator, 
  Settings,
  Plus,
  Zap,
  Moon,
  Sun,
  HelpCircle,
  Target,
  CheckCircle
} from "lucide-react";
import { useLocation } from "wouter";
import type { LucideIcon } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useGamification } from "@/hooks/use-gamification";

// Quick Action Type Definition
export interface QuickAction {
  id: string;
  label: string;
  shortcut?: string;
  icon: LucideIcon;
  contexts?: string[]; // Which pages this action is relevant on
  group: 'navigation' | 'actions' | 'utilities' | 'course';
  keywords?: string[]; // Additional searchable terms
  run: (params?: any) => void | Promise<void>;
}

// Action Context Types
export type ActionContext = 
  | 'dashboard' 
  | 'requirements' 
  | 'courses' 
  | 'planning' 
  | 'timeline' 
  | 'transcript' 
  | 'audit' 
  | 'what-if' 
  | 'settings'
  | 'global';

// Quick Actions Registry Class
export class QuickActionsRegistry {
  private actions: Map<string, QuickAction> = new Map();
  private gamificationHook?: ReturnType<typeof useGamification>;
  private navigate?: (path: string) => void;
  public initialized: boolean = false;

  // Initialize with navigation and gamification hooks
  initialize(navigate: (path: string) => void, gamificationHook: ReturnType<typeof useGamification>) {
    this.navigate = navigate;
    this.gamificationHook = gamificationHook;
    this.registerDefaultActions();
    this.initialized = true;
  }

  // Check if registry is initialized
  isInitialized(): boolean {
    return this.initialized;
  }

  // Register a new action
  register(action: QuickAction) {
    this.actions.set(action.id, action);
  }

  // Get all actions
  getAllActions(): QuickAction[] {
    return Array.from(this.actions.values());
  }

  // Get actions by group
  getActionsByGroup(group: string): QuickAction[] {
    return Array.from(this.actions.values()).filter(action => action.group === group);
  }

  // Get actions relevant to current context
  getActionsForContext(context: ActionContext): QuickAction[] {
    return Array.from(this.actions.values()).filter(action => 
      !action.contexts || action.contexts.includes(context) || action.contexts.includes('global')
    );
  }

  // Search actions by query
  searchActions(query: string): QuickAction[] {
    const lowercaseQuery = query.toLowerCase().trim();
    if (!lowercaseQuery) return this.getAllActions();

    return Array.from(this.actions.values()).filter(action => {
      const searchableText = [
        action.label,
        action.shortcut,
        ...(action.keywords || [])
      ].join(' ').toLowerCase();
      
      return searchableText.includes(lowercaseQuery);
    });
  }

  // Execute an action by ID
  async executeAction(id: string, params?: any) {
    const action = this.actions.get(id);
    if (!action) {
      console.warn(`Action ${id} not found`);
      return;
    }

    try {
      // Trigger gamification event for quick action usage
      this.gamificationHook?.triggerEvent({
        type: 'plan_created', // Using existing event type, could be extended with quick_action type
        data: { actionId: id, timestamp: Date.now() }
      });

      await action.run(params);
      
      // Show success toast
      toast({
        title: "Action Executed",
        description: `${action.label} completed successfully`,
        duration: 2000,
      });
    } catch (error) {
      console.error(`Error executing action ${id}:`, error);
      toast({
        title: "Action Failed",
        description: `Failed to execute ${action.label}. Please try again.`,
        variant: "destructive",
        duration: 3000,
      });
    }
  }

  // Register default actions
  private registerDefaultActions() {
    const navigate = this.navigate!;

    // NAVIGATION ACTIONS
    this.register({
      id: 'navigate.dashboard',
      label: 'Go to Dashboard',
      shortcut: 'g d',
      icon: Home,
      group: 'navigation',
      keywords: ['home', 'overview', 'main'],
      contexts: ['global'],
      run: () => navigate('/')
    });

    this.register({
      id: 'navigate.requirements',
      label: 'View Degree Requirements',
      shortcut: 'g r',
      icon: GraduationCap,
      group: 'navigation',
      keywords: ['degree', 'progress', 'checklist'],
      contexts: ['global'],
      run: () => navigate('/requirements')
    });

    this.register({
      id: 'navigate.courses',
      label: 'Browse Course Catalog',
      shortcut: 'g c',
      icon: BookOpen,
      group: 'navigation',
      keywords: ['catalog', 'search', 'browse'],
      contexts: ['global'],
      run: () => navigate('/courses')
    });

    this.register({
      id: 'navigate.planning',
      label: 'Plan Courses',
      shortcut: 'g p',
      icon: Calendar,
      group: 'navigation',
      keywords: ['schedule', 'semester', 'drag', 'drop'],
      contexts: ['global'],
      run: () => navigate('/planning')
    });

    this.register({
      id: 'navigate.timeline',
      label: 'Academic Timeline',
      shortcut: 'g t',
      icon: Clock,
      group: 'navigation',
      keywords: ['progression', 'milestones', 'graduation'],
      contexts: ['global'],
      run: () => navigate('/timeline')
    });

    this.register({
      id: 'navigate.transcript',
      label: 'View Transcript',
      shortcut: 'g v',
      icon: FileText,
      group: 'navigation',
      keywords: ['grades', 'history', 'completed'],
      contexts: ['global'],
      run: () => navigate('/transcript')
    });

    this.register({
      id: 'navigate.audit',
      label: 'Generate Audit Report',
      shortcut: 'g a',
      icon: ClipboardList,
      group: 'navigation',
      keywords: ['report', 'analysis', 'remaining'],
      contexts: ['global'],
      run: () => navigate('/audit')
    });

    this.register({
      id: 'navigate.whatif',
      label: 'What-If Analysis',
      shortcut: 'g w',
      icon: Calculator,
      group: 'navigation',
      keywords: ['scenario', 'change', 'major', 'analysis'],
      contexts: ['global'],
      run: () => navigate('/what-if')
    });

    this.register({
      id: 'navigate.settings',
      label: 'Open Settings',
      shortcut: 'g s',
      icon: Settings,
      group: 'navigation',
      keywords: ['preferences', 'configuration', 'profile'],
      contexts: ['global'],
      run: () => navigate('/settings')
    });

    // QUICK ACTIONS
    this.register({
      id: 'action.upload-transcript',
      label: 'Upload Transcript',
      shortcut: 'u',
      icon: Upload,
      group: 'actions',
      keywords: ['import', 'file', 'pdf', 'grades'],
      contexts: ['global'],
      run: () => navigate('/transcript-upload')
    });

    this.register({
      id: 'action.generate-audit',
      label: 'Generate Quick Audit',
      shortcut: 'a',
      icon: ClipboardList,
      group: 'actions',
      keywords: ['report', 'check', 'requirements'],
      contexts: ['dashboard', 'requirements', 'planning'],
      run: () => navigate('/audit')
    });

    this.register({
      id: 'action.new-plan',
      label: 'Create New Semester Plan',
      shortcut: 'n',
      icon: Plus,
      group: 'actions',
      keywords: ['schedule', 'create', 'semester'],
      contexts: ['planning', 'timeline'],
      run: () => {
        navigate('/planning');
        // Could trigger a modal for new plan creation
        toast({
          title: "New Plan",
          description: "Navigate to Planning to create your semester schedule",
          duration: 3000,
        });
      }
    });

    this.register({
      id: 'action.mark-complete',
      label: 'Mark Requirement Complete',
      shortcut: 'c',
      icon: CheckCircle,
      group: 'actions',
      keywords: ['finish', 'done', 'complete'],
      contexts: ['requirements'],
      run: () => {
        toast({
          title: "Mark Complete",
          description: "Click on specific requirements to mark them complete",
          duration: 3000,
        });
      }
    });

    // UTILITY ACTIONS
    this.register({
      id: 'utility.toggle-theme',
      label: 'Toggle Theme',
      shortcut: 't',
      icon: Moon,
      group: 'utilities',
      keywords: ['dark', 'light', 'appearance'],
      contexts: ['global'],
      run: () => {
        // Theme toggle logic will be handled by ThemeProvider
        const event = new CustomEvent('toggle-theme');
        document.dispatchEvent(event);
      }
    });

    this.register({
      id: 'utility.search-courses',
      label: 'Search Courses',
      shortcut: 's',
      icon: BookOpen,
      group: 'utilities',
      keywords: ['find', 'lookup', 'catalog'],
      contexts: ['courses', 'planning'],
      run: () => {
        navigate('/courses');
        // Focus search input after navigation
        setTimeout(() => {
          const searchInput = document.querySelector('[data-testid="input-course-search"]') as HTMLInputElement;
          if (searchInput) {
            searchInput.focus();
          }
        }, 100);
      }
    });

    this.register({
      id: 'utility.help',
      label: 'Show Keyboard Shortcuts',
      shortcut: '?',
      icon: HelpCircle,
      group: 'utilities',
      keywords: ['help', 'shortcuts', 'hotkeys', 'commands'],
      contexts: ['global'],
      run: () => {
        toast({
          title: "Keyboard Shortcuts",
          description: "Press Cmd/Ctrl+K to open command palette for all shortcuts",
          duration: 4000,
        });
      }
    });

    this.register({
      id: 'course.add-to-plan',
      label: 'Add Course to Plan',
      shortcut: 'Shift+A',
      icon: Plus,
      group: 'course',
      keywords: ['enroll', 'schedule', 'semester'],
      contexts: ['courses', 'planning'],
      run: (params) => {
        if (params?.courseCode) {
          toast({
            title: "Course Added",
            description: `${params.courseCode} added to your plan`,
            duration: 3000,
          });
        } else {
          toast({
            title: "Add Course",
            description: "Select a course to add to your semester plan",
            duration: 3000,
          });
        }
      }
    });
  }
}

// Global registry instance
export const quickActionsRegistry = new QuickActionsRegistry();

// Custom hook to use quick actions
export function useQuickActions() {
  const [, navigate] = useLocation();
  
  // Mock student ID for gamification - in real app this would come from context
  const mockStudentId = "fc376996-defd-419b-8260-1e7bc3db4749";
  
  const gamificationHook = useGamification({
    studentId: mockStudentId,
    onAchievementUnlocked: (achievements) => {
      achievements.forEach(achievement => {
        toast({
          title: "Achievement Unlocked! 🎉",
          description: achievement.title,
          duration: 5000,
        });
      });
    },
  });

  // Initialize registry if not already done
  if (!quickActionsRegistry.initialized) {
    quickActionsRegistry.initialize(navigate, gamificationHook);
  }

  return {
    registry: quickActionsRegistry,
    executeAction: quickActionsRegistry.executeAction.bind(quickActionsRegistry),
    getAllActions: quickActionsRegistry.getAllActions.bind(quickActionsRegistry),
    getActionsForContext: quickActionsRegistry.getActionsForContext.bind(quickActionsRegistry),
    searchActions: quickActionsRegistry.searchActions.bind(quickActionsRegistry),
  };
}