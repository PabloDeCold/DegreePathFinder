import { useQuery, useMutation, UseQueryOptions, UseMutationOptions, UseQueryResult, UseMutationResult } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useRef } from "react";

// Extended query result with standardized error handling
export interface StandardizedQueryResult<TData> {
  // Core query properties
  data: TData | undefined;
  error: Error | null;
  isLoading: boolean;
  isFetching: boolean;
  isRefetching: boolean;
  refetch: () => Promise<any>;
  // Convenience flags for UI states
  isEmpty: boolean;
  hasError: boolean;
  isRetrying: boolean;
  // Enhanced retry function
  retryWithToast: () => void;
}

// Standardized query hook with consistent error handling
export function useStandardizedQuery<TData>(
  options: UseQueryOptions<TData> & {
    // Custom options for standardized behavior
    showToastOnError?: boolean;
    showToastOnRetry?: boolean;
    emptyDataCheck?: (data: TData) => boolean;
    errorTitle?: string;
    retryMessage?: string;
  }
): StandardizedQueryResult<TData> {
  const { toast } = useToast();
  
  const {
    showToastOnError = false,
    showToastOnRetry = false,
    emptyDataCheck,
    errorTitle,
    retryMessage = "Retrying...",
    ...queryOptions
  } = options;

  const queryResult = useQuery<TData>({
    ...queryOptions,
    meta: {
      ...queryOptions.meta,
      showToastOnError,
      errorTitle,
    }
  });

  // Check if data is empty
  const isEmpty = queryResult.data != null && emptyDataCheck 
    ? emptyDataCheck(queryResult.data)
    : queryResult.data != null && (
        (Array.isArray(queryResult.data) && queryResult.data.length === 0) ||
        (typeof queryResult.data === 'object' && Object.keys(queryResult.data).length === 0)
      );

  // Enhanced retry function with toast notification
  const retryWithToast = () => {
    if (showToastOnRetry) {
      toast({
        title: retryMessage,
        description: "Attempting to reload data...",
      });
    }
    queryResult.refetch();
  };

  // Track error state to prevent duplicate toasts
  const lastErrorRef = useRef<string | null>(null);

  // Show error toast if enabled and there's an error (using useEffect to prevent render loops)
  useEffect(() => {
    if (showToastOnError && queryResult.error && !queryResult.isFetching) {
      const errorMessage = queryResult.error.message;
      // Only show toast if this is a new error
      if (lastErrorRef.current !== errorMessage) {
        lastErrorRef.current = errorMessage;
        toast({
          title: errorTitle || "Failed to load data",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } else if (!queryResult.error) {
      // Reset error tracking when error clears
      lastErrorRef.current = null;
    }
  }, [queryResult.error?.message, showToastOnError, errorTitle, queryResult.isFetching, toast]);

  return {
    data: queryResult.data,
    error: queryResult.error,
    isLoading: queryResult.isLoading,
    isFetching: queryResult.isFetching,
    isRefetching: queryResult.isRefetching,
    refetch: queryResult.refetch,
    isEmpty,
    hasError: !!queryResult.error,
    isRetrying: queryResult.isFetching && queryResult.isRefetching,
    retryWithToast,
  };
}

// Standardized mutation hook with consistent error handling
export function useStandardizedMutation<TData, TVariables>(
  options: UseMutationOptions<TData, Error, TVariables> & {
    // Custom options for standardized behavior
    showSuccessToast?: boolean;
    showErrorToast?: boolean;
    successTitle?: string;
    successDescription?: string;
    errorTitle?: string;
    onSuccessMessage?: (data: TData) => string;
    onErrorMessage?: (error: Error) => string;
  }
): UseMutationResult<TData, Error, TVariables> {
  const { toast } = useToast();
  
  const {
    showSuccessToast = false,
    showErrorToast = true,
    successTitle,
    successDescription,
    errorTitle,
    onSuccessMessage,
    onErrorMessage,
    onSuccess,
    onError,
    ...mutationOptions
  } = options;

  return useMutation<TData, Error, TVariables>({
    ...mutationOptions,
    onSuccess: (data, variables, context) => {
      // Show success toast if enabled
      if (showSuccessToast) {
        const message = onSuccessMessage ? onSuccessMessage(data) : successDescription;
        toast({
          title: successTitle || "Success",
          description: message || "Operation completed successfully",
        });
      }
      
      // Call original onSuccess if provided
      onSuccess?.(data, variables, context);
    },
    onError: (error, variables, context) => {
      // Show error toast if enabled
      if (showErrorToast) {
        const message = onErrorMessage ? onErrorMessage(error) : error.message;
        toast({
          title: errorTitle || "Operation failed",
          description: message,
          variant: "destructive",
        });
      }
      
      // Call original onError if provided
      onError?.(error, variables, context);
    },
  });
}

// Common query configurations for different data types
export const QueryConfigs = {
  // Student data - changes frequently
  student: {
    staleTime: 2 * 60 * 1000, // 2 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  },
  
  // Students list for advisors - changes frequently
  students: {
    staleTime: 2 * 60 * 1000, // 2 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  },
  
  // Course catalog - changes infrequently
  courses: {
    staleTime: 30 * 60 * 1000, // 30 minutes
    cacheTime: 60 * 60 * 1000, // 1 hour
  },
  
  // Progress data - changes moderately
  progress: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 15 * 60 * 1000, // 15 minutes
  },
  
  // Dashboard data - changes frequently
  dashboard: {
    staleTime: 1 * 60 * 1000, // 1 minute
    cacheTime: 5 * 60 * 1000, // 5 minutes
  },
  
  // Alert data - should be fresh
  alerts: {
    staleTime: 30 * 1000, // 30 seconds
    cacheTime: 2 * 60 * 1000, // 2 minutes
  },
  
  // Template data - rarely changes
  templates: {
    staleTime: 30 * 60 * 1000, // 30 minutes
    cacheTime: 60 * 60 * 1000, // 1 hour
  },
  
  // AI responses - should be fresh
  ai: {
    staleTime: 0, // Always fresh
    cacheTime: 5 * 60 * 1000, // 5 minutes
  },
  
  // Static data - rarely changes
  static: {
    staleTime: 60 * 60 * 1000, // 1 hour
    cacheTime: 24 * 60 * 60 * 1000, // 24 hours
  }
};

// Utility functions for common query patterns
export function createStandardizedAPIQuery<TData>(
  endpoint: string,
  config: {
    method?: string;
    body?: any;
    enabled?: boolean;
    staleTime?: number;
    showToastOnError?: boolean;
    errorTitle?: string;
    emptyDataCheck?: (data: TData) => boolean;
  } = {}
) {
  const {
    method = 'GET',
    body,
    enabled = true,
    staleTime = QueryConfigs.student.staleTime,
    showToastOnError = false,
    errorTitle,
    emptyDataCheck
  } = config;

  return {
    queryKey: [endpoint, body].filter(Boolean),
    queryFn: async () => {
      const response = await apiRequest(method, endpoint, body);
      return response.json();
    },
    enabled,
    staleTime,
    showToastOnError,
    errorTitle,
    emptyDataCheck
  } as const;
}

// Common query key builders for consistency
export const QueryKeys = {
  students: (studentId?: string) => studentId 
    ? ['/api/students', studentId] as const
    : ['/api/students'] as const,
    
  studentProgress: (studentId: string) => 
    ['/api/students', studentId, 'progress'] as const,
    
  studentEnrollments: (studentId: string) => 
    ['/api/students', studentId, 'enrollments'] as const,
    
  courses: (filters?: Record<string, any>) => 
    filters ? ['/api/courses', filters] as const : ['/api/courses'] as const,
    
  courseDetails: (courseId: string) => 
    ['/api/courses', courseId] as const,
    
  gamification: (studentId: string) => 
    ['/api/gamification', studentId] as const,
    
  achievements: (studentId: string) => 
    ['/api/achievements', studentId] as const,
    
  aiHealth: () => ['/api/ai/health'] as const,
  
  aiChat: (studentId: string, context?: any) => 
    ['/api/ai/chat', studentId, context].filter(Boolean) as const,
};

// Higher-order component for query error boundaries
export function withQueryErrorBoundary<T>(
  Component: React.ComponentType<T>,
  fallback?: React.ComponentType<{ error: Error; retry: () => void }>
) {
  return function WrappedComponent(props: T) {
    // This would need React Error Boundary implementation
    // For now, returning the component as-is
    // @ts-ignore - JSX transformed by Vite
    return Component(props);
  };
}