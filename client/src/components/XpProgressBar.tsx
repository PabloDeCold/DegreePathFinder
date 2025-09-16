import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Zap, TrendingUp } from "lucide-react";
import type { StudentGamificationSummary } from "@shared/schema";

interface XpProgressBarProps {
  gamificationData: StudentGamificationSummary;
  showLevel?: boolean;
  showXpText?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function XpProgressBar({ 
  gamificationData, 
  showLevel = true, 
  showXpText = true,
  size = "md",
  className = ""
}: XpProgressBarProps) {
  const { xp, level, xpToNextLevel, totalXpForNextLevel } = gamificationData;
  const progressPercent = totalXpForNextLevel > 0 
    ? ((totalXpForNextLevel - xpToNextLevel) / totalXpForNextLevel) * 100 
    : 0;

  const sizeClasses = {
    sm: "h-2",
    md: "h-3", 
    lg: "h-4"
  };

  const textSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base"
  };

  return (
    <div className={`space-y-2 ${className}`} data-testid="xp-progress-bar">
      {showLevel && (
        <div className="flex items-center justify-between">
          <Badge 
            variant="secondary"
            className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white border-0 hover-elevate"
            data-testid="level-badge"
          >
            <Zap className="w-3 h-3 mr-1" />
            Level <span className="font-mono">{level}</span>
          </Badge>
          
          {showXpText && (
            <span className={`${textSizes[size]} text-muted-foreground font-medium font-mono`} data-testid="xp-text">
              {xp.toLocaleString()} XP
            </span>
          )}
        </div>
      )}
      
      <div className="space-y-1">
        <div className={`relative ${sizeClasses[size]} bg-gradient-to-r from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 rounded-full overflow-hidden`}>
          <div 
            className="absolute inset-0 bg-gradient-to-r from-purple-500 via-cyan-500 to-purple-600 transition-all duration-700 ease-out rounded-full"
            style={{ 
              width: `${Math.min(progressPercent, 100)}%`,
              boxShadow: progressPercent > 0 ? '0 0 10px hsl(var(--neon-purple) / 0.5)' : 'none'
            }}
            data-testid="xp-progress-fill"
          />
          
          {/* Animated glow effect */}
          {progressPercent > 0 && (
            <div 
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full animate-pulse"
              style={{ width: `${Math.min(progressPercent, 100)}%` }}
            />
          )}
        </div>
        
        {showXpText && xpToNextLevel > 0 && (
          <div className="flex items-center justify-between">
            <span className={`${textSizes[size]} text-muted-foreground font-mono`}>
              {xpToNextLevel.toLocaleString()} XP to Level {level + 1}
            </span>
            <div className="flex items-center text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1" />
              <span className={`${textSizes[size]} font-mono`}>
                {Math.round(progressPercent)}%
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}