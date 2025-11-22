import { z } from "zod";

// TypeScript interfaces for localStorage-based data models
// Using interfaces instead of Drizzle tables since we're using localStorage for persistence

export interface UserProgress {
  name: string;
  xp: number;
  streak: number;
  quizzesTaken: number;
  lastStudyDate: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  followUpQuestions?: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  userAnswer?: number;
}

export interface Quiz {
  id: string;
  pdfName: string;
  questions: QuizQuestion[];
  score?: number;
  completedAt?: number;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
}

export interface FlashcardSet {
  id: string;
  topic: string;
  cards: Flashcard[];
  createdAt: number;
}

export interface TimerSession {
  id: string;
  duration: number;
  completedAt: number;
  xpEarned: number;
}

// Zod schemas for validation
export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1, "Message cannot be empty"),
});

export const translateSchema = z.object({
  text: z.string().min(1, "Text to translate is required"),
  targetLanguage: z.enum(["es", "fr", "de", "hi", "zh", "ja", "ko"]),
});

export const generateQuizSchema = z.object({
  pdfText: z.string().min(100, "PDF content too short to generate quiz"),
  questionCount: z.number().int().min(5).max(100),
});

export const generateFlashcardsSchema = z.object({
  topic: z.string().min(3, "Topic must be at least 3 characters"),
});

export const generateTopicQuizSchema = z.object({
  topic: z.string().min(3, "Topic must be at least 3 characters"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  category: z.enum(["science", "history", "literature", "mathematics", "geography", "technology", "general"]),
  questionCount: z.number().int().min(5).max(20),
});

export const generateProjectIdeasSchema = z.object({
  topic: z.string().min(3, "Topic must be at least 3 characters"),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
});

// Export types
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type TranslateInput = z.infer<typeof translateSchema>;
export type GenerateQuizInput = z.infer<typeof generateQuizSchema>;
export type GenerateFlashcardsInput = z.infer<typeof generateFlashcardsSchema>;
export type GenerateTopicQuizInput = z.infer<typeof generateTopicQuizSchema>;
export type GenerateProjectIdeasInput = z.infer<typeof generateProjectIdeasSchema>;

// Keep original user schema for potential future use
import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
