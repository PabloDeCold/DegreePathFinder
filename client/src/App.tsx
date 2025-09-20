import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CommandMenu, useCommandMenu } from "@/components/CommandMenu";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { Home, CheckSquare, BookOpen, Calendar, Target } from "lucide-react";
import Dashboard from "@/pages/Dashboard";
import AdvisorDashboard from "@/pages/AdvisorDashboard";
import Requirements from "@/pages/Requirements";
import Courses from "@/pages/Courses";
import Planning from "@/pages/Planning";
import Timeline from "@/pages/Timeline";
import TranscriptUpload from "@/pages/TranscriptUpload";
import WorksheetUpload from "@/pages/WorksheetUpload";
import Transcript from "@/pages/Transcript";
import Audit from "@/pages/Audit";
import WhatIf from "@/pages/WhatIf";
import AiGuidance from "@/pages/AiGuidance";
import Settings from "@/pages/Settings";
import StudentRecords from "@/pages/StudentRecords";
import RecordAmendments from "@/pages/RecordAmendments";
import Form104R from "@/pages/Form104R";
import InstitutionalSetup from "@/pages/InstitutionalSetup";
import ProgramTemplates from "@/pages/ProgramTemplates";
import TransferCredit from "@/pages/TransferCredit";
import DegreeProgress from "@/pages/DegreeProgress";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/advisor-dashboard" component={AdvisorDashboard} />
      <Route path="/requirements" component={Requirements} />
      <Route path="/courses" component={Courses} />
      <Route path="/planning" component={Planning} />
      <Route path="/timeline" component={Timeline} />
      <Route path="/transcript-upload" component={TranscriptUpload} />
      <Route path="/worksheet-upload" component={WorksheetUpload} />
      <Route path="/transcript" component={Transcript} />
      <Route path="/audit" component={Audit} />
      <Route path="/what-if" component={WhatIf} />
      <Route path="/ai-guidance" component={AiGuidance} />
      <Route path="/form-104r" component={Form104R} />
      <Route path="/student-records" component={StudentRecords} />
      <Route path="/record-amendments" component={RecordAmendments} />
      <Route path="/settings" component={Settings} />
      <Route path="/setup" component={InstitutionalSetup} />
      <Route path="/templates" component={ProgramTemplates} />
      <Route path="/transfer-credit" component={TransferCredit} />
      <Route path="/degree-progress" component={DegreeProgress} />
      <Route component={NotFound} />
    </Switch>
  );
}

// Inner App component with hooks that need QueryClient
function AppWithProviders() {

  // Custom sidebar width for degree audit application
  const style = {
    "--sidebar-width": "16rem",       // 256px for navigation
    "--sidebar-width-icon": "3rem",   // default icon width
  };

  return (
    <TooltipProvider>
      <ThemeProvider defaultTheme="system" storageKey="wayclearai-theme">
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full" data-testid="app-container">
              <AppSidebar />
              <div className="flex flex-col flex-1">
                <header className="flex items-center justify-between p-4 border-b glass-effect sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-40">
                  <div className="flex items-center gap-4">
                    <SidebarTrigger data-testid="button-sidebar-toggle" className="hover-elevate" />
                    <div className="hidden sm:block">
                      <h2 className="text-lg font-bold gradient-text">WayClearAI</h2>
                      <p className="text-sm text-muted-foreground font-medium hidden md:block">Universal Degree Audit System</p>
                    </div>
                    <div className="block sm:hidden">
                      <h2 className="text-base font-bold gradient-text">WayClearAI</h2>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <ThemeToggle />
                    {/* Command palette trigger button for touch devices - will be handled by GlobalHotkeysAndCommandPalette */}
                  </div>
                </header>
                <main className="flex-1 overflow-auto bg-background relative">
                  <Router />
                  {/* Mobile-only bottom safe area */}
                  <div className="h-safe-area-inset-bottom sm:hidden" />
                </main>
              </div>
            </div>
            
            {/* Command Palette with hooks inside providers */}
            <GlobalHotkeysAndCommandPalette />
            
          </SidebarProvider>
          <Toaster />
          
          {/* Bottom navigation for mobile */}
          <div className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t z-30 sm:hidden">
            <div className="grid grid-cols-5 gap-1 p-2 pb-safe-area-inset-bottom">
              <a href="/" className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-accent transition-colors" data-testid="bottom-nav-dashboard">
                <Home className="w-5 h-5 text-muted-foreground" />
                <span className="text-xs">Home</span>
              </a>
              <a href="/requirements" className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-accent transition-colors" data-testid="bottom-nav-requirements">
                <CheckSquare className="w-5 h-5 text-muted-foreground" />
                <span className="text-xs">Progress</span>
              </a>
              <a href="/courses" className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-accent transition-colors" data-testid="bottom-nav-courses">
                <BookOpen className="w-5 h-5 text-muted-foreground" />
                <span className="text-xs">Catalog</span>
              </a>
              <a href="/planning" className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-accent transition-colors" data-testid="bottom-nav-planning">
                <Target className="w-5 h-5 text-muted-foreground" />
                <span className="text-xs">Plan</span>
              </a>
              <a href="/timeline" className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-accent transition-colors" data-testid="bottom-nav-timeline">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <span className="text-xs">Timeline</span>
              </a>
            </div>
          </div>
        </ThemeProvider>
      </TooltipProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppWithProviders />
    </QueryClientProvider>
  );
}

// Component that initializes hooks requiring QueryClient
function GlobalHotkeysAndCommandPalette() {
  // Command palette integration
  const { open, setOpen } = useCommandMenu();
  
  // Global hotkeys integration  
  useHotkeys();

  return (
    <>
      <CommandMenu open={open} onOpenChange={setOpen} />
      {/* Mobile command palette trigger */}
      <button
        onClick={() => setOpen(true)}
        className="fixed top-4 right-14 sm:hidden p-2 rounded-lg hover:bg-accent transition-colors z-50 bg-background border shadow-md"
        data-testid="button-command-trigger"
        title="Open command palette"
      >
        <span className="text-xs font-mono bg-muted px-2 py-1 rounded border">⌘K</span>
      </button>
    </>
  );
}

export default App;
