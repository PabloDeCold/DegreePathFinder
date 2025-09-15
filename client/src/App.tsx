import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import Dashboard from "@/pages/Dashboard";
import Requirements from "@/pages/Requirements";
import Courses from "@/pages/Courses";
import Planning from "@/pages/Planning";
import Timeline from "@/pages/Timeline";
import TranscriptUpload from "@/pages/TranscriptUpload";
import Transcript from "@/pages/Transcript";
import Audit from "@/pages/Audit";
import WhatIf from "@/pages/WhatIf";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/requirements" component={Requirements} />
      <Route path="/courses" component={Courses} />
      <Route path="/planning" component={Planning} />
      <Route path="/timeline" component={Timeline} />
      <Route path="/transcript-upload" component={TranscriptUpload} />
      <Route path="/transcript" component={Transcript} />
      <Route path="/audit" component={Audit} />
      <Route path="/what-if" component={WhatIf} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Custom sidebar width for degree audit application
  const style = {
    "--sidebar-width": "16rem",       // 256px for navigation
    "--sidebar-width-icon": "3rem",   // default icon width
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider defaultTheme="system" storageKey="degree-tracker-theme">
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full" data-testid="app-container">
              <AppSidebar />
              <div className="flex flex-col flex-1">
                <header className="flex items-center justify-between p-4 border-b glass-effect">
                  <div className="flex items-center gap-4">
                    <SidebarTrigger data-testid="button-sidebar-toggle" className="hover-elevate" />
                    <div>
                      <h2 className="text-lg font-bold gradient-text">DegreeTracker</h2>
                      <p className="text-sm text-muted-foreground font-medium">Universal Degree Audit System</p>
                    </div>
                  </div>
                  <ThemeToggle />
                </header>
                <main className="flex-1 overflow-auto bg-background">
                  <Router />
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
