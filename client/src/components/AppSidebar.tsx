import { GraduationCap, BookOpen, FileText, ClipboardList, Settings, Home, Calendar, Clock, Calculator, Upload, FileUp, Bot, Sparkles, TrendingUp, Target, Lightbulb, Shield, Edit, Lock, UserCheck, Library, ArrowLeftRight, Users } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

// Core navigation items
const coreMenuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
  },
  {
    title: "Advisor Dashboard",
    url: "/advisor-dashboard",
    icon: Users,
    badge: "New",
  },
  {
    title: "Degree Requirements",
    url: "/requirements",
    icon: GraduationCap,
  },
  {
    title: "Course Catalog",
    url: "/courses",
    icon: BookOpen,
  },
  {
    title: "Course Planning",
    url: "/planning",
    icon: Calendar,
  },
  {
    title: "Academic Timeline",
    url: "/timeline",
    icon: Clock,
  },
  {
    title: "Program Templates",
    url: "/templates",
    icon: Library,
    badge: "Setup",
  },
  {
    title: "Transfer Credit",
    url: "/transfer-credit",
    icon: ArrowLeftRight,
    badge: "New",
  },
];

// AI-powered features
const aiMenuItems = [
  {
    title: "AI Guidance",
    url: "/ai-guidance",
    icon: Bot,
    badge: "Smart",
    isNew: true,
  },
  {
    title: "What-If Analysis",
    url: "/what-if",
    icon: Calculator,
    badge: "AI Enhanced",
  },
];

// Academic tools
const toolsMenuItems = [
  {
    title: "Upload Transcript",
    url: "/transcript-upload",
    icon: Upload,
  },
  {
    title: "Upload Worksheet",
    url: "/worksheet-upload",
    icon: FileUp,
  },
  {
    title: "Form 104-R",
    url: "/form-104r",
    icon: UserCheck,
    badge: "ROTC",
  },
  {
    title: "Transcript",
    url: "/transcript",
    icon: FileText,
  },
  {
    title: "Audit Report",
    url: "/audit",
    icon: ClipboardList,
  },
];

// Quick AI actions
const quickAiActions = [
  {
    title: "Course Recommendations",
    action: () => window.location.href = '/ai-guidance?tab=courses',
    icon: Target,
    description: "AI-powered course suggestions"
  },
  {
    title: "Career Insights",
    action: () => window.location.href = '/ai-guidance?tab=career', 
    icon: TrendingUp,
    description: "Job market analysis"
  },
  {
    title: "Smart Planning",
    action: () => window.location.href = '/planning?tab=ai-assistant',
    icon: Sparkles,
    description: "AI course sequencing"
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar data-testid="sidebar-main" className="slide-up">
      <SidebarContent>
        {/* Core Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="gradient-text text-lg font-bold">DegreeTracker</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {coreMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    isActive={location === item.url}
                    data-testid={`sidebar-link-${item.title.toLowerCase().replace(' ', '-')}`}
                  >
                    <a href={item.url} className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <item.icon />
                        <span>{item.title}</span>
                      </div>
                      {(item as any).badge && (
                        <Badge variant="secondary" className="text-xs ml-2 shrink-0">
                          {(item as any).badge}
                        </Badge>
                      )}
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* AI-Powered Features */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-primary" />
            AI-Powered Features
            <Badge variant="secondary" className="ml-auto text-xs">
              <Sparkles className="w-3 h-3 mr-1" />
              New
            </Badge>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {aiMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    isActive={location === item.url}
                    data-testid={`sidebar-link-${item.title.toLowerCase().replace(' ', '-')}`}
                    className={item.isNew ? "bg-primary/5 border-l-2 border-primary/30" : ""}
                  >
                    <a href={item.url} className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <item.icon className={item.isNew ? "text-primary" : ""} />
                        <span>{item.title}</span>
                      </div>
                      {item.badge && (
                        <Badge variant="secondary" className="text-xs ml-2 shrink-0">
                          {item.badge}
                        </Badge>
                      )}
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Quick AI Actions */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-primary" />
            Quick AI Actions
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="space-y-2 px-2">
              {quickAiActions.map((action) => (
                <Button
                  key={action.title}
                  variant="ghost"
                  size="sm"
                  onClick={action.action}
                  className="w-full justify-start gap-2 h-auto p-2 hover-elevate"
                  data-testid={`quick-ai-${action.title.toLowerCase().replace(' ', '-')}`}
                >
                  <action.icon className="w-4 h-4 text-primary shrink-0" />
                  <div className="text-left overflow-hidden">
                    <div className="text-sm font-medium truncate">{action.title}</div>
                    <div className="text-xs text-muted-foreground truncate">{action.description}</div>
                  </div>
                </Button>
              ))}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Academic Tools */}
        <SidebarGroup>
          <SidebarGroupLabel>Academic Tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {toolsMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    isActive={location === item.url}
                    data-testid={`sidebar-link-${item.title.toLowerCase().replace(' ', '-')}`}
                  >
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Settings */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild
                  isActive={location === "/settings"}
                  data-testid="sidebar-link-settings"
                >
                  <a href="/settings">
                    <Settings />
                    <span>Settings</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}