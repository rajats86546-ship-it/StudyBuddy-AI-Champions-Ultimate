import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { UserProgress } from "@shared/schema";
import { localStorageManager } from "@/lib/localStorage";

interface UserContextType {
  userProgress: UserProgress | null;
  updateProgress: (progress: Partial<UserProgress>) => void;
  addXP: (amount: number) => void;
  incrementQuizCount: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null);

  useEffect(() => {
    const progress = localStorageManager.getUserProgress();
    setUserProgress(progress);
    
    if (progress) {
      localStorageManager.updateStreak();
      const updated = localStorageManager.getUserProgress();
      setUserProgress(updated);
    }
  }, []);

  const updateProgress = (updates: Partial<UserProgress>) => {
    if (!userProgress) return;
    
    const updated = { ...userProgress, ...updates };
    setUserProgress(updated);
    localStorageManager.setUserProgress(updated);
  };

  const addXP = (amount: number) => {
    const updated = localStorageManager.updateXP(amount);
    setUserProgress(updated);
  };

  const incrementQuizCount = () => {
    if (!userProgress) return;
    
    const updated = { ...userProgress, quizzesTaken: userProgress.quizzesTaken + 1 };
    setUserProgress(updated);
    localStorageManager.setUserProgress(updated);
  };

  return (
    <UserContext.Provider value={{ userProgress, updateProgress, addXP, incrementQuizCount }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
