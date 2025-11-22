import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { chatWithAI, translateText, generateQuiz, generateFlashcards, generateTopicQuiz, generateProjectIdeas } from "./lib/openai";
import {
  chatMessageSchema,
  translateSchema,
  generateQuizSchema,
  generateFlashcardsSchema,
  generateTopicQuizSchema,
  generateProjectIdeasSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // AI Chat endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, conversationHistory } = req.body;
      
      chatMessageSchema.parse({ role: "user", content: message });

      const result = await chatWithAI(message, conversationHistory || []);
      res.json(result);
    } catch (error) {
      console.error("Chat error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data" });
      } else {
        res.status(500).json({ error: "Failed to process chat request" });
      }
    }
  });

  // Translation endpoint
  app.post("/api/translate", async (req, res) => {
    try {
      const data = translateSchema.parse(req.body);
      const translation = await translateText(data.text, data.targetLanguage);
      res.json({ translation });
    } catch (error) {
      console.error("Translation error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data" });
      } else {
        res.status(500).json({ error: "Failed to translate text" });
      }
    }
  });

  // Quiz generation endpoint
  app.post("/api/quiz/generate", async (req, res) => {
    try {
      const data = generateQuizSchema.parse(req.body);
      const quiz = await generateQuiz(data.pdfText, data.questionCount);
      res.json(quiz);
    } catch (error) {
      console.error("Quiz generation error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data" });
      } else {
        res.status(500).json({ error: "Failed to generate quiz" });
      }
    }
  });

  // Flashcard generation endpoint
  app.post("/api/flashcards/generate", async (req, res) => {
    try {
      const data = generateFlashcardsSchema.parse(req.body);
      const flashcards = await generateFlashcards(data.topic);
      res.json(flashcards);
    } catch (error) {
      console.error("Flashcard generation error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data" });
      } else {
        res.status(500).json({ error: "Failed to generate flashcards" });
      }
    }
  });

  // Topic quiz generation endpoint
  app.post("/api/quiz/topic", async (req, res) => {
    try {
      const data = generateTopicQuizSchema.parse(req.body);
      const quiz = await generateTopicQuiz(data.topic, data.difficulty, data.category, data.questionCount);
      res.json(quiz);
    } catch (error) {
      console.error("Topic quiz generation error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data" });
      } else {
        res.status(500).json({ error: "Failed to generate topic quiz" });
      }
    }
  });

  // Project ideas generation endpoint
  app.post("/api/projects/generate", async (req, res) => {
    try {
      const data = generateProjectIdeasSchema.parse(req.body);
      const projects = await generateProjectIdeas(data.topic, data.difficulty);
      res.json(projects);
    } catch (error) {
      console.error("Project ideas generation error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data" });
      } else {
        res.status(500).json({ error: "Failed to generate project ideas" });
      }
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
