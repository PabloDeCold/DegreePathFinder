import { useEffect, useRef, useCallback } from "react";
import { useQuickActions } from "@/lib/quickActions";
import { toast } from "@/hooks/use-toast";

// Hotkey configuration interface
export interface HotkeyConfig {
  key: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  action: string; // Action ID from registry
  description?: string;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  enabled?: boolean;
}

// Chord sequence interface
export interface ChordSequence {
  sequence: string[]; // e.g., ['g', 'd'] for g then d
  action: string;
  description?: string;
  timeout?: number; // Timeout in ms (default: 1000)
}

// Check if element should receive keyboard input
const isInputElement = (element: Element): boolean => {
  const tagName = element.tagName.toLowerCase();
  const isContentEditable = element.getAttribute('contenteditable') === 'true';
  const isInputType = ['input', 'textarea', 'select'].includes(tagName);
  const role = element.getAttribute('role');
  const isCombobox = role === 'combobox' || role === 'textbox';
  
  return isInputType || isContentEditable || isCombobox;
};

// Default hotkey configurations
const defaultHotkeys: HotkeyConfig[] = [
  // Global navigation shortcuts
  { key: 'd', action: 'navigate.dashboard', description: 'Go to Dashboard' },
  { key: 'r', action: 'navigate.requirements', description: 'View Requirements' },
  { key: 'c', action: 'navigate.courses', description: 'Browse Courses' },
  { key: 'p', action: 'navigate.planning', description: 'Plan Courses' },
  { key: 't', action: 'navigate.timeline', description: 'Academic Timeline' },
  { key: 'v', action: 'navigate.transcript', description: 'View Transcript' },
  { key: 'a', action: 'navigate.audit', description: 'Audit Report' },
  { key: 'w', action: 'navigate.whatif', description: 'What-If Analysis' },
  { key: 's', action: 'navigate.settings', description: 'Settings' },
  
  // Quick actions
  { key: 'u', action: 'action.upload-transcript', description: 'Upload Transcript' },
  { key: 'n', action: 'action.new-plan', description: 'New Plan' },
  { key: 't', action: 'utility.toggle-theme', description: 'Toggle Theme', shiftKey: true },
  { key: '?', action: 'utility.help', description: 'Show Help', shiftKey: true },
  { key: 's', action: 'utility.search-courses', description: 'Search Courses', metaKey: true },
];

// Default chord sequences (g + key combinations)
const defaultChords: ChordSequence[] = [
  { sequence: ['g', 'd'], action: 'navigate.dashboard', description: 'Go to Dashboard' },
  { sequence: ['g', 'r'], action: 'navigate.requirements', description: 'View Requirements' },
  { sequence: ['g', 'c'], action: 'navigate.courses', description: 'Browse Courses' },
  { sequence: ['g', 'p'], action: 'navigate.planning', description: 'Plan Courses' },
  { sequence: ['g', 't'], action: 'navigate.timeline', description: 'Academic Timeline' },
  { sequence: ['g', 'v'], action: 'navigate.transcript', description: 'View Transcript' },
  { sequence: ['g', 'a'], action: 'navigate.audit', description: 'Audit Report' },
  { sequence: ['g', 'w'], action: 'navigate.whatif', description: 'What-If Analysis' },
  { sequence: ['g', 's'], action: 'navigate.settings', description: 'Settings' },
];

