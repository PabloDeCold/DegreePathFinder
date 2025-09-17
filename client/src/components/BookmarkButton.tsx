import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useFavorites, type FavoriteItem } from "@/hooks/use-favorites";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface BookmarkButtonProps {
  item?: Omit<FavoriteItem, 'dateAdded' | 'accessCount'>;
  className?: string;
  size?: 'default' | 'sm' | 'lg' | 'icon';
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  showText?: boolean;
  useCurrentPage?: boolean; // If true, bookmark current page automatically
}

export function BookmarkButton({ 
  item, 
  className, 
  size = 'default', 
  variant = 'ghost',
  showText = false,
  useCurrentPage = false
}: BookmarkButtonProps) {
  const { 
    toggleFavorite, 
    isFavorite, 
    toggleCurrentPageFavorite, 
    isCurrentPageFavorite,
    getCurrentPageFavoriteInfo 
  } = useFavorites();
  const { toast } = useToast();

  // Determine what item to work with
  const workingItem = useCurrentPage ? getCurrentPageFavoriteInfo() : item;
  const isBookmarked = useCurrentPage ? isCurrentPageFavorite() : (workingItem ? isFavorite(workingItem.id) : false);

  const handleToggle = () => {
    if (useCurrentPage) {
      toggleCurrentPageFavorite();
      const currentPageInfo = getCurrentPageFavoriteInfo();
      if (currentPageInfo) {
        toast({
          title: isCurrentPageFavorite() ? "Removed from favorites" : "Added to favorites",
          description: `"${currentPageInfo.title}" ${isCurrentPageFavorite() ? 'removed from' : 'added to'} your favorites`,
          duration: 2000,
        });
      }
    } else if (workingItem) {
      toggleFavorite(workingItem);
      toast({
        title: isBookmarked ? "Removed from favorites" : "Added to favorites",
        description: `"${workingItem.title}" ${isBookmarked ? 'removed from' : 'added to'} your favorites`,
        duration: 2000,
      });
    }
  };

  // Don't render if no item to bookmark
  if (!workingItem) {
    return null;
  }

  const buttonContent = (
    <>
      <Heart 
        className={cn(
          "h-4 w-4",
          isBookmarked && "fill-pink-500 text-pink-500"
        )} 
      />
      {showText && (
        <span className="ml-2">
          {isBookmarked ? 'Remove from favorites' : 'Add to favorites'}
        </span>
      )}
    </>
  );

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={variant}
            size={size}
            onClick={handleToggle}
            className={cn(
              "transition-colors",
              isBookmarked && variant === 'ghost' && "hover:bg-pink-50 dark:hover:bg-pink-950",
              className
            )}
            data-testid="bookmark-button"
          >
            {buttonContent}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isBookmarked ? 'Remove from favorites' : 'Add to favorites'}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}