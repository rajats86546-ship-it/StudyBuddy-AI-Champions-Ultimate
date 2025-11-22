import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { localStorageManager } from "@/lib/localStorage";
import { Sparkles } from "lucide-react";

interface SplashProps {
  onComplete: (name: string) => void;
}

export default function Splash({ onComplete }: SplashProps) {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      const progress = {
        name: name.trim(),
        xp: 0,
        streak: 0,
        quizzesTaken: 0,
        lastStudyDate: new Date().toISOString(),
      };
      localStorageManager.setUserProgress(progress);
      onComplete(name.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8 animate-slide-up">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-white/20 backdrop-blur-lg border border-white/30 mb-6 animate-pulse-logo">
            <Sparkles className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-2 drop-shadow-lg">
            StudyBuddy AI
          </h1>
          <p className="text-xl text-white/90">Champions Ultimate</p>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name-input" className="block text-white text-sm font-medium mb-2">
                Welcome! What's your name?
              </label>
              <Input
                id="name-input"
                data-testid="input-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="bg-white/20 border-white/30 text-white placeholder:text-white/50 focus:border-white focus:ring-white"
                required
              />
            </div>
            <Button
              data-testid="button-start"
              type="submit"
              className="w-full bg-white text-purple-600 hover:bg-white/90 font-semibold text-lg py-6"
              disabled={!name.trim()}
            >
              Start Learning
            </Button>
          </form>
        </div>

        <p className="text-center text-white/70 text-sm mt-6">
          Your AI-powered study companion
        </p>
      </div>
    </div>
  );
}
