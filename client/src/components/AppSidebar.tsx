import { 
  GraduationCap, BookOpen, FileText, ClipboardList, Settings, Home, Calendar, 
  Clock, Calculator, Upload, Bot, Users, Library, ArrowLeftRight, ChevronRight, TrendingUp
} from "lucide-react";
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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useLocation } from "wouter";
import { useState } from "react";

// Main navigation sections
const dashboardItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
    description: "Your academic overview",
  },
];

const progressItems = [
  {
    title: "Degree Progress",
    url: "/degree-progress",
    icon: TrendingUp,
    badge: "NEW",
    description: "Interactive progress visualization",
  },
  {
    title: "Degree Requirements",
    url: "/requirements",
    icon: GraduationCap,
    description: "Track graduation requirements",
  },
  {
    title: "Course Planning",
    url: "/planning",
    icon: Calendar,
    description: "Plan your course schedule",
  },
  {
    title: "Academic Timeline",
    url: "/timeline",
    icon: Clock,
    description: "View your academic journey",
  },
  {
    title: "What-If Analysis",
    url: "/what-if",
    icon: Calculator,
    badge: "AI",
    description: "Explore different academic paths",
  },
];

const recordsItems = [
  {
    title: "My Transcript",
    url: "/transcript",
    icon: FileText,
    description: "View your academic record",
  },
  {
    title: "Audit Report",
    url: "/audit",
    icon: ClipboardList,
    description: "Graduation requirements audit",
  },
  {
    title: "Upload Documents",
    isCollapsible: true,
    icon: Upload,
    items: [
      { title: "Upload Transcript", url: "/transcript-upload", icon: Upload },
      { title: "Upload Worksheet", url: "/worksheet-upload", icon: Upload },
      { title: "Form 104-R (ROTC)", url: "/form-104r", icon: Upload },
    ]
  },
];

const toolsItems = [
  {
    title: "Course Catalog",
    url: "/courses",
    icon: BookOpen,
    description: "Browse available courses",
  },
  {
    title: "Transfer Credits",
    url: "/transfer-credit",
    icon: ArrowLeftRight,
    description: "Evaluate transfer credits",
  },
  {
    title: "AI Assistant",
    url: "/ai-guidance",
    icon: Bot,
    description: "Get AI-powered guidance",
  },
  {
    title: "Program Templates",
    url: "/templates",
    icon: Library,
    description: "Degree program templates",
  },
  {
    title: "Advisor Dashboard",
    url: "/advisor-dashboard",
    icon: Users,
    badge: "Staff",
    description: "Student progress monitoring",
  },
];

const systemItems = [
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
    description: "Application preferences",
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    uploads: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const renderMenuItem = (item: any) => (
    <SidebarMenuItem key={item.title}>
      <SidebarMenuButton 
        asChild
        isActive={location === item.url}
        data-testid={`sidebar-link-${item.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
      >
        <a href={item.url} className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <item.icon className="w-4 h-4" />
            <span>{item.title}</span>
          </div>
          {item.badge && (
            <Badge variant="secondary" className="text-xs">
              {item.badge}
            </Badge>
          )}
        </a>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  const renderCollapsibleItem = (item: any) => (
    <SidebarMenuItem key={item.title}>
      <Collapsible
        open={expandedSections[item.title.toLowerCase().replace(/[^a-z0-9]/g, '-')]}
        onOpenChange={() => toggleSection(item.title.toLowerCase().replace(/[^a-z0-9]/g, '-'))}
      >
        <CollapsibleTrigger asChild>
          <SidebarMenuButton className="w-full justify-between">
            <div className="flex items-center gap-3">
              <item.icon className="w-4 h-4" />
              <span>{item.title}</span>
            </div>
            <ChevronRight className={`w-4 h-4 transition-transform ${
              expandedSections[item.title.toLowerCase().replace(/[^a-z0-9]/g, '-')] ? 'rotate-90' : ''
            }`} />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenu className="ml-6 mt-2">
            {item.items.map((subItem: any) => (
              <SidebarMenuItem key={subItem.title}>
                <SidebarMenuButton 
                  asChild
                  isActive={location === subItem.url}
                  data-testid={`sidebar-link-${subItem.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                >
                  <a href={subItem.url} className="flex items-center gap-3">
                    <subItem.icon className="w-3 h-3" />
                    <span className="text-sm">{subItem.title}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  );

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-4 py-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">DegreeTracker</h2>
            <p className="text-xs text-muted-foreground">Academic Planning</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Dashboard */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {dashboardItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* My Progress */}
        <SidebarGroup>
          <SidebarGroupLabel>My Progress</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {progressItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Academic Records */}
        <SidebarGroup>
          <SidebarGroupLabel>Academic Records</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {recordsItems.map((item) => 
                item.isCollapsible ? renderCollapsibleItem(item) : renderMenuItem(item)
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Tools */}
        <SidebarGroup>
          <SidebarGroupLabel>Tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {toolsItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* System */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {systemItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}