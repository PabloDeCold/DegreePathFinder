import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, Bot, Brain, Send, User, ExternalLink, Lightbulb, Target, TrendingUp } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import type { AiChatMessage, CourseRecommendation, CareerInsight, AcademicResearchResponse } from "@shared/schema";

interface ChatMessage extends AiChatMessage {
  id: string;
  timestamp: Date;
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

export function AiGuidance({ 
  studentId, 
  variant = "full", 
  initialQuestion,
  context 
}: AiGuidanceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState(initialQuestion || "");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Quick start suggestions
  const quickSuggestions = [
    { 
      icon: Target, 
      text: "What courses should I take next?", 
      category: "Course Planning"
    },
    { 
      icon: TrendingUp, 
      text: "What career opportunities are available in my field?", 
      category: "Career Insights"
    },
    { 
      icon: Brain, 
      text: "How can I improve my academic performance?", 
      category: "Academic Help"
    },
    { 
      icon: Lightbulb, 
      text: "What skills should I develop for my career?", 
      category: "Skill Development"
    }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: "welcome",
        role: "assistant",
        content: `Hi! I'm your AI academic advisor. I can help you with course planning, career insights, and academic guidance. ${context?.major ? `I see you're studying ${context.major} - ` : ''}What would you like to know?`,
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  }, [context?.major, messages.length]);

  // Chat mutation
  const chatMutation = useMutation({
    mutationFn: async (messages: AiChatMessage[]) => {
      const response = await apiRequest("POST", "/api/ai/chat", { messages });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success && data.response.message) {
        const assistantMessage: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: data.response.message.content,
          timestamp: new Date(),
          citations: data.response.citations || [],
        };
        setMessages(prev => [...prev, assistantMessage]);
      }
      setIsLoading(false);
    },
    onError: (error) => {
      console.error("Chat error:", error);
      toast({
        title: "Chat Error",
        description: "Failed to get AI response. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    },
  });

  const handleSendMessage = () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: inputMessage.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    // Prepare conversation context for AI
    const conversationMessages: AiChatMessage[] = [
      ...messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
      {
        role: "user",
        content: inputMessage.trim(),
      }
    ];

    chatMutation.mutate(conversationMessages);
  };

  const handleQuickSuggestion = (suggestion: string) => {
    setInputMessage(suggestion);
    inputRef.current?.focus();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatContent = (content: string) => {
    // Basic formatting for better readability
    return content
      .split('\n')
      .map((line, index) => {
        if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
          return (
            <li key={index} className="ml-4 text-sm leading-normal break-words">
              {line.trim().substring(1).trim()}
            </li>
          );
        }
        if (line.trim() === '') {
          return <br key={index} />;
        }
        return (
          <p key={index} className="text-sm mb-2 leading-normal break-words">
            {line}
          </p>
        );
      });
  };

