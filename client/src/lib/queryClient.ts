import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

function getAuthToken(): string | null {
  // In development, provide a mock token if no real token exists
  const realToken = localStorage.getItem('token');
  
  if (import.meta.env.DEV && !realToken) {
    console.log('Development mode: Using mock authentication token');
    return 'dev-mock-token';
  }
  
  return realToken;
}

// JWT decoding utility (basic base64 decode - no validation)
function decodeJWTPayload(token: string): any {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

// Create stable mock auth context for development (cached to prevent infinite re-renders)
const mockAuthContext = {
  userId: 'dev-user-001',
  tenantId: 'mock-university-tenant', // Match server mock tenant
  role: 'student',
  studentId: 'fc376996-defd-419b-8260-1e7bc3db4749' // Match server mock studentId
};

function createMockAuthContext(): { userId: string; tenantId: string; role: string; studentId?: string } {
  return mockAuthContext;
}

export function getAuthContext(): { userId: string; tenantId: string; role: string; studentId?: string } | null {
  const token = getAuthToken();
  
  // Handle development mock token
  if (import.meta.env.DEV && token === 'dev-mock-token') {
    console.log('Development mode: Using mock authentication context');
    return createMockAuthContext();
  }
  
  if (!token) return null;
  
  const payload = decodeJWTPayload(token);
  if (!payload) return null;
  
  return {
    userId: payload.userId,
    tenantId: payload.tenantId,
    role: payload.role,
    studentId: payload.studentId // Include studentId from JWT payload
  };
}

function createAuthHeaders(additionalHeaders?: Record<string, string>): HeadersInit {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...additionalHeaders
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: createAuthHeaders(),
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    let url: string;
    
    // Handle different query key structures
    if (queryKey.length === 1) {
      // Simple URL: ["/api/templates"]
      url = queryKey[0] as string;
    } else if (queryKey.length === 2 && typeof queryKey[1] === 'object' && queryKey[1] !== null) {
      // URL with query params: ["/api/templates", { filters }]
      const [baseUrl, params] = queryKey;
      url = baseUrl as string;
      
      const searchParams = new URLSearchParams();
      Object.entries(params as Record<string, any>).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (typeof value === 'object' && !Array.isArray(value)) {
            // Handle nested objects by flattening or JSON encoding
            Object.entries(value).forEach(([nestedKey, nestedValue]) => {
              if (nestedValue !== undefined && nestedValue !== null && nestedValue !== '') {
                searchParams.append(`${key}.${nestedKey}`, String(nestedValue));
              }
            });
          } else {
            searchParams.append(key, String(value));
          }
        }
      });
      
      if (searchParams.toString()) {
        url += `?${searchParams.toString()}`;
      }
    } else {
      // Legacy behavior for complex query keys - just join non-object parts
      const urlParts = queryKey.filter((part, index) => 
        typeof part === 'string' || (typeof part !== 'object' && index === 0)
      );
      url = urlParts.join("/") as string;
    }

    const res = await fetch(url, {
      headers: createAuthHeaders(),
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes instead of Infinity
      retry: (failureCount, error) => {
        // Don't retry on authentication errors
        if (error.message.includes('401') || error.message.includes('403')) {
          return false;
        }
        // Don't retry on client errors (4xx except auth)
        if (error.message.includes('400') || error.message.includes('404')) {
          return false;
        }
        // Retry up to 2 times for network errors and server errors
        return failureCount < 2;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    mutations: {
      retry: (failureCount, error) => {
        // Don't retry mutations on client errors
        if (error.message.includes('400') || error.message.includes('401') || 
            error.message.includes('403') || error.message.includes('404')) {
          return false;
        }
        // Only retry once for mutations on server errors
        return failureCount < 1;
      },
      retryDelay: 1000,
    },
  },
});
