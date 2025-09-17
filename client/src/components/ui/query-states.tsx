import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  AlertCircle, 
  RefreshCw, 
  Wifi, 
  WifiOff, 
  Server, 
  ShieldAlert,
  FileX,
  Loader2,
  Database,
  Network
} from "lucide-react";

// Loading skeleton patterns
export function LoadingSkeleton({ 
  variant = "default",
  rows = 3,
  showHeader = false,
  className = ""
}: {
  variant?: "default" | "card" | "table" | "list" | "dashboard";
  rows?: number;
  showHeader?: boolean;
  className?: string;
}) {
  if (variant === "card") {
    return (
      <Card className={className} data-testid="loading-skeleton-card">
        {showHeader && (
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
        )}
        <CardContent className="space-y-3">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (variant === "table") {
    return (
      <div className={`space-y-3 ${className}`} data-testid="loading-skeleton-table">
        {showHeader && <Skeleton className="h-10 w-full" />}
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex space-x-4">
            <Skeleton className="h-12 w-12" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
            <Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "dashboard") {
    return (
      <div className={`space-y-6 ${className}`} data-testid="loading-skeleton-dashboard">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-6 w-16" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-5" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-3" />
                <Skeleton className="h-2 w-full mb-2" />
                <Skeleton className="h-3 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div className={`space-y-2 ${className}`} data-testid="loading-skeleton-list">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center space-x-3 p-3 border rounded-lg">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-1">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
            <Skeleton className="h-6 w-16" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`} data-testid="loading-skeleton-default">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      ))}
    </div>
  );
}

// Centralized loading component with message
export function LoadingState({ 
  message = "Loading...",
  variant = "default",
  size = "md",
  showIcon = true
}: {
  message?: string;
  variant?: "default" | "card" | "inline" | "fullscreen";
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
}) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6", 
    lg: "h-8 w-8"
  };

  const content = (
    <div className="flex items-center gap-3 text-muted-foreground">
      {showIcon && <Loader2 className={`${sizeClasses[size]} animate-spin`} />}
      <span className="font-medium">{message}</span>
    </div>
  );

  if (variant === "card") {
    return (
      <Card data-testid="loading-state-card">
        <CardContent className="flex items-center justify-center py-8">
          {content}
        </CardContent>
      </Card>
    );
  }

  if (variant === "fullscreen") {
    return (
      <div className="flex items-center justify-center h-64" data-testid="loading-state-fullscreen">
        <div className="text-center">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-4" data-testid="loading-state-default">
      {content}
    </div>
  );
}

// Error categorization helper
function getErrorType(error: Error | string): {
  type: 'network' | 'auth' | 'server' | 'client' | 'unknown';
  icon: ReactNode;
  title: string;
  color: string;
} {
  const errorMessage = typeof error === 'string' ? error : error.message;
  
  if (errorMessage.includes('NetworkError') || errorMessage.includes('Failed to fetch') || errorMessage.includes('net::')) {
    return {
      type: 'network',
      icon: <WifiOff className="h-5 w-5" />,
      title: 'Connection Problem',
      color: 'text-orange-600'
    };
  }
  
  if (errorMessage.includes('401') || errorMessage.includes('403') || errorMessage.includes('unauthorized')) {
    return {
      type: 'auth',
      icon: <ShieldAlert className="h-5 w-5" />,
      title: 'Authentication Required',
      color: 'text-red-600'
    };
  }
  
  if (errorMessage.includes('500') || errorMessage.includes('502') || errorMessage.includes('503') || errorMessage.includes('504')) {
    return {
      type: 'server',
      icon: <Server className="h-5 w-5" />,
      title: 'Server Error',
      color: 'text-red-600'
    };
  }
  
  if (errorMessage.includes('400') || errorMessage.includes('404') || errorMessage.includes('422')) {
    return {
      type: 'client',
      icon: <FileX className="h-5 w-5" />,
      title: 'Request Error',
      color: 'text-yellow-600'
    };
  }
  
  return {
    type: 'unknown',
    icon: <AlertCircle className="h-5 w-5" />,
    title: 'Something went wrong',
    color: 'text-red-600'
  };
}

// Comprehensive error state component
export function ErrorState({
  error,
  onRetry,
  title,
  description,
  variant = "default",
  showRetry = true,
  retryLabel = "Try Again",
  retryLoading = false,
  children
}: {
  error: Error | string;
  onRetry?: () => void;
  title?: string;
  description?: string;
  variant?: "default" | "card" | "inline" | "minimal";
  showRetry?: boolean;
  retryLabel?: string;
  retryLoading?: boolean;
  children?: ReactNode;
}) {
  const errorInfo = getErrorType(error);
  const errorMessage = typeof error === 'string' ? error : error.message;

  // Generate user-friendly messages based on error type
  const getUserFriendlyMessage = () => {
    switch (errorInfo.type) {
      case 'network':
        return description || "Please check your internet connection and try again.";
      case 'auth':
        return description || "Please sign in again to access this information.";
      case 'server':
        return description || "Our servers are experiencing issues. Please try again in a few moments.";
      case 'client':
        return description || "There was a problem with your request. Please check your input and try again.";
      default:
        return description || "An unexpected error occurred. Please try again or contact support if the problem persists.";
    }
  };

  const content = (
    <div className="text-center space-y-4">
      <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full bg-muted ${errorInfo.color}`}>
        {errorInfo.icon}
      </div>
      <div className="space-y-2">
        <h3 className="font-semibold text-lg" data-testid="error-title">
          {title || errorInfo.title}
        </h3>
        <p className="text-muted-foreground" data-testid="error-description">
          {getUserFriendlyMessage()}
        </p>
        {import.meta.env.DEV && (
          <details className="text-left mt-4">
            <summary className="text-xs text-muted-foreground cursor-pointer">
              Technical Details (Development)
            </summary>
            <pre className="text-xs text-muted-foreground mt-2 p-2 bg-muted rounded whitespace-pre-wrap">
              {errorMessage}
            </pre>
          </details>
        )}
      </div>
      {children}
      {showRetry && onRetry && (
        <div className="flex justify-center gap-3">
          <Button 
            onClick={onRetry}
            disabled={retryLoading}
            data-testid="button-retry"
          >
            {retryLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Retrying...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                {retryLabel}
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );

  if (variant === "card") {
    return (
      <Card data-testid="error-state-card">
        <CardContent className="py-8">
          {content}
        </CardContent>
      </Card>
    );
  }

  if (variant === "inline") {
    return (
      <Alert variant="destructive" data-testid="error-state-inline">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <div className="space-y-2">
            <p className="font-medium">{title || errorInfo.title}</p>
            <p>{getUserFriendlyMessage()}</p>
            {showRetry && onRetry && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={onRetry}
                disabled={retryLoading}
                className="mt-2"
                data-testid="button-retry-inline"
              >
                {retryLoading ? (
                  <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                ) : (
                  <RefreshCw className="w-3 h-3 mr-1" />
                )}
                {retryLabel}
              </Button>
            )}
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  if (variant === "minimal") {
    return (
      <div className="text-center py-4" data-testid="error-state-minimal">
        <p className="text-sm text-muted-foreground">{getUserFriendlyMessage()}</p>
        {showRetry && onRetry && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onRetry}
            disabled={retryLoading}
            className="mt-2"
            data-testid="button-retry-minimal"
          >
            <RefreshCw className="w-3 h-3 mr-1" />
            {retryLabel}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="py-8" data-testid="error-state-default">
      {content}
    </div>
  );
}

// Empty state component
export function EmptyState({
  icon,
  title,
  description,
  action,
  actionLabel,
  onAction,
  variant = "default",
  className = ""
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  variant?: "default" | "card" | "minimal";
  className?: string;
}) {
  const content = (
    <div className="text-center space-y-4">
      {icon && (
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted text-muted-foreground">
          {icon}
        </div>
      )}
      <div className="space-y-2">
        <h3 className="font-semibold text-lg" data-testid="empty-state-title">
          {title}
        </h3>
        {description && (
          <p className="text-muted-foreground text-sm" data-testid="empty-state-description">
            {description}
          </p>
        )}
      </div>
      {action || (onAction && actionLabel) ? (
        <div className="pt-2">
          {action || (
            <Button onClick={onAction} data-testid="empty-state-action">
              {actionLabel}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );

  if (variant === "card") {
    return (
      <Card className={className} data-testid="empty-state-card">
        <CardContent className="py-8">
          {content}
        </CardContent>
      </Card>
    );
  }

  if (variant === "minimal") {
    return (
      <div className={`text-center py-4 ${className}`} data-testid="empty-state-minimal">
        <p className="text-sm text-muted-foreground">{description || title}</p>
        {action || (onAction && actionLabel) ? (
          <div className="mt-2">
            {action || (
              <Button variant="ghost" size="sm" onClick={onAction}>
                {actionLabel}
              </Button>
            )}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`py-8 ${className}`} data-testid="empty-state-default">
      {content}
    </div>
  );
}

// Connection status indicator
export function ConnectionStatus({ 
  isOnline = true,
  className = ""
}: {
  isOnline?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-2 text-xs ${className}`}>
      {isOnline ? (
        <>
          <Wifi className="w-3 h-3 text-green-600" />
          <span className="text-green-600">Connected</span>
        </>
      ) : (
        <>
          <WifiOff className="w-3 h-3 text-red-600" />
          <span className="text-red-600">Offline</span>
        </>
      )}
    </div>
  );
}