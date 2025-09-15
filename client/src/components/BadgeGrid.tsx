import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  Star, 
  Target, 
  Award, 
  BookOpen, 
  GraduationCap,
  TrendingUp,
  Upload,
  Calendar,
  Search,
  Zap,
  Flag,
  Lock
} from "lucide-react";
import type { AchievementWithStatus } from "@shared/schema";

interface BadgeGridProps {
  achievements: AchievementWithStatus[];
  maxDisplay?: number;
  showProgress?: boolean;
  size?: "sm" | "md" | "lg";
  onBadgeClick?: (achievement: AchievementWithStatus) => void;
  className?: string;
}

const iconMap: { [key: string]: any } = {
  Trophy,
  Star, 
  Target,
  Award,
  BookOpen,
  GraduationCap,
  TrendingUp,
  Upload,
  Calendar,
  Search,
  Zap,
  Flag,
  Lock
};

const rarityColors = {
  common: "from-green-400 to-green-600",
  rare: "from-blue-400 to-blue-600", 
  epic: "from-purple-400 to-purple-600",
  legendary: "from-yellow-400 to-orange-500"
};

export default function BadgeGrid({ 
  achievements, 
  maxDisplay, 
  showProgress = true,
  size = "md",
  onBadgeClick,
  className = ""
}: BadgeGridProps) {
  const displayAchievements = maxDisplay ? achievements.slice(0, maxDisplay) : achievements;

  const sizeClasses = {
    sm: "w-16 h-16",
    md: "w-20 h-20", 
    lg: "w-24 h-24"
  };

  const iconSizes = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-10 h-10"
  };

  const textSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base"
  };

  return (
    <div className={`${className}`} data-testid="badge-grid">
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
        {displayAchievements.map((achievement) => {
          const IconComponent = iconMap[achievement.icon] || Trophy;
          const isUnlocked = achievement.unlocked;
          const hasProgress = !isUnlocked && typeof achievement.progress === 'number' && achievement.progress > 0;
          
          return (
            <div
              key={achievement.id}
              className="relative group"
              data-testid={`achievement-badge-${achievement.code}`}
            >
              <Card
                className={`
                  ${sizeClasses[size]} relative cursor-pointer transition-all duration-300
                  ${isUnlocked 
                    ? `hover-elevate border-2 bg-gradient-to-br ${rarityColors[achievement.rarity as keyof typeof rarityColors]} p-0 shadow-lg`
                    : 'hover-elevate border-dashed border-muted-foreground/30 bg-muted/20'
                  }
                  ${isUnlocked ? 'hover:scale-105' : ''}
                `}
                onClick={() => onBadgeClick?.(achievement)}
              >
                <CardContent className="p-0 h-full flex items-center justify-center relative overflow-hidden">
                  {/* Background glow for unlocked achievements */}
                  {isUnlocked && (
                    <div 
                      className="absolute inset-0 opacity-20 blur-sm"
                      style={{
                        background: `radial-gradient(circle, hsl(var(--badge-unlocked-glow)) 0%, transparent 70%)`
                      }}
                    />
                  )}
                  
                  {/* Achievement icon */}
                  <IconComponent 
                    className={`
                      ${iconSizes[size]} z-10 relative
                      ${isUnlocked 
                        ? 'text-white drop-shadow-md' 
                        : 'text-muted-foreground/50'
                      }
                    `}
                  />
                  
                  {/* Lock overlay for locked achievements */}
                  {!isUnlocked && !hasProgress && (
                    <div className="absolute inset-0 bg-muted/30 flex items-center justify-center z-20">
                      <Lock className="w-4 h-4 text-muted-foreground/50" />
                    </div>
                  )}
                  
                  {/* Progress indicator for achievements with progress */}
                  {hasProgress && showProgress && (
                    <div className="absolute bottom-0 left-0 right-0 p-1">
                      <Progress
                        value={achievement.progress}
                        className="h-1 bg-muted-foreground/20"
                      />
                    </div>
                  )}
                  
                  {/* Unlock date badge */}
                  {isUnlocked && achievement.unlockedAt && (
                    <Badge
                      variant="secondary"
                      className="absolute -top-1 -right-1 text-xs px-1 py-0 h-4 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      New
                    </Badge>
                  )}
                </CardContent>
              </Card>
              
              {/* Tooltip on hover */}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-popover border border-popover-border rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 min-w-48">
                <div className={`${textSizes[size]} font-semibold text-popover-foreground`}>
                  {achievement.title}
                </div>
                <div className={`${textSizes.sm} text-muted-foreground mt-1`}>
                  {achievement.description}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <Badge 
                    variant="outline" 
                    className={`text-xs capitalize bg-gradient-to-r ${rarityColors[achievement.rarity as keyof typeof rarityColors]} text-white border-0`}
                  >
                    {achievement.rarity}
                  </Badge>
                  <span className={`${textSizes.sm} text-muted-foreground`}>
                    {achievement.points} XP
                  </span>
                </div>
                {hasProgress && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Progress</span>
                      <span>{Math.round(achievement.progress!)}%</span>
                    </div>
                    <Progress value={achievement.progress} className="h-1" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}