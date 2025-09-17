import { 
  GraduationCap, BookOpen, FileText, ClipboardList, Settings, Home, Calendar, 
  Clock, Calculator, Upload, FileUp, Bot, Users, UserCheck, Library, 
  ArrowLeftRight, ChevronRight, FolderOpen, Target, Brain, Search, 
  BarChart3, Shield, Sparkles, BookOpenCheck, FileStack, Zap, Star,
  Building2, Cog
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

// Student Dashboard (Primary Navigation)
const studentDashboard = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
    description: "Your academic overview",
  },
];

// Planning & Progress (Core Student Workflow)
const planningProgressItems = [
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
    badge: "AI Enhanced",
    description: "Explore different academic paths",
  },
];

// Academic Records & Import Tools
const recordsImportItems = [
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
    title: "Import Academic Data",
    icon: FileStack,
    isCategory: true,
    items: [
      {
        title: "Upload Transcript",
        url: "/transcript-upload",
        icon: Upload,
        description: "Import official transcript",
      },
      {
        title: "Upload Worksheet",
        url: "/worksheet-upload", 
        icon: FileUp,
        description: "Import advisor worksheet",
      },
      {
        title: "Form 104-R (ROTC)",
        url: "/form-104r",
        icon: UserCheck,
        badge: "ROTC",
        description: "Military program worksheet",
      },
    ]
  },
];

// Discovery & Search Tools
const discoveryItems = [
  {
    title: "Course Catalog",
    url: "/courses",
    icon: BookOpen,
    description: "Browse available courses",
  },
  {
    title: "Transfer Credit Evaluation",
    url: "/transfer-credit",
    icon: ArrowLeftRight,
    badge: "New",
    description: "Evaluate transfer credits",
  },
];

// AI-Enhanced Tools (Consolidated)
const aiEnhancedItems = [
  {
    title: "AI Academic Assistant",
    url: "/ai-guidance",
    icon: Bot,
    badge: "Smart",
    isNew: true,
    description: "Get AI-powered academic guidance",
  },
];

// Institutional Administration
const institutionalItems = [
  {
    title: "Program Templates",
    url: "/templates",
    icon: Library,
    badge: "Setup",
    description: "Degree program templates",
  },
];

// Advisor Tools (Separate Role)
const advisorItems = [
  {
    title: "Advisor Dashboard",
    url: "/advisor-dashboard",
    icon: Users,
    badge: "Advisor",
    description: "Student progress monitoring",
  },
];

// System Settings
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
    records: false,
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
        className={item.isNew ? "bg-primary/5 border-l-2 border-primary/30" : ""}
      >
        <a href={item.url} className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <item.icon className={item.isNew ? "text-primary" : "w-4 h-4"} />
            <span>{item.title}</span>
          </div>
          {item.badge && (
            <Badge 
              variant={item.isNew ? "default" : item.badge === "Advisor" ? "destructive" : "secondary"} 
              className="text-xs ml-2 shrink-0"
            >
              {item.badge}
            </Badge>
          )}
        </a>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  const renderCollapsibleSection = (item: any) => (
    <Collapsible
      key={item.title}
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
                <a href={subItem.url} className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <subItem.icon className="w-3 h-3" />
                    <span className="text-sm">{subItem.title}</span>
                  </div>
                  {subItem.badge && (
                    <Badge variant="outline" className="text-xs ml-2 shrink-0">
                      {subItem.badge}
                    </Badge>
                  )}
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </CollapsibleContent>
    </Collapsible>
  );

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">DegreeTracker</h2>
              <p className="text-xs text-muted-foreground">Academic Planning</p>
            </div>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Primary Student Navigation */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {studentDashboard.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Planning & Progress - Core Student Workflow */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" />
            Planning & Progress
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {planningProgressItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Academic Records & Import */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Academic Records
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {recordsImportItems.map((item) => 
                item.isCategory ? renderCollapsibleSection(item) : renderMenuItem(item)
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Discovery & Search */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Search className="w-4 h-4" />
            Discovery
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {discoveryItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* AI-Enhanced Tools */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            AI-Enhanced Tools
            <Badge variant="secondary" className="text-xs">
              <Sparkles className="w-3 h-3 mr-1" />
              Smart
            </Badge>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {aiEnhancedItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Advisor Tools - Separate Role Section */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-destructive" />
            Advisor Tools
            <Badge variant="destructive" className="text-xs">
              <Users className="w-3 h-3 mr-1" />
              Role
            </Badge>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {advisorItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Institutional Administration */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            Administration
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {institutionalItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* System Settings */}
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