  const CompactView = () => (
    <Card className="w-full max-w-md">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bot className="w-4 h-4 text-primary" />
          AI Guidance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <ScrollArea className="h-48">
          <div className="space-y-3 pr-4">
            {messages.slice(-3).map((message) => (
              <div
                key={message.id}
                className={`flex min-w-0 gap-2 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] min-w-0 overflow-hidden rounded-lg p-3 text-sm break-words break-all [hyphens:auto] ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  {formatContent(message.content)}
                  {message.citations && message.citations.length > 0 && (
                    <div className="mt-2 text-sm opacity-75">
                      {message.citations.length} source{message.citations.length > 1 ? 's' : ''}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
        
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything..."
            className="text-base"
            disabled={isLoading}
            data-testid="input-ai-chat"
          />
          <Button
            onClick={handleSendMessage}
            disabled={isLoading || !inputMessage.trim()}
            size="sm"
            className="shrink-0"
            data-testid="button-send-message"
          >
            <Send className="w-3 h-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const EmbeddedView = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Bot className="w-4 h-4 text-primary" />
        AI Assistant
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {quickSuggestions.slice(0, 4).map((suggestion, index) => (
          <Button
            key={index}
            variant="outline"
            size="sm"
            onClick={() => handleQuickSuggestion(suggestion.text)}
            className="h-auto p-3 text-left justify-start"
            data-testid={`button-suggestion-${index}`}
          >
            <suggestion.icon className="w-3 h-3 mr-2 shrink-0" />
            <div>
              <div className="text-sm font-medium">{suggestion.category}</div>
              <div className="text-sm text-muted-foreground leading-relaxed">{suggestion.text}</div>
            </div>
          </Button>
        ))}
      </div>
    </div>
  );

  const FullView = () => (
    <Card className="w-full h-full flex flex-col">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-primary" />
          AI Academic Guidance
          <Badge variant="secondary" className="ml-auto">
            Powered by Perplexity
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        {/* Quick Suggestions - shown when no conversation */}
        {messages.length <= 1 && (
          <div className="p-4 border-b bg-muted/30">
            <h4 className="text-sm font-medium mb-3">Get started with these questions:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {quickSuggestions.map((suggestion, index) => (
                <Button
                  key={index}
                  variant="ghost"
                  size="sm"
                  onClick={() => handleQuickSuggestion(suggestion.text)}
                  className="h-auto p-3 text-left justify-start hover-elevate"
                  data-testid={`button-suggestion-${index}`}
                >
                  <suggestion.icon className="w-4 h-4 mr-3 shrink-0 text-primary" />
                  <div>
                    <div className="text-base font-medium">{suggestion.category}</div>
                    <div className="text-sm text-muted-foreground leading-relaxed">{suggestion.text}</div>
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}
        
        {/* Chat Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4 pb-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                )}
                
                <div
                  className={`max-w-[75%] rounded-lg p-4 ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  <div className="prose prose-sm max-w-none">
                    {formatContent(message.content)}
                  </div>
                  
                  {message.citations && message.citations.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border/20">
                      <div className="text-xs font-medium mb-2 flex items-center gap-1">
                        <ExternalLink className="w-3 h-3" />
                        Sources ({message.citations.length})
                      </div>
                      <div className="space-y-1">
                        {message.citations.slice(0, 3).map((citation, index) => (
                          <a
                            key={index}
                            href={citation}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-xs text-muted-foreground hover:text-foreground underline truncate"
                          >
                            {citation}
                          </a>
                        ))}
                        {message.citations.length > 3 && (
                          <div className="text-xs text-muted-foreground">
                            +{message.citations.length - 3} more sources
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                {message.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-primary-foreground" />
                  </div>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-primary animate-pulse" />
                </div>
                <div className="bg-muted rounded-lg p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    AI is thinking...
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
        
        {/* Input Area */}
        <div className="border-t p-4">
          <div className="flex gap-3">
            <Input
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about courses, career paths, or academic planning..."
              disabled={isLoading}
              className="flex-1"
              data-testid="input-ai-chat"
            />
            <Button
              onClick={handleSendMessage}
              disabled={isLoading || !inputMessage.trim()}
              className="shrink-0"
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          
          {context && (
            <div className="mt-2 text-xs text-muted-foreground">
              Context: {context.major && `${context.major} student`}
              {context.degreeLevel && ` (${context.degreeLevel})`}
              {context.currentCourses && ` • ${context.currentCourses.length} current courses`}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  // Render based on variant
  if (variant === "compact") return <CompactView />;
  if (variant === "embedded") return <EmbeddedView />;
  return <FullView />;
}

// Specialized components for specific AI features

export function CourseRecommendationCard({ 
  studentId, 
  major, 
  completedCourses, 
  remainingRequirements 
}: {
  studentId: string;
  major: string;
  completedCourses: string[];
  remainingRequirements: string[];
}) {
  const recommendationsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/course-recommendations", {
        studentId,
        major,
        completedCourses,
        remainingRequirements,
      });
      return response.json();
    },
    onError: (error) => {
      console.error("Course recommendations error:", error);
      toast({
        title: "Recommendation Error",
        description: "Failed to get course recommendations. Please try again.",
        variant: "destructive",
      });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          Smart Course Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Button
          onClick={() => recommendationsMutation.mutate()}
          disabled={recommendationsMutation.isPending}
          className="w-full"
          data-testid="button-get-recommendations"
        >
          {recommendationsMutation.isPending ? (
            "Getting Recommendations..."
          ) : (
            "Get AI-Powered Course Recommendations"
          )}
        </Button>
        
        {recommendationsMutation.data?.success && (
          <div className="mt-4 space-y-3">
            {recommendationsMutation.data.recommendations.map((rec: CourseRecommendation, index: number) => (
              <div key={index} className="border rounded-lg p-4 min-w-0 overflow-hidden">
                <div className="space-y-3">
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-start gap-2">
                      <h4 className="font-semibold text-sm leading-tight flex-1 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">{rec.courseCode}: {rec.courseName}</h4>
                      <Badge variant={rec.priority === "high" ? "default" : rec.priority === "medium" ? "secondary" : "outline"} className="shrink-0 text-xs">
                        {rec.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground leading-normal break-words [overflow-wrap:anywhere] min-w-0 max-w-full">{rec.reason}</p>
                  </div>
                  
                  {rec.prerequisites.length > 0 && (
                    <div className="pt-2 border-t border-border/50">
                      <p className="text-sm font-medium text-foreground mb-2">Prerequisites:</p>
                      <div className="flex flex-wrap gap-1">
                        {rec.prerequisites.map((prereq, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs px-2 py-1 break-words">
                            {prereq}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function CareerInsightsCard({ 
  major, 
  degreeLevel 
}: {
  major: string;
  degreeLevel: string;
}) {
  const insightsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/career-insights", {
        major,
        degreeLevel,
      });
      return response.json();
    },
    onError: (error) => {
      console.error("Career insights error:", error);
      toast({
        title: "Insights Error",
        description: "Failed to get career insights. Please try again.",
        variant: "destructive",
      });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Career Market Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Button
          onClick={() => insightsMutation.mutate()}
          disabled={insightsMutation.isPending}
          className="w-full"
          data-testid="button-get-career-insights"
        >
          {insightsMutation.isPending ? (
            "Analyzing Market..."
          ) : (
            "Get Current Career Insights"
          )}
        </Button>
        
        {insightsMutation.data?.success && (
          <div className="mt-4 space-y-4">
            <div>
              <h4 className="font-semibold text-sm mb-3">Job Titles</h4>
              <div className="flex flex-wrap gap-2">
                {insightsMutation.data.insights.jobTitles.slice(0, 6).map((title: string, index: number) => (
                  <Badge key={index} variant="outline" className="text-xs px-2 py-1 break-words">
                    {title}
                  </Badge>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-sm mb-3">Average Salary</h4>
              <p className="text-sm text-muted-foreground font-mono break-words">{insightsMutation.data.insights.averageSalary}</p>
            </div>
            
            <div>
              <h4 className="font-semibold text-sm mb-3">Market Growth</h4>
              <p className="text-sm text-muted-foreground break-words">{insightsMutation.data.insights.jobGrowth}</p>
            </div>
            
            {insightsMutation.data.insights.keySkills.length > 0 && (
              <div>
                <h4 className="font-semibold text-sm mb-3">Key Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {insightsMutation.data.insights.keySkills.slice(0, 8).map((skill: string, index: number) => (
                    <Badge key={index} variant="secondary" className="text-xs px-2 py-1 break-words">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}