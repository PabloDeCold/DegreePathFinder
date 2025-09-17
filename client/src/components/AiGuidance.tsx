import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  AlertTriangle, 
  Bot, 
  Send, 
  User, 
  Lightbulb, 
  MessageCircle, 
  Sparkles,
  WifiOff,
  RefreshCw,
  Clock,
  AlertCircle,
  CheckCircle,
  Loader2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import type { AiChatMessage, CourseRecommendation, CareerInsight, AcademicResearchResponse } from "@shared/schema";

interface ChatMessage extends AiChatMessage {
  id: string;
  timestamp: Date;
  isError?: boolean;
  isFallback?: boolean;
  retryCount?: number;
}

interface AiServiceHealth {
  status: 'healthy' | 'degraded' | 'recovering' | 'unavailable' | 'error';
  serviceName: string;
  responseTime?: number;
  lastError?: string;
}

interface AiGuidanceProps {
  studentId: string;
  variant?: "full" | "compact" | "embedded";
  initialQuestion?: string;
  context?: {
    major?: string;
    degreeLevel?: string;
    currentCourses?: string[];
    scenario?: {
      targetMajor?: string;
      targetDegreeLevel?: string;
      targetConcentration?: string;
    };
  };
}

// Enhanced error boundary component
function AIErrorBoundary({ children, onError }: { children: React.ReactNode; onError?: (error: Error) => void }) {
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      setHasError(true);
      setError(new Error(event.message));
      onError?.(new Error(event.message));
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, [onError]);

  if (hasError) {
    return (
      <Alert className="border-orange-200 bg-orange-50">
        <AlertCircle className="h-4 w-4 text-orange-600" />
        <AlertDescription className="text-orange-800">
          <div className="space-y-2">
            <p className="font-medium">AI Assistant temporarily unavailable</p>
            <p className="text-sm">
              We're experiencing technical difficulties. Please try again later or contact your academic advisor for immediate assistance.
            </p>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => { setHasError(false); setError(null); }}
              className="mt-2"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  return <>{children}</>;
}

