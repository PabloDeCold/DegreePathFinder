import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";

// Recent page interface
export interface RecentPage {
  id: string;
  path: string;
  title: string;
  description?: string;
  icon?: string;
  timestamp: number;
  visitCount: number;
}

// Page metadata mapping
const PAGE_METADATA: Record<string, Omit<RecentPage, 'id' | 'path' | 'timestamp' | 'visitCount'>> = {
  '/': {
    title: 'Dashboard',
    description: 'Your academic overview',
    icon: 'Home'
  },
  '/requirements': {
    title: 'Degree Requirements',
    description: 'Track graduation requirements',
    icon: 'GraduationCap'
  },
  '/courses': {
    title: 'Course Catalog',
    description: 'Browse available courses',
    icon: 'BookOpen'
  },
  '/planning': {
    title: 'Course Planning',
    description: 'Plan your course schedule',
    icon: 'Calendar'
  },
  '/timeline': {
    title: 'Academic Timeline',
    description: 'View your academic journey',
    icon: 'Clock'
  },
  '/transcript': {
    title: 'My Transcript',
    description: 'View your academic record',
    icon: 'FileText'
  },
  '/audit': {
    title: 'Audit Report',
    description: 'Graduation requirements audit',
    icon: 'ClipboardList'
  },
  '/what-if': {
    title: 'What-If Analysis',
    description: 'Explore different academic paths',
    icon: 'Calculator'
  },
  '/transfer-credit': {
    title: 'Transfer Credit Evaluation',
    description: 'Evaluate transfer credits',
    icon: 'ArrowLeftRight'
  },
  '/templates': {
    title: 'Program Templates',
    description: 'Degree program templates',
    icon: 'Library'
  },
  '/advisor-dashboard': {
    title: 'Advisor Dashboard',
    description: 'Student progress monitoring',
    icon: 'Users'
  },
  '/transcript-upload': {
    title: 'Upload Transcript',
    description: 'Import official transcript',
    icon: 'Upload'
  },
  '/worksheet-upload': {
    title: 'Upload Worksheet',
    description: 'Import advisor worksheet',
    icon: 'FileUp'
  },
  '/form-104r': {
    title: 'Form 104-R (ROTC)',
    description: 'Military program worksheet',
    icon: 'UserCheck'
  },
  '/ai-guidance': {
    title: 'AI Academic Assistant',
    description: 'Get AI-powered academic guidance',
    icon: 'Bot'
  },
  '/settings': {
    title: 'Settings',
    description: 'Application preferences',
    icon: 'Settings'
  }
};

// Configuration
const MAX_RECENT_PAGES = 15;
const MIN_VISIT_TIME = 2000; // Minimum time on page to count as a visit (2 seconds)
const STORAGE_KEY = 'degree-tracker-recent-pages';

// Hook for managing recent pages
export function useRecentPages() {
  const [location] = useLocation();
  const [recentPages, setRecentPages] = useState<RecentPage[]>([]);
  const [visitStartTime, setVisitStartTime] = useState<number>(Date.now());

  // Load recent pages from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as RecentPage[];
        // Sort by timestamp descending and limit to max
        const sortedPages = parsed
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, MAX_RECENT_PAGES);
        setRecentPages(sortedPages);
      }
    } catch (error) {
      console.warn('Failed to load recent pages from localStorage:', error);
      setRecentPages([]);
    }
  }, []);

  // Save recent pages to localStorage
  const saveToStorage = useCallback((pages: RecentPage[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
    } catch (error) {
      console.warn('Failed to save recent pages to localStorage:', error);
    }
  }, []);

  // Add or update a page in recent pages
  const addRecentPage = useCallback((path: string, timeSpent: number = 0) => {
    // Skip if path is not in our metadata (unknown pages)
    if (!PAGE_METADATA[path]) {
      return;
    }

    // Skip very short visits
    if (timeSpent > 0 && timeSpent < MIN_VISIT_TIME) {
      return;
    }

    const pageMetadata = PAGE_METADATA[path];
    const pageId = path.replace(/^\//, '') || 'dashboard';
    const timestamp = Date.now();

    setRecentPages(prev => {
      // Check if page already exists
      const existingIndex = prev.findIndex(page => page.path === path);
      
      let updatedPages: RecentPage[];
      
      if (existingIndex >= 0) {
        // Update existing page
        const existingPage = prev[existingIndex];
        const updatedPage: RecentPage = {
          ...existingPage,
          timestamp,
          visitCount: existingPage.visitCount + 1
        };
        
        // Remove old entry and add updated one at the beginning
        updatedPages = [
          updatedPage,
          ...prev.slice(0, existingIndex),
          ...prev.slice(existingIndex + 1)
        ];
      } else {
        // Add new page
        const newPage: RecentPage = {
          id: pageId,
          path,
          title: pageMetadata.title,
          description: pageMetadata.description,
          icon: pageMetadata.icon,
          timestamp,
          visitCount: 1
        };
        
        updatedPages = [newPage, ...prev];
      }
      
      // Limit to max pages
      const limitedPages = updatedPages.slice(0, MAX_RECENT_PAGES);
      
      // Save to localStorage
      saveToStorage(limitedPages);
      
      return limitedPages;
    });
  }, [saveToStorage]);

  // Track page visits
  useEffect(() => {
    // Record visit start time
    setVisitStartTime(Date.now());

    // Add to recent pages when leaving the page
    return () => {
      const timeSpent = Date.now() - visitStartTime;
      addRecentPage(location, timeSpent);
    };
  }, [location, addRecentPage, visitStartTime]);

  // Clear all recent pages
  const clearRecentPages = useCallback(() => {
    setRecentPages([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to clear recent pages from localStorage:', error);
    }
  }, []);

  // Remove a specific page from recent pages
  const removeRecentPage = useCallback((path: string) => {
    setRecentPages(prev => {
      const filtered = prev.filter(page => page.path !== path);
      saveToStorage(filtered);
      return filtered;
    });
  }, [saveToStorage]);

  // Get recent pages by category/type
  const getRecentPagesByCategory = useCallback((category: 'planning' | 'records' | 'discovery' | 'admin') => {
    const categoryPaths = {
      planning: ['/planning', '/timeline', '/what-if'],
      records: ['/transcript', '/audit', '/transcript-upload', '/worksheet-upload', '/form-104r'],
      discovery: ['/courses', '/transfer-credit'],
      admin: ['/templates', '/advisor-dashboard', '/settings']
    };

    return recentPages.filter(page => 
      categoryPaths[category]?.includes(page.path)
    );
  }, [recentPages]);

  // Get most visited pages
  const getMostVisitedPages = useCallback((limit: number = 5) => {
    return [...recentPages]
      .sort((a, b) => b.visitCount - a.visitCount)
      .slice(0, limit);
  }, [recentPages]);

  return {
    recentPages,
    addRecentPage,
    clearRecentPages,
    removeRecentPage,
    getRecentPagesByCategory,
    getMostVisitedPages,
    hasRecentPages: recentPages.length > 0
  };
}