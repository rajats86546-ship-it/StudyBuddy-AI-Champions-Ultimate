import type { UserProgress, ChatMessage, Quiz, FlashcardSet, TimerSession } from "@shared/schema";

const KEYS = {
  USER_PROGRESS: "studybuddy_user_progress",
  CHAT_HISTORY: "studybuddy_chat_history",
  QUIZZES: "studybuddy_quizzes",
  FLASHCARDS: "studybuddy_flashcards",
  TIMER_SESSIONS: "studybuddy_timer_sessions",
};

export const localStorageManager = {
  getUserProgress: (): UserProgress | null => {
    const data = localStorage.getItem(KEYS.USER_PROGRESS);
    return data ? JSON.parse(data) : null;
  },

  setUserProgress: (progress: UserProgress): void => {
    localStorage.setItem(KEYS.USER_PROGRESS, JSON.stringify(progress));
  },

  updateXP: (xpToAdd: number): UserProgress => {
    const progress = localStorageManager.getUserProgress() || {
      name: "",
      xp: 0,
      streak: 0,
      quizzesTaken: 0,
      lastStudyDate: new Date().toISOString(),
    };
    progress.xp += xpToAdd;
    localStorageManager.setUserProgress(progress);
    return progress;
  },

  updateStreak: (): UserProgress => {
    const progress = localStorageManager.getUserProgress() || {
      name: "",
      xp: 0,
      streak: 0,
      quizzesTaken: 0,
      lastStudyDate: new Date().toISOString(),
    };

    const today = new Date().toDateString();
    const lastStudy = new Date(progress.lastStudyDate).toDateString();

    if (today !== lastStudy) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toDateString();

      if (lastStudy === yesterdayStr) {
        progress.streak += 1;
      } else if (lastStudy !== today) {
        progress.streak = 1;
      }
      progress.lastStudyDate = new Date().toISOString();
      localStorageManager.setUserProgress(progress);
    }

    return progress;
  },

  getChatHistory: (): ChatMessage[] => {
    const data = localStorage.getItem(KEYS.CHAT_HISTORY);
    return data ? JSON.parse(data) : [];
  },

  addChatMessage: (message: ChatMessage): void => {
    const history = localStorageManager.getChatHistory();
    history.push(message);
    localStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify(history));
  },

  clearChatHistory: (): void => {
    localStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify([]));
  },

  getQuizzes: (): Quiz[] => {
    const data = localStorage.getItem(KEYS.QUIZZES);
    return data ? JSON.parse(data) : [];
  },

  addQuiz: (quiz: Quiz): void => {
    const quizzes = localStorageManager.getQuizzes();
    quizzes.push(quiz);
    localStorage.setItem(KEYS.QUIZZES, JSON.stringify(quizzes));
  },

  getFlashcardSets: (): FlashcardSet[] => {
    const data = localStorage.getItem(KEYS.FLASHCARDS);
    return data ? JSON.parse(data) : [];
  },

  addFlashcardSet: (set: FlashcardSet): void => {
    const sets = localStorageManager.getFlashcardSets();
    sets.push(set);
    localStorage.setItem(KEYS.FLASHCARDS, JSON.stringify(sets));
  },

  getTimerSessions: (): TimerSession[] => {
    const data = localStorage.getItem(KEYS.TIMER_SESSIONS);
    return data ? JSON.parse(data) : [];
  },

  addTimerSession: (session: TimerSession): void => {
    const sessions = localStorageManager.getTimerSessions();
    sessions.push(session);
    localStorage.setItem(KEYS.TIMER_SESSIONS, JSON.stringify(sessions));
  },
};
