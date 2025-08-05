import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const studyTopics = pgTable("study_topics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subject: text("subject").notNull(),
  level: text("level").notNull(), // beginner, intermediate, advanced, graduate
  focus: text("focus"),
  recommendations: jsonb("recommendations").notNull(), // array of topic objects
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const textSummaries = pgTable("text_summaries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  originalText: text("original_text").notNull(),
  summaryLength: text("summary_length").notNull(), // brief, moderate, detailed
  summaryStyle: text("summary_style").notNull(), // academic, simple, bullet
  summary: jsonb("summary").notNull(), // summary object with keyPoints and content
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  source: text("source").notNull(), // topic or text
  topic: text("topic"),
  content: text("content"),
  questionCount: integer("question_count").notNull(),
  questionType: text("question_type").notNull(), // multiple-choice, true-false, short-answer, mixed
  difficulty: text("difficulty").notNull(), // easy, medium, hard, mixed
  questions: jsonb("questions").notNull(), // array of question objects
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertStudyTopicSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  level: z.string().min(1, "Level is required"),
  specificAreas: z.string().optional()
});

export const insertTextSummarySchema = z.object({
  text: z.string().min(1, "Text is required"),
  length: z.string().min(1, "Length is required"),
  style: z.string().min(1, "Style is required")
});

export const insertQuizSchema = z.object({
  topic: z.string().min(1, "Topic is required"),
  questionCount: z.number().min(1).max(20),
  questionType: z.string().min(1, "Question type is required")
});

export type InsertStudyTopic = z.infer<typeof insertStudyTopicSchema>;
export type StudyTopic = typeof studyTopics.$inferSelect;

export type InsertTextSummary = z.infer<typeof insertTextSummarySchema>;
export type TextSummary = typeof textSummaries.$inferSelect;

export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type Quiz = typeof quizzes.$inferSelect;
