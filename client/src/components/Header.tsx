import { useUser } from "@/contexts/UserContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, Trophy, Menu, Flame, Star } from "lucide-react";

interface HeaderProps {
  onMenuClick?: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { userProgress } = useUser();

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-background/95 to-purple-500/5 backdrop-blur-xl border-b border-primary/20">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onMenuClick && (
              <Button
                data-testid="button-menu"
                variant="ghost"
                size="icon"
                onClick={onMenuClick}
                className="lg:hidden"
              >
                <Menu className="w-5 h-5" />
              </Button>
            )}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">StudyBuddy AI</h1>
                <p className="text-xs text-muted-foreground">Ultimate Learning Platform</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {userProgress?.streak ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-orange-500/10 border border-orange-500/30 hover-elevate">
                <Flame className="w-5 h-5 text-orange-500 animate-bounce" />
                <span className="font-bold text-orange-600 dark:text-orange-400" data-testid="text-streak">
                  {userProgress.streak}
                </span>
              </div>
            ) : null}
            <Badge
              data-testid="badge-champions"
              className="bg-gradient-to-r from-yellow-400 to-amber-500 text-black hover:from-yellow-500 hover:to-amber-600 font-bold px-4 py-2 animate-pulse"
            >
              <Star className="w-4 h-4 mr-1" />
              J&K Champions
            </Badge>
            <div className="flex items-center gap-2 bg-gradient-to-br from-purple-600/20 to-pink-600/20 px-4 py-2 rounded-xl border border-primary/30 hover-elevate">
              <Trophy className="w-5 h-5 text-primary animate-pulse" />
              <span className="font-bold tabular-nums text-lg" data-testid="text-xp">
                {userProgress?.xp || 0}
              </span>
              <span className="text-xs text-muted-foreground font-semibold">XP</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