export function AiGuidance({ 
  studentId, 
  variant = "full", 
  initialQuestion,
  context 
}: AiGuidanceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState(initialQuestion || "");
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'degraded' | 'disconnected'>('connected');
  const [serviceHealth, setServiceHealth] = useState<AiServiceHealth | null>(null);
  const [retryAttempts, setRetryAttempts] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Quick start suggestions with more comprehensive options
  const quickSuggestions = [
    "What courses should I take next semester?",
    "What career opportunities are available in my field?", 
    "How can I improve my academic performance?",
    "What skills should I develop for my career goals?",
    "Help me plan my degree completion timeline",
    "What internships align with my major?"
  ];

  // Fallback messages for when AI services are unavailable
  const fallbackResponses = {
    courses: "I'm temporarily unable to provide AI-powered course recommendations. Please consult with your academic advisor or check your degree audit for guidance on your next courses.",
    career: "Career guidance is temporarily unavailable. You can explore career resources through your institution's career center or visit professional networking sites for industry insights.",
    general: "I'm currently experiencing technical difficulties and can't provide AI assistance. For immediate help, please contact your academic advisor or student services office."
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Check AI service health
  const { data: healthData, isError: healthError } = useQuery({
    queryKey: ['/api/ai/health'],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/ai/health");
      return response.json();
    },
    refetchInterval: 30000, // Check every 30 seconds
    retry: false,
    onSuccess: (data) => {
      const overallStatus = data?.status || 'error';
      setConnectionStatus(overallStatus === 'healthy' ? 'connected' : 
                        overallStatus === 'degraded' ? 'degraded' : 'disconnected');
      
      // Set service health for Perplexity (primary AI service for chat)
      if (data?.services?.perplexity) {
        setServiceHealth({
          status: data.services.perplexity.status,
          serviceName: 'perplexity',
          responseTime: data.services.perplexity.health?.averageResponseTime,
          lastError: data.services.perplexity.health?.lastError
        });
      }
    },
    onError: () => {
      setConnectionStatus('disconnected');
      setServiceHealth({
        status: 'error',
        serviceName: 'perplexity',
        lastError: 'Unable to check service status'
      });
    }
  });

  const formatContent = (content: string) => {
    return content.split('\n').map((line, index) => (
      <span key={index}>
        {line}
        {index < content.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  const createFallbackMessage = (originalMessage: string): ChatMessage => {
    let fallbackContent = fallbackResponses.general;
    
    if (originalMessage.toLowerCase().includes('course')) {
      fallbackContent = fallbackResponses.courses;
    } else if (originalMessage.toLowerCase().includes('career')) {
      fallbackContent = fallbackResponses.career;
    }

    return {
      id: Date.now().toString() + "_fallback",
      role: "assistant",
      content: fallbackContent,
      timestamp: new Date(),
      isFallback: true
    };
  };

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      setRetryAttempts(prev => prev + 1);
      
      // Add timeout handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
      }, 45000); // 45 second timeout

      try {
        const response = await apiRequest("POST", "/api/ai/chat", {
          message,
          studentId,
          context: {
            ...context,
            variant,
          },
        }, {
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      } catch (error) {
        clearTimeout(timeoutId);
        
        if (error instanceof Error) {
          if (error.name === 'AbortError') {
            throw new Error('Request timed out - AI service is taking too long to respond');
          }
          throw error;
        }
        throw new Error('Unknown error occurred');
      }
    },
    onSuccess: (data, variables) => {
      setRetryAttempts(0);
      
      if (data.success) {
        const assistantMessage: ChatMessage = {
          id: Date.now().toString() + "_assistant",
          role: "assistant",
          content: data.response,
          timestamp: new Date(),
          citations: data.citations,
          isFallback: data.usedFallback || false
        };
        setMessages((prev) => [...prev, assistantMessage]);
        
        // Show toast if fallback was used
        if (data.usedFallback) {
          toast({
            title: "Limited AI Response",
            description: "AI service is temporarily limited. Response provided using backup system.",
            variant: "default",
          });
        }
      } else {
        // Server returned error but didn't throw
        throw new Error(data.error || 'AI service returned an error');
      }
    },
    onError: (error: Error, variables) => {
      console.error("Chat error:", error);
      
      let errorMessage = "Failed to get AI response";
      let shouldUseFallback = false;
      
      if (error.message.includes('timeout') || error.message.includes('timed out')) {
        errorMessage = "AI service is taking too long to respond";
        shouldUseFallback = true;
      } else if (error.message.includes('network') || error.message.includes('fetch')) {
        errorMessage = "Connection to AI service failed";
        shouldUseFallback = true;
      } else if (error.message.includes('500') || error.message.includes('503')) {
        errorMessage = "AI service is temporarily unavailable";
        shouldUseFallback = true;
      }
      
      if (shouldUseFallback && retryAttempts < 3) {
        // Add fallback message instead of just showing error
        const fallbackMessage = createFallbackMessage(variables);
        setMessages((prev) => [...prev, fallbackMessage]);
        
        toast({
          title: "AI Assistant Offline",
          description: "Using backup response. Normal service will resume shortly.",
          variant: "default",
        });
      } else {
        // Add error message to chat
        const errorMessage: ChatMessage = {
          id: Date.now().toString() + "_error",
          role: "assistant",
          content: "I'm sorry, but I'm currently unable to provide assistance due to technical difficulties. Please try again later or contact your academic advisor for immediate help.",
          timestamp: new Date(),
          isError: true
        };
        setMessages((prev) => [...prev, errorMessage]);
        
        toast({
          title: "AI Service Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    },
    onSettled: () => {
      setIsLoading(false);
    },
  });

  const handleSendMessage = (messageText?: string) => {
    const text = messageText || inputMessage.trim();
    if (!text) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString() + "_user",
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);
    chatMutation.mutate(text);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-600';
      case 'degraded': return 'text-yellow-600';
      case 'disconnected': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected': return <CheckCircle className="w-4 h-4" />;
      case 'degraded': return <AlertTriangle className="w-4 h-4" />;
      case 'disconnected': return <WifiOff className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusMessage = () => {
    switch (connectionStatus) {
      case 'connected': return 'AI Assistant Ready';
      case 'degraded': return 'AI Assistant (Limited)';
      case 'disconnected': return 'AI Assistant Offline';
      default: return 'AI Assistant Status Unknown';
    }
  };

  return (
    <AIErrorBoundary onError={(error) => console.error('AI Guidance Error:', error)}>
      <div className="space-y-6">
        {/* AI Chat */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-primary" />
                AI Assistant
              </div>
              <div className={`flex items-center gap-2 text-sm ${getStatusColor()}`}>
                {getStatusIcon()}
                <span>{getStatusMessage()}</span>
              </div>
            </CardTitle>
            
            {/* Service Health Warning */}
            {connectionStatus !== 'connected' && (
              <Alert className="border-yellow-200 bg-yellow-50">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  {connectionStatus === 'degraded' 
                    ? "AI services are running with limited functionality. Responses may be slower or use fallback content."
                    : "AI services are currently unavailable. You'll receive basic guidance until services are restored."
                  }
                </AlertDescription>
              </Alert>
            )}
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Messages */}
            {messages.length > 0 ? (
              <ScrollArea className="h-64 p-4 border rounded-lg">
                <div className="space-y-4">
                  {messages.slice(-5).map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${
                        message.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-3 ${
                          message.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : message.isError
                            ? "bg-red-50 border border-red-200"
                            : message.isFallback
                            ? "bg-yellow-50 border border-yellow-200"
                            : "bg-muted"
                        }`}
                      >
                        <div className="text-sm space-y-2">
                          {formatContent(message.content)}
                          
                          {/* Message metadata */}
                          <div className="flex items-center gap-2 text-xs opacity-75 pt-2">
                            {message.isFallback && (
                              <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Backup Response
                              </Badge>
                            )}
                            {message.isError && (
                              <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                Service Error
                              </Badge>
                            )}
                            {message.citations && message.citations.length > 0 && (
                              <span className="border-t pt-1">
                                {message.citations.length} source{message.citations.length > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Loading indicator */}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-muted rounded-lg p-3 max-w-[80%]">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          AI is thinking...
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Ask me anything about your academic journey!</p>
                
                {/* Quick suggestions for first-time users */}
                <div className="mt-4 grid grid-cols-1 gap-2 max-w-md mx-auto">
                  {quickSuggestions.slice(0, variant === "embedded" ? 3 : 6).map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSendMessage(suggestion)}
                      disabled={isLoading || connectionStatus === 'disconnected'}
                      className="text-xs p-2 bg-muted/30 hover:bg-muted rounded text-left transition-colors hover-elevate disabled:opacity-50 disabled:cursor-not-allowed"
                      data-testid={`button-suggestion-${index}`}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Section */}
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={
                  connectionStatus === 'disconnected' 
                    ? "AI services are offline..."
                    : connectionStatus === 'degraded'
                    ? "Ask about your courses, career, or academic planning (limited service)..."
                    : "Ask about your courses, career, or academic planning..."
                }
                className="flex-1"
                disabled={isLoading || connectionStatus === 'disconnected'}
                data-testid="input-ai-chat"
              />
              <Button 
                onClick={() => handleSendMessage()}
                disabled={isLoading || !inputMessage.trim() || connectionStatus === 'disconnected'}
                data-testid="button-send-message"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
            
            {/* Service Performance Indicator */}
            {serviceHealth && serviceHealth.responseTime && connectionStatus === 'connected' && (
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <Clock className="w-3 h-3" />
                Response time: {serviceHealth.responseTime.toFixed(0)}ms
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AIErrorBoundary>
  );
}