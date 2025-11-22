import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useUser } from "@/contexts/UserContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  MessageSquare, 
  FileText, 
  Languages, 
  Brain, 
  Timer, 
  Flame,
  Trophy,
  Lightbulb,
  Target,
  Zap,
  Star,
  CheckCircle2,
  Award,
  Rocket,
  Lightbulb as IdeaIcon
} from "lucide-react";

const TIPS = [
  "Study in 25-minute focused sessions for optimal retention",
  "Review flashcards daily to strengthen memory",
  "Take short breaks between study sessions",
  "Quiz yourself regularly to test your knowledge",
  "Use the AI tutor to clarify difficult concepts",
  "Translate key terms to reinforce understanding",
  "Stay consistent to build your study streak",
];

const ACHIEVEMENTS = [
  { id: 1, name: "First Steps", icon: Rocket, description: "Start your learning journey", condition: (p: any) => p.quizzesTaken >= 1 },
  { id: 2, name: "Quiz Master", icon: Trophy, description: "Complete 5 quizzes", condition: (p: any) => p.quizzesTaken >= 5 },
  { id: 3, name: "Knowledge Seeker", icon: Brain, description: "Earn 500 XP", condition: (p: any) => p.xp >= 500 },
  { id: 4, name: "Consistency Pro", icon: Flame, description: "Build a 7-day streak", condition: (p: any) => p.streak >= 7 },
  { id: 5, name: "XP Legend", icon: Star, description: "Earn 1000 XP", condition: (p: any) => p.xp >= 1000 },
];

