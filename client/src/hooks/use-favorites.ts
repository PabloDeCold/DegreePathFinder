import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";

// Favorite item interface
export interface FavoriteItem {
  id: string;
  type: 'page' | 'course' | 'template' | 'tool';
  path?: string; // For pages
  title: string;
  description?: string;
  icon?: string;
  metadata?: {
    courseCode?: string;
    templateId?: string;
    category?: string;
    tags?: string[];
  };
  dateAdded: number;
  lastAccessed?: number;
  accessCount: number;
}

// Favorite categories for organization
export type FavoriteCategory = 'all' | 'pages' | 'courses' | 'templates' | 'tools';

// Configuration
const STORAGE_KEY = 'degree-tracker-favorites';
const MAX_FAVORITES = 50;

// Hook for managing favorites
export function useFavorites() {
  const [location] = useLocation();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);

  // Load favorites from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as FavoriteItem[];
        // Sort by date added descending and limit to max
        const sortedFavorites = parsed
          .sort((a, b) => b.dateAdded - a.dateAdded)
          .slice(0, MAX_FAVORITES);
        setFavorites(sortedFavorites);
      }
    } catch (error) {
      console.warn('Failed to load favorites from localStorage:', error);
      setFavorites([]);
    }
  }, []);

  // Save favorites to localStorage
  const saveToStorage = useCallback((items: FavoriteItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.warn('Failed to save favorites to localStorage:', error);
    }
  }, []);

  // Add item to favorites
  const addFavorite = useCallback((item: Omit<FavoriteItem, 'dateAdded' | 'accessCount'>) => {
    const newFavorite: FavoriteItem = {
      ...item,
      dateAdded: Date.now(),
      accessCount: 0
    };

    setFavorites(prev => {
      // Check if item already exists
      const existingIndex = prev.findIndex(fav => fav.id === item.id);
      
      if (existingIndex >= 0) {
        // Already exists, don't add duplicate
        return prev;
      }
      
      const updatedFavorites = [newFavorite, ...prev].slice(0, MAX_FAVORITES);
      saveToStorage(updatedFavorites);
      return updatedFavorites;
    });
  }, [saveToStorage]);

  // Remove item from favorites
  const removeFavorite = useCallback((id: string) => {
    setFavorites(prev => {
      const filtered = prev.filter(item => item.id !== id);
      saveToStorage(filtered);
      return filtered;
    });
  }, [saveToStorage]);

  // Toggle favorite status
  const toggleFavorite = useCallback((item: Omit<FavoriteItem, 'dateAdded' | 'accessCount'>) => {
    const exists = favorites.some(fav => fav.id === item.id);
    if (exists) {
      removeFavorite(item.id);
    } else {
      addFavorite(item);
    }
  }, [favorites, addFavorite, removeFavorite]);

  // Check if item is favorited
  const isFavorite = useCallback((id: string) => {
    return favorites.some(fav => fav.id === id);
  }, [favorites]);

  // Access a favorite (update access count and last accessed)
  const accessFavorite = useCallback((id: string) => {
    setFavorites(prev => {
      const updated = prev.map(item => 
        item.id === id 
          ? { 
              ...item, 
              lastAccessed: Date.now(), 
              accessCount: item.accessCount + 1 
            }
          : item
      );
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  // Get favorites by category
  const getFavoritesByCategory = useCallback((category: FavoriteCategory) => {
    if (category === 'all') {
      return favorites;
    }
    
    return favorites.filter(item => {
      switch (category) {
        case 'pages':
          return item.type === 'page';
        case 'courses':
          return item.type === 'course';
        case 'templates':
          return item.type === 'template';
        case 'tools':
          return item.type === 'tool';
        default:
          return true;
      }
    });
  }, [favorites]);

  // Get most accessed favorites
  const getMostAccessedFavorites = useCallback((limit: number = 5) => {
    return [...favorites]
      .sort((a, b) => b.accessCount - a.accessCount)
      .slice(0, limit);
  }, [favorites]);

  // Get recently added favorites
  const getRecentlyAddedFavorites = useCallback((limit: number = 5) => {
    return [...favorites]
      .sort((a, b) => b.dateAdded - a.dateAdded)
      .slice(0, limit);
  }, [favorites]);

  // Search favorites
  const searchFavorites = useCallback((query: string) => {
    const lowercaseQuery = query.toLowerCase().trim();
    if (!lowercaseQuery) return favorites;

    return favorites.filter(item => {
      const searchableText = [
        item.title,
        item.description,
        item.metadata?.courseCode,
        item.metadata?.category,
        ...(item.metadata?.tags || [])
      ].join(' ').toLowerCase();
      
      return searchableText.includes(lowercaseQuery);
    });
  }, [favorites]);

  // Clear all favorites
  const clearFavorites = useCallback(() => {
    setFavorites([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to clear favorites from localStorage:', error);
    }
  }, []);

  // Export favorites
  const exportFavorites = useCallback(() => {
    const dataStr = JSON.stringify(favorites, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `degree-tracker-favorites-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [favorites]);

  // Import favorites
  const importFavorites = useCallback((file: File) => {
    return new Promise<boolean>((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const importedFavorites = JSON.parse(content) as FavoriteItem[];
          
          // Validate imported data
          if (Array.isArray(importedFavorites)) {
            setFavorites(prev => {
              // Merge with existing, avoiding duplicates
              const merged = [...prev];
              
              importedFavorites.forEach(imported => {
                if (!merged.some(existing => existing.id === imported.id)) {
                  merged.push(imported);
                }
              });
              
              const limited = merged.slice(0, MAX_FAVORITES);
              saveToStorage(limited);
              return limited;
            });
            resolve(true);
          } else {
            resolve(false);
          }
        } catch (error) {
          console.error('Failed to import favorites:', error);
          resolve(false);
        }
      };
      reader.readAsText(file);
    });
  }, [saveToStorage]);

  // Get current page favorite info (for add/remove current page)
  const getCurrentPageFavoriteInfo = useCallback(() => {
    // Page metadata for current location
    const PAGE_METADATA: Record<string, Omit<FavoriteItem, 'id' | 'dateAdded' | 'accessCount'>> = {
      '/': {
        type: 'page',
        path: '/',
        title: 'Dashboard',
        description: 'Your academic overview',
        icon: 'Home'
      },
      '/requirements': {
        type: 'page',
        path: '/requirements',
        title: 'Degree Requirements',
        description: 'Track graduation requirements',
        icon: 'GraduationCap'
      },
      '/courses': {
        type: 'page',
        path: '/courses',
        title: 'Course Catalog',
        description: 'Browse available courses',
        icon: 'BookOpen'
      },
      '/planning': {
        type: 'page',
        path: '/planning',
        title: 'Course Planning',
        description: 'Plan your course schedule',
        icon: 'Calendar'
      },
      '/timeline': {
        type: 'page',
        path: '/timeline',
        title: 'Academic Timeline',
        description: 'View your academic journey',
        icon: 'Clock'
      },
      '/transcript': {
        type: 'page',
        path: '/transcript',
        title: 'My Transcript',
        description: 'View your academic record',
        icon: 'FileText'
      },
      '/audit': {
        type: 'page',
        path: '/audit',
        title: 'Audit Report',
        description: 'Graduation requirements audit',
        icon: 'ClipboardList'
      },
      '/what-if': {
        type: 'page',
        path: '/what-if',
        title: 'What-If Analysis',
        description: 'Explore different academic paths',
        icon: 'Calculator'
      },
      '/transfer-credit': {
        type: 'page',
        path: '/transfer-credit',
        title: 'Transfer Credit Evaluation',
        description: 'Evaluate transfer credits',
        icon: 'ArrowLeftRight'
      },
      '/templates': {
        type: 'page',
        path: '/templates',
        title: 'Program Templates',
        description: 'Degree program templates',
        icon: 'Library'
      }
    };

    const pageMetadata = PAGE_METADATA[location];
    if (!pageMetadata) return null;

    const pageId = location.replace(/^\//, '') || 'dashboard';
    return {
      ...pageMetadata,
      id: pageId
    };
  }, [location]);

  // Add/remove current page from favorites
  const toggleCurrentPageFavorite = useCallback(() => {
    const pageInfo = getCurrentPageFavoriteInfo();
    if (pageInfo) {
      toggleFavorite(pageInfo);
    }
  }, [getCurrentPageFavoriteInfo, toggleFavorite]);

  // Check if current page is favorited
  const isCurrentPageFavorite = useCallback(() => {
    const pageInfo = getCurrentPageFavoriteInfo();
    return pageInfo ? isFavorite(pageInfo.id) : false;
  }, [getCurrentPageFavoriteInfo, isFavorite]);

  return {
    favorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    accessFavorite,
    getFavoritesByCategory,
    getMostAccessedFavorites,
    getRecentlyAddedFavorites,
    searchFavorites,
    clearFavorites,
    exportFavorites,
    importFavorites,
    toggleCurrentPageFavorite,
    isCurrentPageFavorite,
    getCurrentPageFavoriteInfo,
    hasFavorites: favorites.length > 0,
    favoritesCount: favorites.length
  };
}