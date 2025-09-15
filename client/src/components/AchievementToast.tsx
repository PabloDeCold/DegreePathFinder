import { useEffect } from "react";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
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
  Flag
} from "lucide-react";
import type { Achievement } from "@shared/schema";

interface AchievementToastProps {
  achievements: Achievement[];
  xpGained?: number;
  leveledUp?: boolean;
  newLevel?: number;
  onCelebrate?: () => void;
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
  Flag
};

const rarityColors = {
  common: "from-green-400 to-green-600",
  rare: "from-blue-400 to-blue-600", 
  epic: "from-purple-400 to-purple-600",
  legendary: "from-yellow-400 to-orange-500"
};

export default function AchievementToast({ 
  achievements, 
  xpGained = 0,
  leveledUp = false,
  newLevel,
  onCelebrate
}: AchievementToastProps) {
  
  useEffect(() => {
    if (achievements.length === 0 && !leveledUp && xpGained === 0) return;

    // Trigger celebration animation if provided
    if (onCelebrate && (achievements.length > 0 || leveledUp)) {
      onCelebrate();
    }

    // Show level up toast first if applicable
    if (leveledUp && newLevel) {
      toast({
        title: (
          <div className="flex items-center space-x-2" data-testid="level-up-toast">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-full flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent">
              Level Up!
            </span>
          </div>
        ),
        description: (
          <div className="space-y-2">
            <p className="text-sm">
              🎉 Congratulations! You've reached <strong>Level {newLevel}</strong>!
            </p>
            {xpGained > 0 && (
              <p className="text-xs text-muted-foreground">
                +{xpGained} XP earned
              </p>
            )}
          </div>
        ),
        duration: 5000,
      });
    }

    // Show achievement toasts
    achievements.forEach((achievement, index) => {
      setTimeout(() => {
        const IconComponent = iconMap[achievement.icon] || Trophy;
        const rarityGradient = rarityColors[achievement.rarity as keyof typeof rarityColors];
        
        toast({
          title: (
            <div className="flex items-center space-x-3" data-testid={`achievement-toast-${achievement.code}`}>
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${rarityGradient} flex items-center justify-center shadow-lg`}>
                <IconComponent className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-semibold text-foreground">Achievement Unlocked!</div>
                <div className="text-sm font-medium text-foreground">
                  {achievement.title}
                </div>
              </div>
            </div>
          ),
          description: (
            <div className="space-y-3 mt-2">
              <p className="text-sm text-muted-foreground">
                {achievement.description}
              </p>
              <div className="flex items-center justify-between">
                <Badge 
                  variant="secondary"
                  className={`text-xs capitalize bg-gradient-to-r ${rarityGradient} text-white border-0`}
                >
                  {achievement.rarity}
                </Badge>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <Zap className="w-3 h-3" />
                  <span>+{achievement.points} XP</span>
                </div>
              </div>
            </div>
          ),
          duration: 6000,
        });
      }, index * 1000); // Stagger multiple achievement toasts
    });

    // Show XP gain toast if no achievements but XP was gained
    if (achievements.length === 0 && xpGained > 0 && !leveledUp) {
      toast({
        title: (
          <div className="flex items-center space-x-2" data-testid="xp-gained-toast">
            <Zap className="w-5 h-5 text-purple-600" />
            <span className="font-semibold">XP Gained!</span>
          </div>
        ),
        description: `+${xpGained} XP earned`,
        duration: 3000,
      });
    }
  }, [achievements, xpGained, leveledUp, newLevel, onCelebrate]);

  // This component doesn't render anything visible - it just triggers toasts
  return null;
}