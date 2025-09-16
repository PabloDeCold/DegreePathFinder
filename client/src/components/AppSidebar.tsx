import { GraduationCap, BookOpen, FileText, ClipboardList, Settings, Home, Calendar, Clock, Calculator, Upload, FileUp, Bot } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useLocation } from "wouter";

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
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
    title: "Transcript",
    url: "/transcript",
    icon: FileText,
  },
  {
    title: "Audit Report",
    url: "/audit",
    icon: ClipboardList,
  },
  {
    title: "What-If Analysis",
    url: "/what-if",
    icon: Calculator,
  },
  {
    title: "AI Guidance",
    url: "/ai-guidance",
    icon: Bot,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar data-testid="sidebar-main" className="slide-up">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="gradient-text text-lg font-bold">DegreeTracker</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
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
      </SidebarContent>
    </Sidebar>
  );
}