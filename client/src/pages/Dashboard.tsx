import { useLocation } from "wouter";
import { useUser } from "@/contexts/UserContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  MessageSquare, 
  FileText, 
  Languages, 
  Brain, 
  Timer, 
  Flame,
  Trophy,
  Lightbulb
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

export default function Dashboard() {
  const { userProgress } = useUser();
  const [, setLocation] = useLocation();
  const todaysTip = TIPS[new Date().getDate() % TIPS.length];

  const handleNavigate = (path: string) => {
    setLocation(path);
    // Push a synthetic history entry so back button returns to dashboard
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
  ];

  return (
    <div className="space-y-6">
      <div className="animate-slide-up">
        <h2 className="text-3xl font-bold text-foreground mb-2">
          Welcome back, {userProgress?.name}!
        </h2>
        <p className="text-muted-foreground">Ready to continue your learning journey?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up" style={{ animationDelay: "100ms" }}>
        <Card className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/20 hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
            <Flame className="h-5 h-5 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-streak">{userProgress?.streak || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">days in a row</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20 hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quizzes Taken</CardTitle>
            <Trophy className="h-5 h-5 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-quizzes">{userProgress?.quizzesTaken || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">completed</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20 hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tip of the Day</CardTitle>
            <Lightbulb className="h-5 h-5 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground" data-testid="text-tip">{todaysTip}</p>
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
    </div>
  );
}