export default function Dashboard() {
  const { userProgress } = useUser();
  const [, setLocation] = useLocation();
  const todaysTip = TIPS[new Date().getDate() % TIPS.length];
  
  const unlockedAchievements = ACHIEVEMENTS.filter(a => a.condition(userProgress)).length;
  const xpProgress = Math.min((userProgress?.xp || 0) / 1000, 1);
  const streakProgress = Math.min((userProgress?.streak || 0) / 7, 1);

  const handleNavigate = (path: string) => {
    setLocation(path);
    window.history.pushState({ returnToDashboard: true }, "", path);
  };

  const quickActions = [
    {
      icon: MessageSquare,
      title: "AI Tutor",
      description: "Ask study questions",
      color: "from-blue-500 to-cyan-500",
      path: "/chat",
    },
    {
      icon: Brain,
      title: "Topic Quiz",
      description: "AI quizzes on any topic",
      color: "from-purple-600 to-pink-600",
      path: "/topic-quiz",
    },
    {
      icon: FileText,
      title: "PDF Quiz",
      description: "Generate quizzes from PDFs",
      color: "from-purple-500 to-pink-500",
      path: "/quiz",
    },
    {
      icon: Languages,
      title: "Translator",
      description: "Translate text instantly",
      color: "from-green-500 to-emerald-500",
      path: "/translate",
    },
    {
      icon: Brain,
      title: "Flashcards",
      description: "Create study cards",
      color: "from-orange-500 to-red-500",
      path: "/flashcards",
    },
    {
      icon: Timer,
      title: "Focus Timer",
      description: "25-min Pomodoro sessions",
      color: "from-indigo-500 to-purple-500",
      path: "/timer",
    },
    {
      icon: IdeaIcon,
      title: "Project Ideas",
      description: "Generate project ideas",
      color: "from-yellow-500 to-orange-500",
      path: "/projects",
    },
  ];

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="animate-slide-up">
        <h2 className="text-3xl font-bold text-foreground mb-2">
          Welcome back, {userProgress?.name}!
        </h2>
        <p className="text-muted-foreground">Ready to continue your learning journey?</p>
      </div>

      {/* Hero Welcome Section */}
      <Card className="border-2 border-primary/30 bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-blue-600/20 backdrop-blur hover-elevate">
        <CardContent className="pt-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                {userProgress?.name || "Scholar"}
              </h2>
              <p className="text-lg text-muted-foreground flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                Level {Math.floor((userProgress?.xp || 0) / 250)} • Keep crushing it! 
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-up" style={{ animationDelay: "100ms" }}>
        {/* XP Card */}
        <Card className="border-2 border-purple-500/40 bg-gradient-to-br from-purple-500/15 to-pink-500/15 hover-elevate transition-all">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Star className="w-5 h-5 text-purple-600" />
                Total XP
              </CardTitle>
              <Badge variant="secondary" className="bg-purple-600/30 text-purple-700 dark:text-purple-300 text-xs font-bold">
                Lvl {Math.floor((userProgress?.xp || 0) / 250)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-4xl font-bold text-purple-600 dark:text-purple-400">{userProgress?.xp || 0}</div>
            <Progress value={xpProgress * 100} className="h-2.5" />
            <p className="text-xs text-muted-foreground font-medium">
              {1000 - ((userProgress?.xp || 0) % 1000)} XP to next level
            </p>
          </CardContent>
        </Card>

        {/* Streak Card */}
        <Card className="border-2 border-orange-500/40 bg-gradient-to-br from-orange-500/15 to-red-500/15 hover-elevate transition-all">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-600 animate-bounce" />
              Learning Streak
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-baseline gap-2">
              <div className="text-4xl font-bold text-orange-600 dark:text-orange-400">{userProgress?.streak || 0}</div>
              <span className="text-sm text-muted-foreground font-medium">days 🔥</span>
            </div>
            <Progress value={streakProgress * 100} className="h-2.5" />
            <p className="text-xs text-muted-foreground font-medium">Keep it up to 7 days!</p>
          </CardContent>
        </Card>

        {/* Quizzes Card */}
        <Card className="border-2 border-blue-500/40 bg-gradient-to-br from-blue-500/15 to-cyan-500/15 hover-elevate transition-all">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" />
              Quizzes Completed
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-4xl font-bold text-blue-600 dark:text-blue-400">{userProgress?.quizzesTaken || 0}</div>
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 h-2 rounded-full transition-all ${
                    i < Math.min(userProgress?.quizzesTaken || 0, 5) 
                      ? "bg-blue-600" 
                      : "bg-blue-600/20"
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-muted-foreground font-medium">Master each topic!</p>
          </CardContent>
        </Card>
      </div>

      {/* Pro Tip & Achievements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up" style={{ animationDelay: "150ms" }}>
        <Card className="border-2 border-yellow-500/30 bg-gradient-to-br from-yellow-500/10 to-amber-500/10 hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Lightbulb className="w-5 h-5 text-yellow-600" />
              Today's Pro Tip
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed font-medium text-foreground">{todaysTip}</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-green-500/10 hover-elevate">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Award className="w-5 h-5 text-emerald-600" />
                Achievements
              </CardTitle>
              <Badge className="bg-emerald-600/20 text-emerald-700 dark:text-emerald-300">
                {unlockedAchievements}/{ACHIEVEMENTS.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-2">
              {ACHIEVEMENTS.map((ach) => {
                const Icon = ach.icon;
                const unlocked = ach.condition(userProgress);
                return (
                  <button
                    key={ach.id}
                    className={`p-2 rounded-lg transition-all transform hover:scale-110 ${
                      unlocked
                        ? "bg-emerald-600/30 border border-emerald-600/60"
                        : "bg-gray-200/20 border border-gray-400/30 opacity-40"
                    }`}
                    title={ach.description}
                  >
                    <Icon className={`w-6 h-6 mx-auto ${unlocked ? "text-emerald-600" : "text-gray-400"}`} />
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="animate-slide-up" style={{ animationDelay: "200ms" }}>
        <h3 className="text-xl font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <Button
              key={action.path}
              data-testid={`button-${action.path.slice(1)}`}
              onClick={() => handleNavigate(action.path)}
              className="h-auto p-0 overflow-hidden hover-elevate active-elevate-2"
              variant="outline"
            >
              <div className={`w-full p-6 bg-gradient-to-br ${action.color} text-left`}>
                <action.icon className="w-8 h-8 text-white mb-3" />
                <h4 className="text-lg font-semibold text-white mb-1">{action.title}</h4>
                <p className="text-sm text-white/80">{action.description}</p>
              </div>
            </Button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
