import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, Bot, Brain, Send, User, ExternalLink, Lightbulb, Target, TrendingUp, MessageCircle, Sparkles } from "lucide-react";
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
    "What courses should I take next?",
    "What career opportunities are available in my field?", 
    "How can I improve my academic performance?",
    "What skills should I develop for my career?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatContent = (content: string) => {
    return content.split('\n').map((line, index) => (
      <span key={index}>
        {line}
        {index < content.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/ai/chat", {
        message,
        studentId,
        context: {
          ...context,
          variant,
        },
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        const assistantMessage: ChatMessage = {
          id: Date.now().toString() + "_assistant",
          role: "assistant",
          content: data.response,
          timestamp: new Date(),
          citations: data.citations,
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        toast({
          title: "Error",
          description: "Failed to get AI response",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      console.error("Chat error:", error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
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

  if (variant === "compact") {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary" />
            AI Academic Assistant
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Quick Actions */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Quick Questions</h4>
            <div className="space-y-2">
              {quickSuggestions.slice(0, 2).map((suggestion, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-left h-auto py-2 px-3"
                  onClick={() => handleSendMessage(suggestion)}
                  disabled={isLoading}
                  data-testid={`button-suggestion-${index}`}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>

          {/* Recent Messages */}
          {messages.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground">Recent Response</h4>
              <div className="bg-muted rounded-lg p-3 text-sm">
                {formatContent(messages[messages.length - 1]?.content || "")}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about your academic path..."
              className="flex-1"
              disabled={isLoading}
              data-testid="input-ai-message"
            />
            <Button 
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputMessage.trim()}
              size="icon"
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Chat Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-primary" />
            AI Academic Assistant
          </CardTitle>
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
                          : "bg-muted"
                      }`}
                    >
                      <div className="text-sm space-y-2">
                        {formatContent(message.content)}
                        {message.citations && message.citations.length > 0 && (
                          <div className="text-xs opacity-75 pt-2 border-t">
                            {message.citations.length} source{message.citations.length > 1 ? 's' : ''}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Ask me anything about your academic journey!</p>
            </div>
          )}

          {/* Quick Suggestions */}
          {messages.length === 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                Try asking about:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {quickSuggestions.map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="h-auto py-3 px-4 text-left justify-start"
                    onClick={() => handleSendMessage(suggestion)}
                    disabled={isLoading}
                    data-testid={`button-suggestion-${index}`}
                  >
                    {suggestion}
                  </Button>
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
              placeholder="Ask about your courses, career, or academic planning..."
              className="flex-1"
              disabled={isLoading}
              data-testid="input-ai-message"
            />
            <Button 
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputMessage.trim()}
              data-testid="button-send-message"
            >
              {isLoading ? "Sending..." : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CourseRecommendationCard studentId={studentId} context={context} />
        <CareerInsightsCard 
          major={context?.major || ""} 
          degreeLevel={context?.degreeLevel || ""} 
        />
      </div>
    </div>
  );
}

// Simplified Course Recommendations Component
export function CourseRecommendationCard({ 
  studentId, 
  context 
}: { 
  studentId: string; 
  context?: AiGuidanceProps["context"] 
}) {
  const recommendationsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/course-recommendations", {
        studentId,
        context,
      });
      return response.json();
    },
    onError: (error) => {
      console.error("Course recommendations error:", error);
      toast({
        title: "Error",
        description: "Failed to get course recommendations",
        variant: "destructive",
      });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          Course Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          onClick={() => recommendationsMutation.mutate()}
          disabled={recommendationsMutation.isPending}
          className="w-full"
          data-testid="button-get-recommendations"
        >
          {recommendationsMutation.isPending ? "Getting Recommendations..." : "Get AI Recommendations"}
        </Button>
        
        {recommendationsMutation.data?.success && (
          <div className="space-y-3">
            {recommendationsMutation.data.recommendations.map((rec: CourseRecommendation, index: number) => (
              <div key={index} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm">{rec.courseCode}: {rec.courseName}</h4>
                  <Badge variant={rec.priority === "high" ? "default" : "secondary"} className="text-xs">
                    {rec.priority}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{rec.reason}</p>
                {rec.prerequisites.length > 0 && (
                  <div className="pt-2 border-t">
                    <p className="text-xs font-medium mb-2">Prerequisites:</p>
                    <div className="flex flex-wrap gap-1">
                      {rec.prerequisites.map((prereq, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {prereq}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Simplified Career Insights Component  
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
        title: "Error",
        description: "Failed to get career insights",
        variant: "destructive",
      });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Career Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          onClick={() => insightsMutation.mutate()}
          disabled={insightsMutation.isPending || !major}
          className="w-full"
          data-testid="button-get-career-insights"
        >
          {insightsMutation.isPending ? "Getting Insights..." : "Explore Career Paths"}
        </Button>
        
        {insightsMutation.data?.success && (
          <div className="space-y-4">
            {insightsMutation.data.insights.map((insight: CareerInsight, index: number) => (
              <div key={index} className="border rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm">{insight.jobTitle}</h4>
                  <Badge variant="outline" className="text-xs">
                    {insight.salaryRange}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{insight.description}</p>
                {insight.requiredSkills.length > 0 && (
                  <div className="pt-2">
                    <p className="text-xs font-medium mb-2">Key Skills:</p>
                    <div className="flex flex-wrap gap-1">
                      {insight.requiredSkills.slice(0, 6).map((skill, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Academic Research Component
export function AcademicResearchCard({ 
  studentId,
  major 
}: { 
  studentId: string;
  major: string;
}) {
  const [query, setQuery] = useState("");
  
  const researchMutation = useMutation({
    mutationFn: async (searchQuery: string) => {
      const response = await apiRequest("POST", "/api/ai/research", {
        query: searchQuery,
        studentId,
        context: { major },
      });
      return response.json();
    },
    onError: (error) => {
      console.error("Research error:", error);
      toast({
        title: "Error", 
        description: "Failed to perform research",
        variant: "destructive",
      });
    },
  });

  const handleResearch = () => {
    if (query.trim()) {
      researchMutation.mutate(query.trim());
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          Academic Research
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Research academic topics, theories, or concepts..."
            className="flex-1"
            onKeyPress={(e) => e.key === "Enter" && handleResearch()}
            data-testid="input-research-query"
          />
          <Button 
            onClick={handleResearch}
            disabled={researchMutation.isPending || !query.trim()}
            data-testid="button-research"
          >
            {researchMutation.isPending ? "Researching..." : "Research"}
          </Button>
        </div>
        
        {researchMutation.data?.success && (
          <div className="border rounded-lg p-4 space-y-3">
            <h4 className="font-semibold text-sm">Research Results</h4>
            <div className="text-sm space-y-2">
              {researchMutation.data.summary.split('\n').map((line: string, index: number) => (
                <p key={index} className="leading-relaxed">{line}</p>
              ))}
            </div>
            {researchMutation.data.sources && researchMutation.data.sources.length > 0 && (
              <div className="pt-2 border-t">
                <p className="text-xs font-medium mb-2">Sources:</p>
                <div className="space-y-1">
                  {researchMutation.data.sources.slice(0, 3).map((source: any, index: number) => (
                    <div key={index} className="flex items-center gap-2 text-xs">
                      <ExternalLink className="w-3 h-3 text-muted-foreground" />
                      <span className="text-muted-foreground truncate">{source.title}</span>
                    </div>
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