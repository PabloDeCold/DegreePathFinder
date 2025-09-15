import { useState, useEffect, useMemo } from "react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut } from "@/components/ui/command";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useQuickActions, type QuickAction, type ActionContext } from "@/lib/quickActions";
import { useLocation } from "wouter";
import { Zap, Clock } from "lucide-react";

interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const [search, setSearch] = useState("");
  const [location] = useLocation();
  const { registry, executeAction, searchActions, getActionsForContext } = useQuickActions();

  // Determine current context from location
  const currentContext: ActionContext = useMemo(() => {
    switch (location) {
      case '/': return 'dashboard';
      case '/requirements': return 'requirements';
      case '/courses': return 'courses';
      case '/planning': return 'planning';
      case '/timeline': return 'timeline';
      case '/transcript': return 'transcript';
      case '/audit': return 'audit';
      case '/what-if': return 'what-if';
      case '/settings': return 'settings';
      default: return 'global';
    }
  }, [location]);

  // Get filtered actions based on search
  const filteredActions = useMemo(() => {
    const actions = search.length > 0 
      ? searchActions(search)
      : getActionsForContext(currentContext);
    
    // Group actions by category
    const grouped = actions.reduce((acc, action) => {
      if (!acc[action.group]) {
        acc[action.group] = [];
      }
      acc[action.group].push(action);
      return acc;
    }, {} as Record<string, QuickAction[]>);

    return grouped;
  }, [search, searchActions, getActionsForContext, currentContext]);

  // Recent actions (mock implementation - could be stored in localStorage)
  const recentActions = useMemo(() => {
    const navigation = ['navigate.dashboard', 'navigate.requirements', 'navigate.planning'];
    return navigation.map(id => registry.getAllActions().find(a => a.id === id)).filter(Boolean) as QuickAction[];
  }, [registry]);

  // Suggested actions based on context
  const suggestedActions = useMemo(() => {
    const suggestions = {
      'dashboard': ['action.upload-transcript', 'action.generate-audit', 'navigate.planning'],
      'requirements': ['action.mark-complete', 'navigate.planning', 'action.generate-audit'],
      'courses': ['utility.search-courses', 'course.add-to-plan', 'navigate.planning'],
      'planning': ['action.new-plan', 'course.add-to-plan', 'navigate.courses'],
      'timeline': ['navigate.planning', 'action.generate-audit', 'navigate.requirements'],
      'transcript': ['action.upload-transcript', 'navigate.requirements', 'action.generate-audit'],
      'audit': ['navigate.requirements', 'navigate.planning', 'action.upload-transcript'],
      'what-if': ['navigate.requirements', 'navigate.planning', 'action.generate-audit'],
      'settings': ['utility.toggle-theme', 'navigate.dashboard', 'utility.help'],
      'global': ['navigate.dashboard', 'action.upload-transcript', 'utility.help']
    };

    const suggestionIds = suggestions[currentContext] || suggestions['global'];
    return suggestionIds.map(id => registry.getAllActions().find(a => a.id === id)).filter(Boolean) as QuickAction[];
  }, [currentContext, registry]);

  // Handle action execution
  const handleActionSelect = async (action: QuickAction) => {
    onOpenChange(false);
    await executeAction(action.id);
  };

  // Reset search when dialog closes
  useEffect(() => {
    if (!open) {
      setSearch("");
    }
  }, [open]);

  // Keyboard shortcuts formatting
  const formatShortcut = (shortcut: string) => {
    return shortcut
      .replace('Cmd', '⌘')
      .replace('Ctrl', '⌃')
      .replace('Shift', '⇧')
      .replace('Alt', '⌥')
      .split('+')
      .map(key => key.trim())
      .join(' ');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 shadow-lg max-w-[640px]" data-testid="command-menu-dialog">
        <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          <div className="flex items-center border-b px-3" cmdk-input-wrapper="">
            <Zap className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <CommandInput
              placeholder="Search actions or type a command..."
              value={search}
              onValueChange={setSearch}
              data-testid="command-menu-input"
            />
            <Badge variant="secondary" className="ml-auto text-xs">
              ⌘K
            </Badge>
          </div>

          <CommandList>
            <CommandEmpty className="py-6 text-center text-sm">
              <div className="flex flex-col items-center gap-2">
                <div className="text-muted-foreground">No actions found</div>
                <div className="text-xs text-muted-foreground">
                  Try searching for "upload", "plan", or "navigate"
                </div>
              </div>
            </CommandEmpty>

            {/* Show recent actions only when not searching */}
            {!search && recentActions.length > 0 && (
              <CommandGroup heading={
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  Recent
                </div>
              }>
                {recentActions.map((action) => (
                  <CommandItem
                    key={action.id}
                    value={`${action.label} ${action.keywords?.join(' ') || ''}`}
                    onSelect={() => handleActionSelect(action)}
                    data-testid={`command-item-${action.id}`}
                    className="flex items-center gap-3"
                  >
                    <action.icon className="h-4 w-4" />
                    <span className="flex-1">{action.label}</span>
                    {action.shortcut && (
                      <CommandShortcut>{formatShortcut(action.shortcut)}</CommandShortcut>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {/* Show suggested actions only when not searching */}
            {!search && suggestedActions.length > 0 && (
              <CommandGroup heading={`Suggested for ${currentContext}`}>
                {suggestedActions.map((action) => (
                  <CommandItem
                    key={action.id}
                    value={`${action.label} ${action.keywords?.join(' ') || ''}`}
                    onSelect={() => handleActionSelect(action)}
                    data-testid={`command-item-${action.id}`}
                    className="flex items-center gap-3"
                  >
                    <action.icon className="h-4 w-4" />
                    <span className="flex-1">{action.label}</span>
                    {action.shortcut && (
                      <CommandShortcut>{formatShortcut(action.shortcut)}</CommandShortcut>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {search && <CommandSeparator />}

            {/* Grouped actions */}
            {Object.entries(filteredActions).map(([group, actions]) => (
              <CommandGroup key={group} heading={group.charAt(0).toUpperCase() + group.slice(1)}>
                {actions.map((action) => (
                  <CommandItem
                    key={action.id}
                    value={`${action.label} ${action.keywords?.join(' ') || ''}`}
                    onSelect={() => handleActionSelect(action)}
                    data-testid={`command-item-${action.id}`}
                    className="flex items-center gap-3"
                  >
                    <action.icon className="h-4 w-4" />
                    <span className="flex-1">{action.label}</span>
                    {action.shortcut && (
                      <CommandShortcut>{formatShortcut(action.shortcut)}</CommandShortcut>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}

            {/* Help footer */}
            <CommandGroup>
              <div className="px-2 py-1 text-xs text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span>Press ? for help with keyboard shortcuts</span>
                  <Badge variant="outline" className="text-xs">
                    ESC to close
                  </Badge>
                </div>
              </div>
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

// Global command menu hook for easier integration
export function useCommandMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return { open, setOpen };
}