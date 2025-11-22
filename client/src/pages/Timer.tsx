import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/contexts/UserContext";
import { localStorageManager } from "@/lib/localStorage";
import { Timer as TimerIcon, Play, Pause, RotateCcw } from "lucide-react";
import confetti from "canvas-confetti";

const POMODORO_DURATION = 25 * 60;

export default function Timer() {
  const [timeLeft, setTimeLeft] = useState(POMODORO_DURATION);
  const [isRunning, setIsRunning] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const { toast } = useToast();
  const { addXP } = useUser();

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const handleComplete = () => {
    setIsRunning(false);
    setHasCompleted(true);

    const session = {
      id: Date.now().toString(),
      duration: POMODORO_DURATION,
      completedAt: Date.now(),
      xpEarned: 50,
    };
    localStorageManager.addTimerSession(session);
    addXP(50);

    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 },
      colors: ["#8b5cf6", "#ec4899", "#6366f1"],
    });

    toast({
      title: "Pomodoro Complete! 🎉",
      description: "Great work! You earned 50 XP.",
    });
  };

  const handleToggle = () => {
    if (hasCompleted) return;
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(POMODORO_DURATION);
    setHasCompleted(false);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = ((POMODORO_DURATION - timeLeft) / POMODORO_DURATION) * 100;

  return (
    <motion.div
      className="max-w-2xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-6 pb-4 border-b border-primary/20">
        <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
          <div className="p-2 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl">
            <TimerIcon className="w-5 h-5 text-white" />
          </div>
          Focus Timer
        </h2>
        <p className="text-sm text-muted-foreground">25-minute Pomodoro session for focused studying</p>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="pt-12 pb-12">
          <div className="flex flex-col items-center">
            <div
              className={`relative w-64 h-64 rounded-full border-8 border-primary/20 flex items-center justify-center mb-8 ${
                isRunning ? "animate-breathing" : ""
              }`}
            >
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="50%"
                  cy="50%"
                  r="120"
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="8"
                  strokeDasharray={`${progress * 7.54} 754`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="text-center z-10">
                <div className="text-6xl font-bold tabular-nums" data-testid="text-timer">
                  {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {hasCompleted ? "Complete!" : isRunning ? "Focus Time" : "Ready to focus"}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              {!hasCompleted && (
                <Button
                  data-testid="button-toggle"
                  onClick={handleToggle}
                  size="lg"
                  className="w-32"
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-5 h-5 mr-2" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 mr-2" />
                      Start
                    </>
                  )}
                </Button>
              )}
              <Button
                data-testid="button-reset"
                onClick={handleReset}
                variant="outline"
                size="lg"
                className="w-32"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Reset
              </Button>
            </div>

            {hasCompleted && (
              <div className="mt-6 text-center animate-fade-in">
                <p className="text-lg font-semibold text-primary mb-2">
                  Excellent focus! 🎯
                </p>
                <p className="text-sm text-muted-foreground">
                  You completed a full 25-minute Pomodoro session
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 p-4 bg-muted/50 rounded-lg">
        <h3 className="font-semibold mb-2">How it works:</h3>
        <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
          <li>Focus for 25 minutes without distractions</li>
          <li>Take a 5-minute break when the timer completes</li>
          <li>Earn 50 XP for each completed session</li>
          <li>Build your focus muscle through consistent practice</li>
        </ul>
      </div>
    </motion.div>
  );
}
