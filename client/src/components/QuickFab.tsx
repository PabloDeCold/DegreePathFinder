import { useState } from "react";
import { Plus, X, Zap, Upload, ClipboardList, Calendar, BookOpen, Home, Save, Eye, Search, Download, GitCompare, CheckSquare, CheckCircle, Library, Palette, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuickActions, type QuickAction, type ActionContext } from "@/lib/quickActions";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

interface QuickFabProps {
  className?: string;
}

interface SpeedDialAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  bgColor: string;
  textColor: string;
  action: () => void;
}

export function QuickFab({ className }: QuickFabProps) {
  const [isSpeedDialOpen, setIsSpeedDialOpen] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const isMobile = useIsMobile();
  const [location] = useLocation();
  const { executeAction, getActionsForContext } = useQuickActions();

  // Determine current context from location
  const currentContext: ActionContext = location === '/' ? 'dashboard' :
    location === '/requirements' ? 'requirements' :
    location === '/courses' ? 'courses' :
    location === '/planning' ? 'planning' :
    location === '/timeline' ? 'timeline' :
    location === '/transcript' ? 'transcript' :
    location === '/audit' ? 'audit' :
    location === '/what-if' ? 'what-if' :
    location === '/settings' ? 'settings' :
    location === '/transfer-credit' ? 'transfer-credit' :
    location === '/templates' ? 'templates' :
    location === '/advisor-dashboard' ? 'advisor-dashboard' :
    location === '/transcript-upload' ? 'transcript-upload' :
    location === '/worksheet-upload' ? 'worksheet-upload' : 'global';

  // Get contextual actions
  const contextActions = getActionsForContext(currentContext);

  // Get contextual speed dial actions based on current page
  const getContextualSpeedDialActions = (): SpeedDialAction[] => {
    const baseActions = [
      {
        id: 'upload',
        label: 'Upload',
        icon: Upload,
        bgColor: 'bg-secondary',
        textColor: 'text-secondary-foreground',
        action: () => executeAction('action.upload-transcript')
      },
    ];
    
    switch (currentContext) {
      case 'dashboard':
        return [
          {
            id: 'plan-semester',
            label: 'Plan Semester',
            icon: Calendar,
            bgColor: 'bg-primary',
            textColor: 'text-primary-foreground',
            action: () => executeAction('dashboard.plan-next-semester')
          },
          {
            id: 'check-requirements',
            label: 'Requirements',
            icon: GraduationCap,
            bgColor: 'bg-accent',
            textColor: 'text-accent-foreground',
            action: () => executeAction('dashboard.check-requirements')
          },
          ...baseActions
        ];
      case 'planning':
        return [
          {
            id: 'generate-schedule',
            label: 'Generate',
            icon: Zap,
            bgColor: 'bg-primary',
            textColor: 'text-primary-foreground',
            action: () => executeAction('planning.generate-schedule')
          },
          {
            id: 'save-plan',
            label: 'Save Plan',
            icon: Save,
            bgColor: 'bg-accent',
            textColor: 'text-accent-foreground',
            action: () => executeAction('planning.save-plan')
          },
          {
            id: 'browse-courses',
            label: 'Browse',
            icon: BookOpen,
            bgColor: 'bg-secondary',
            textColor: 'text-secondary-foreground',
            action: () => executeAction('navigate.courses')
          }
        ];
      case 'courses':
        return [
          {
            id: 'add-to-plan',
            label: 'Add to Plan',
            icon: Plus,
            bgColor: 'bg-primary',
            textColor: 'text-primary-foreground',
            action: () => executeAction('course.add-to-plan')
          },
          {
            id: 'compare',
            label: 'Compare',
            icon: GitCompare,
            bgColor: 'bg-accent',
            textColor: 'text-accent-foreground',
            action: () => executeAction('courses.compare-courses')
          },
          {
            id: 'prerequisites',
            label: 'Prerequisites',
            icon: Eye,
            bgColor: 'bg-secondary',
            textColor: 'text-secondary-foreground',
            action: () => executeAction('courses.view-prerequisites')
          }
        ];
      case 'requirements':
        return [
          {
            id: 'find-missing',
            label: 'Find Missing',
            icon: Search,
            bgColor: 'bg-primary',
            textColor: 'text-primary-foreground',
            action: () => executeAction('requirements.find-missing')
          },
          {
            id: 'generate-audit',
            label: 'Generate Audit',
            icon: ClipboardList,
            bgColor: 'bg-accent',
            textColor: 'text-accent-foreground',
            action: () => executeAction('action.generate-audit')
          },
          {
            id: 'export-checklist',
            label: 'Export',
            icon: Download,
            bgColor: 'bg-secondary',
            textColor: 'text-secondary-foreground',
            action: () => executeAction('requirements.export-checklist')
          }
        ];
      case 'transfer-credit':
        return [
          {
            id: 'new-application',
            label: 'New App',
            icon: Plus,
            bgColor: 'bg-primary',
            textColor: 'text-primary-foreground',
            action: () => executeAction('transfer.new-application')
          },
          {
            id: 'check-status',
            label: 'Check Status',
            icon: CheckSquare,
            bgColor: 'bg-accent',
            textColor: 'text-accent-foreground',
            action: () => executeAction('transfer.check-status')
          },
          ...baseActions
        ];
      case 'templates':
        return [
          {
            id: 'browse-templates',
            label: 'Browse',
            icon: Library,
            bgColor: 'bg-primary',
            textColor: 'text-primary-foreground',
            action: () => executeAction('templates.browse-templates')
          },
          {
            id: 'apply-template',
            label: 'Apply',
            icon: CheckCircle,
            bgColor: 'bg-accent',
            textColor: 'text-accent-foreground',
            action: () => executeAction('templates.apply-template')
          },
          {
            id: 'customize',
            label: 'Customize',
            icon: Palette,
            bgColor: 'bg-secondary',
            textColor: 'text-secondary-foreground',
            action: () => executeAction('templates.customize-program')
          }
        ];
      default:
        return [
          {
            id: 'planning',
            label: 'Plan',
            icon: Calendar,
            bgColor: 'bg-primary',
            textColor: 'text-primary-foreground',
            action: () => executeAction('navigate.planning')
          },
          {
            id: 'audit',
            label: 'Audit',
            icon: ClipboardList,
            bgColor: 'bg-accent',
            textColor: 'text-accent-foreground',
            action: () => executeAction('action.generate-audit')
          },
          ...baseActions
        ];
    }
  };
  
  const speedDialActions = getContextualSpeedDialActions();

  // Top actions for full sheet view
  const topActions = contextActions
    .filter(action => ['navigation', 'actions'].includes(action.group))
    .slice(0, 8);

  // Group remaining actions
  const groupedActions = contextActions
    .filter(action => !topActions.includes(action))
    .reduce((acc, action) => {
      if (!acc[action.group]) {
        acc[action.group] = [];
      }
      acc[action.group].push(action);
      return acc;
    }, {} as Record<string, QuickAction[]>);

  // Handle action execution with haptic feedback
  const handleActionExecute = async (actionId: string) => {
    // Haptic feedback for mobile devices
    if ('vibrate' in navigator && isMobile) {
      navigator.vibrate(50);
    }

    // Close dialogs
    setIsSpeedDialOpen(false);
    setIsSheetOpen(false);
    
    // Execute action
    await executeAction(actionId);
  };

  // Handle speed dial action
  const handleSpeedDialAction = (speedAction: SpeedDialAction) => {
    if ('vibrate' in navigator && isMobile) {
      navigator.vibrate(50);
    }
    setIsSpeedDialOpen(false);
    speedAction.action();
  };

  // Show different UI based on device type
  const showSpeedDial = isMobile;
  const showDesktopActions = !isMobile && contextActions.length > 0;

  return (
    <>
      {/* Mobile Speed Dial */}
      {showSpeedDial && (
        <>
          {/* Speed Dial Overlay */}
          {isSpeedDialOpen && (
            <div 
              className="fixed inset-0 bg-black/20 z-40 backdrop-blur-sm"
              onClick={() => setIsSpeedDialOpen(false)}
              data-testid="speed-dial-overlay"
            />
          )}

          {/* Speed Dial Actions */}
          <div 
            className={cn(
              "fixed bottom-24 right-4 flex flex-col-reverse gap-3 transition-all duration-300 z-50",
              isSpeedDialOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none",
              className
            )}
            data-testid="speed-dial-actions"
          >
            {speedDialActions.map((action, index) => (
              <div
                key={action.id}
                className="flex items-center gap-3 animate-in slide-in-from-bottom-2"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Badge 
                  variant="secondary" 
                  className="text-xs whitespace-nowrap bg-card border shadow-md"
                >
                  {action.label}
                </Badge>
                <Button
                  size="icon"
                  onClick={() => handleSpeedDialAction(action)}
                  className={cn(
                    "h-12 w-12 rounded-full shadow-lg hover:scale-110 transition-transform",
                    action.bgColor,
                    action.textColor
                  )}
                  data-testid={`speed-dial-${action.id}`}
                >
                  <action.icon className="h-5 w-5" />
                </Button>
              </div>
            ))}
          </div>

          {/* Main FAB */}
          <div className={cn("fixed bottom-6 right-4 z-50", className)}>
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  size="icon"
                  className={cn(
                    "h-14 w-14 rounded-full shadow-lg bg-primary text-primary-foreground hover:scale-105 transition-transform",
                    isSpeedDialOpen && "rotate-45"
                  )}
                  onClick={() => {
                    if (isSpeedDialOpen) {
                      setIsSpeedDialOpen(false);
                    } else {
                      // Haptic feedback
                      if ('vibrate' in navigator) {
                        navigator.vibrate(100);
                      }
                    }
                  }}
                  onLongPress={() => {
                    setIsSpeedDialOpen(!isSpeedDialOpen);
                    if ('vibrate' in navigator) {
                      navigator.vibrate(150);
                    }
                  }}
                  data-testid="quick-fab-main"
                >
                  {isSpeedDialOpen ? <X className="h-6 w-6" /> : <Zap className="h-6 w-6" />}
                </Button>
              </SheetTrigger>

              <SheetContent 
                side="bottom" 
                className="h-[85vh] rounded-t-xl"
                data-testid="quick-fab-sheet"
              >
                <SheetHeader className="pb-4">
                  <SheetTitle className="flex items-center gap-2 text-lg">
                    <Zap className="h-5 w-5" />
                    Quick Actions
                    <Badge variant="outline" className="text-xs">
                      {currentContext}
                    </Badge>
                  </SheetTitle>
                </SheetHeader>

                <ScrollArea className="h-full pb-6">
                  {/* Top Actions */}
                  {topActions.length > 0 && (
                    <div className="space-y-3 mb-6">
                      <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Home className="h-3 w-3" />
                        Quick Access
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        {topActions.map((action) => (
                          <Button
                            key={action.id}
                            variant="outline"
                            onClick={() => handleActionExecute(action.id)}
                            className="h-16 flex-col gap-2 text-center hover-elevate"
                            data-testid={`quick-action-${action.id}`}
                          >
                            <action.icon className="h-5 w-5" />
                            <span className="text-xs leading-tight">{action.label}</span>
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Grouped Actions */}
                  {Object.entries(groupedActions).map(([group, actions]) => (
                    <div key={group} className="space-y-3 mb-6">
                      <h3 className="text-sm font-medium text-muted-foreground capitalize">
                        {group}
                      </h3>
                      <div className="space-y-2">
                        {actions.map((action) => (
                          <Button
                            key={action.id}
                            variant="ghost"
                            onClick={() => handleActionExecute(action.id)}
                            className="w-full justify-start gap-3 h-12 hover-elevate"
                            data-testid={`quick-action-${action.id}`}
                          >
                            <action.icon className="h-4 w-4" />
                            <span className="flex-1 text-left">{action.label}</span>
                            {action.shortcut && (
                              <Badge variant="secondary" className="text-xs">
                                {action.shortcut}
                              </Badge>
                            )}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* Context Help */}
                  <div className="mt-8 p-4 bg-muted rounded-lg">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <Zap className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">Quick Actions</p>
                        <p className="text-xs text-muted-foreground">
                          Long press the FAB for speed dial, or tap for all actions.
                          Actions are contextual based on your current page.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Safe area padding for mobile */}
                  <div className="h-4" />
                </ScrollArea>
              </SheetContent>
            </Sheet>
          </div>
        </>
      )}

      {/* Desktop Quick Actions */}
      {showDesktopActions && (
        <div className={cn("fixed top-20 right-6 z-40 hidden lg:block", className)}>
          <div className="bg-card/95 backdrop-blur-sm border border-border rounded-xl shadow-lg p-4 space-y-2 min-w-[200px]">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Quick Actions</span>
              <Badge variant="outline" className="text-xs ml-auto">
                {currentContext}
              </Badge>
            </div>
            
            {/* Top contextual actions */}
            {topActions.slice(0, 4).map((action) => (
              <Button
                key={action.id}
                variant="ghost"
                size="sm"
                onClick={() => handleActionExecute(action.id)}
                className="w-full justify-start gap-3 h-9 hover-elevate"
                data-testid={`desktop-action-${action.id}`}
              >
                <action.icon className="h-4 w-4" />
                <span className="flex-1 text-left text-sm">{action.label}</span>
                {action.shortcut && (
                  <Badge variant="secondary" className="text-xs">
                    {action.shortcut}
                  </Badge>
                )}
              </Button>
            ))}
            
            {topActions.length > 4 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsSheetOpen(true)}
                className="w-full justify-center gap-2 mt-2"
                data-testid="desktop-view-all"
              >
                View All Actions
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Desktop Sheet for All Actions */}
      {!showSpeedDial && (
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetContent 
            side="right" 
            className="w-[400px] sm:w-[540px]"
            data-testid="desktop-quick-actions-sheet"
          >
            <SheetHeader className="pb-4">
              <SheetTitle className="flex items-center gap-2 text-lg">
                <Zap className="h-5 w-5" />
                Quick Actions
                <Badge variant="outline" className="text-xs">
                  {currentContext}
                </Badge>
              </SheetTitle>
            </SheetHeader>

            <ScrollArea className="h-full pb-6">
              {/* Top Actions */}
              {topActions.length > 0 && (
                <div className="space-y-3 mb-6">
                  <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Home className="h-3 w-3" />
                    Quick Access
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {topActions.map((action) => (
                      <Button
                        key={action.id}
                        variant="outline"
                        onClick={() => handleActionExecute(action.id)}
                        className="h-16 flex-col gap-2 text-center hover-elevate"
                        data-testid={`quick-action-${action.id}`}
                      >
                        <action.icon className="h-5 w-5" />
                        <span className="text-xs leading-tight">{action.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Grouped Actions */}
              {Object.entries(groupedActions).map(([group, actions]) => (
                <div key={group} className="space-y-3 mb-6">
                  <h3 className="text-sm font-medium text-muted-foreground capitalize">
                    {group}
                  </h3>
                  <div className="space-y-2">
                    {actions.map((action) => (
                      <Button
                        key={action.id}
                        variant="ghost"
                        onClick={() => handleActionExecute(action.id)}
                        className="w-full justify-start gap-3 h-12 hover-elevate"
                        data-testid={`quick-action-${action.id}`}
                      >
                        <action.icon className="h-4 w-4" />
                        <span className="flex-1 text-left">{action.label}</span>
                        {action.shortcut && (
                          <Badge variant="secondary" className="text-xs">
                            {action.shortcut}
                          </Badge>
                        )}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}

              {/* Context Help */}
              <div className="mt-8 p-4 bg-muted rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-full">
                    <Zap className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">Quick Actions</p>
                    <p className="text-xs text-muted-foreground">
                      Desktop quick actions show contextual tools for your current page.
                      Actions are contextual based on your current page.
                    </p>
                  </div>
                </div>
              </div>

              {/* Safe area padding for mobile */}
              <div className="h-4" />
            </ScrollArea>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}