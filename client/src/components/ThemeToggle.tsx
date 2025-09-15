import { Moon, Sun, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ThemeProvider";
import { useEffect } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  
  // Listen for toggle-theme custom event from quick actions
  useEffect(() => {
    const handleToggleTheme = () => {
      toggleTheme();
    };
    
    document.addEventListener('toggle-theme', handleToggleTheme);
    return () => document.removeEventListener('toggle-theme', handleToggleTheme);
  }, []);

  const toggleTheme = () => {
    if (theme === "light") {
      setTheme("dark");
    } else if (theme === "dark") {
      setTheme("system");
    } else {
      setTheme("light");
    }
  };

  const getThemeIcon = () => {
    switch (theme) {
      case "light":
        return <Sun className="h-4 w-4" />;
      case "dark":
        return <Moon className="h-4 w-4" />;
      case "system":
        return <Monitor className="h-4 w-4" />;
      default:
        return <Monitor className="h-4 w-4" />; // system default
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      data-testid="button-theme-toggle"
      title={`Current theme: ${theme}. Click to cycle through themes`}
      className="hover-elevate"
    >
      {getThemeIcon()}
      <span className="sr-only">Toggle theme (current: {theme})</span>
    </Button>
  );
}