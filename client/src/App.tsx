import { useState, useEffect } from "react";
import { Route, Switch, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UserProvider } from "@/contexts/UserContext";
import Header from "@/components/Header";
import Splash from "@/pages/Splash";
import Dashboard from "@/pages/Dashboard";
import Chat from "@/pages/Chat";
import Quiz from "@/pages/Quiz";
import TopicQuiz from "@/pages/TopicQuiz";
import Translate from "@/pages/Translate";
import Flashcards from "@/pages/Flashcards";
import Timer from "@/pages/Timer";
import ProjectIdeas from "@/pages/ProjectIdeas";
import { localStorageManager } from "@/lib/localStorage";

function MainApp() {
  const [showSplash, setShowSplash] = useState(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const progress = localStorageManager.getUserProgress();
    if (progress && progress.name) {
      setShowSplash(false);
    }
  }, []);

  // Handle browser back button to return to dashboard
  useEffect(() => {
    const handlePopState = () => {
      setLocation("/");
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [setLocation]);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  if (showSplash) {
    return <Splash onComplete={handleSplashComplete} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-gray-900">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="min-h-[calc(100vh-8rem)]">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/chat" component={Chat} />
            <Route path="/quiz" component={Quiz} />
            <Route path="/topic-quiz" component={TopicQuiz} />
            <Route path="/translate" component={Translate} />
            <Route path="/flashcards" component={Flashcards} />
            <Route path="/timer" component={Timer} />
            <Route path="/projects" component={ProjectIdeas} />
            <Route>
              <Dashboard />
            </Route>
          </Switch>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <UserProvider>
          <MainApp />
        </UserProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