// Custom hook for global hotkeys
export function useHotkeys(
  customHotkeys: HotkeyConfig[] = [],
  customChords: ChordSequence[] = [],
  enabled = true
) {
  const { executeAction } = useQuickActions();
  const chordSequence = useRef<string[]>([]);
  const chordTimeout = useRef<NodeJS.Timeout | null>(null);
  const isEnabled = useRef(enabled);

  // Update enabled state
  useEffect(() => {
    isEnabled.current = enabled;
  }, [enabled]);

  // Reset chord sequence
  const resetChord = useCallback(() => {
    chordSequence.current = [];
    if (chordTimeout.current) {
      clearTimeout(chordTimeout.current);
      chordTimeout.current = null;
    }
  }, []);

  // Handle chord sequence
  const handleChord = useCallback((key: string, allChords: ChordSequence[]) => {
    const currentSequence = [...chordSequence.current, key.toLowerCase()];
    
    // Find matching chord
    const matchingChord = allChords.find(chord => 
      chord.sequence.length === currentSequence.length &&
      chord.sequence.every((k, i) => k === currentSequence[i])
    );

    if (matchingChord) {
      // Exact match - execute action
      executeAction(matchingChord.action);
      resetChord();
      return true;
    }

    // Check if current sequence is a prefix of any chord
    const hasPrefix = allChords.some(chord =>
      chord.sequence.length > currentSequence.length &&
      currentSequence.every((k, i) => k === chord.sequence[i])
    );

    if (hasPrefix) {
      // Continue chord sequence
      chordSequence.current = currentSequence;
      
      // Set timeout to reset chord
      if (chordTimeout.current) {
        clearTimeout(chordTimeout.current);
      }
      chordTimeout.current = setTimeout(() => {
        resetChord();
      }, 1000);
      
      return true;
    }

    // No match and no prefix - reset chord
    resetChord();
    return false;
  }, [executeAction, resetChord]);

  // Handle keydown event
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Check if hotkeys are enabled
    if (!isEnabled.current) return;

    // Skip if target is an input element
    if (event.target && isInputElement(event.target as Element)) {
      return;
    }

    // Skip if any modifier keys for system shortcuts
    if (event.altKey && !event.metaKey && !event.ctrlKey) return;

    const key = event.key.toLowerCase();
    const allHotkeys = [...defaultHotkeys, ...customHotkeys];
    const allChords = [...defaultChords, ...customChords];

    // Handle Ctrl/Cmd+K for command palette (handled by CommandMenu)
    if ((event.metaKey || event.ctrlKey) && key === 'k') {
      return; // Let CommandMenu handle this
    }

    // Check for direct hotkey match (non-chord)
    const hotkeyMatch = allHotkeys.find(hotkey => {
      if (!hotkey.enabled && hotkey.enabled !== undefined) return false;
      
      return (
        hotkey.key.toLowerCase() === key &&
        !!hotkey.metaKey === (event.metaKey || false) &&
        !!hotkey.ctrlKey === (event.ctrlKey || false) &&
        !!hotkey.shiftKey === (event.shiftKey || false) &&
        !!hotkey.altKey === (event.altKey || false)
      );
    });

    if (hotkeyMatch && !event.metaKey && !event.ctrlKey && !event.altKey) {
      // Only handle non-modified keys or specifically configured combinations
      if (hotkeyMatch.preventDefault !== false) {
        event.preventDefault();
      }
      if (hotkeyMatch.stopPropagation) {
        event.stopPropagation();
      }
      
      executeAction(hotkeyMatch.action);
      resetChord();
      return;
    }

    // Handle chord sequences (only for simple key presses)
    if (!event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
      const chordHandled = handleChord(key, allChords);
      if (chordHandled) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }, [executeAction, handleChord, resetChord, customHotkeys, customChords]);

  // Setup event listeners
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown, { capture: true });
    
    // Reset chord on window blur or visibility change
    const handleBlur = () => resetChord();
    const handleVisibilityChange = () => {
      if (document.hidden) resetChord();
    };

    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resetChord();
    };
  }, [handleKeyDown, resetChord]);

  // Public API
  return {
    resetChord,
    currentChord: chordSequence.current,
    isEnabled: isEnabled.current,
    
    // Helper to show available shortcuts
    showHelp: () => {
      const allHotkeys = [...defaultHotkeys, ...customHotkeys];
      const allChords = [...defaultChords, ...customChords];
      
      const shortcutsList = [
        ...allHotkeys.map(h => `${h.key}${h.shiftKey ? ' (Shift)' : ''}: ${h.description || h.action}`),
        ...allChords.map(c => `${c.sequence.join(' → ')}: ${c.description || c.action}`)
      ].join('\n');

      toast({
        title: "Keyboard Shortcuts",
        description: "Cmd/Ctrl+K: Command Palette\ng+d: Dashboard\ng+p: Planning\nu: Upload\nt: Theme\n?: Help",
        duration: 6000,
      });
    }
  };
}

// Hook for specific context hotkeys
export function useContextHotkeys(context: string, hotkeys: HotkeyConfig[] = []) {
  const contextualHotkeys = hotkeys.map(hotkey => ({
    ...hotkey,
    enabled: hotkey.enabled !== false, // Default to enabled
  }));

  return useHotkeys(contextualHotkeys);
}

// Export default hotkeys for reference
export { defaultHotkeys, defaultChords };