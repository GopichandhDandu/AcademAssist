import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertStudyTopicSchema, insertTextSummarySchema, insertQuizSchema } from "@shared/schema";
import { generateStudyTopics, summarizeText, generateQuiz } from "./services/gemini";

export async function registerRoutes(app: Express): Promise<Server> {
  // Study Topic Recommendations
  app.post("/api/study-topics", async (req, res) => {
    try {
      const validatedData = insertStudyTopicSchema.parse(req.body);
      
      const recommendations = await generateStudyTopics(
        validatedData.subject,
        validatedData.level,
        validatedData.specificAreas || undefined
      );

      // Save to storage (with proper database fields)
      const studyTopic = await storage.createStudyTopic({
        subject: validatedData.subject,
        level: validatedData.level,
        focus: validatedData.specificAreas || null,
        recommendations
      } as any);

      res.json({ topics: recommendations });
    } catch (error: any) {
      res.status(400).json({ 
        message: error.message || "Failed to generate study topic recommendations" 
      });
    }
  });

  app.get("/api/study-topics/:id", async (req, res) => {
    try {
      const studyTopic = await storage.getStudyTopic(req.params.id);
      if (!studyTopic) {
        return res.status(404).json({ message: "Study topic not found" });
      }
      res.json(studyTopic);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to retrieve study topic" });
    }
  });

  // Text Summarization
  app.post("/api/summaries", async (req, res) => {
    try {
      const validatedData = insertTextSummarySchema.parse(req.body);
      
      const summaryResult = await summarizeText(
        validatedData.text,
        validatedData.length,
        validatedData.style
      );

      // Save to storage (with proper database fields)
      const textSummary = await storage.createTextSummary({
        originalText: validatedData.text,
        summaryLength: validatedData.length,
        summaryStyle: validatedData.style,
        summary: summaryResult
      } as any);

      res.json({ summary: summaryResult });
    } catch (error: any) {
      res.status(400).json({ 
        message: error.message || "Failed to generate text summary" 
      });
    }
  });

  app.get("/api/summaries/:id", async (req, res) => {
    try {
      const summary = await storage.getTextSummary(req.params.id);
      if (!summary) {
        return res.status(404).json({ message: "Summary not found" });
      }
      res.json(summary);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to retrieve summary" });
    }
  });

  // Quiz Generation
  app.post("/api/quizzes", async (req, res) => {
    try {
      const validatedData = insertQuizSchema.parse(req.body);
      
      const questions = await generateQuiz(
        "topic",
        validatedData.topic,
        "",
        validatedData.questionCount,
        validatedData.questionType,
        "mixed"
      );

      // Save to storage (with proper database fields)
      const quiz = await storage.createQuiz({
        source: "topic",
        topic: validatedData.topic,
        content: null,
        questionCount: validatedData.questionCount,
        questionType: validatedData.questionType,
        difficulty: "mixed",
        questions
      } as any);

      res.json({ questions });
    } catch (error: any) {
      res.status(400).json({ 
        message: error.message || "Failed to generate quiz" 
      });
    }
  });

  app.get("/api/quizzes/:id", async (req, res) => {
    try {
      const quiz = await storage.getQuiz(req.params.id);
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found" });
      }
      res.json(quiz);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to retrieve quiz" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
