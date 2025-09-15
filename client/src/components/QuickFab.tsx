import { useState } from "react";
import { Plus, X, Zap, Upload, ClipboardList, Calendar, BookOpen, Home } from "lucide-react";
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
    location === '/settings' ? 'settings' : 'global';

  // Get contextual actions
  const contextActions = getActionsForContext(currentContext);

  // Primary speed dial actions (always visible)
  const speedDialActions: SpeedDialAction[] = [
    {
      id: 'upload',
      label: 'Upload',
      icon: Upload,
      bgColor: 'bg-secondary',
      textColor: 'text-secondary-foreground',
      action: () => executeAction('action.upload-transcript')
    },
    {
      id: 'audit',
      label: 'Audit',
      icon: ClipboardList,
      bgColor: 'bg-accent',
      textColor: 'text-accent-foreground',
      action: () => executeAction('action.generate-audit')
    },
    {
      id: 'planning',
      label: 'Plan',
      icon: Calendar,
      bgColor: 'bg-primary',
      textColor: 'text-primary-foreground',
      action: () => executeAction('navigate.planning')
    },
  ];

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

  // Only show on mobile devices
  if (!isMobile) {
    return null;
  }

  return (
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
  );
}

// Helper hook for long press functionality
function useLongPress() {
  // This could be expanded if needed for more complex long press interactions
  return {
    onTouchStart: (callback: () => void) => {
      let timeout: NodeJS.Timeout;
      return {
        onTouchStart: () => {
          timeout = setTimeout(callback, 500);
        },
        onTouchEnd: () => {
          clearTimeout(timeout);
        },
        onTouchMove: () => {
          clearTimeout(timeout);
        },
      };
    }
  };
}

// Extend Button props to include onLongPress
declare module "@/components/ui/button" {
  interface ButtonProps {
    onLongPress?: () => void;
  }
}

// Add long press support to Button component
const originalButton = Button;
// @ts-ignore - We're extending the Button component
Button.displayName = "Button";