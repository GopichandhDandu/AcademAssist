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

export const insertStudyTopicSchema = createInsertSchema(studyTopics).omit({
  id: true,
  createdAt: true,
}).extend({
  specificAreas: z.string().optional().transform(val => val || undefined)
}).transform(data => ({
  subject: data.subject,
  level: data.level,
  focus: data.specificAreas || data.focus,
  recommendations: data.recommendations
}));

export const insertTextSummarySchema = createInsertSchema(textSummaries).omit({
  id: true,
  createdAt: true,
}).extend({
  text: z.string(),
  length: z.string(),
  style: z.string()
}).transform(data => ({
  originalText: data.text || data.originalText,
  summaryLength: data.length || data.summaryLength,
  summaryStyle: data.style || data.summaryStyle,
  summary: data.summary
}));

export const insertQuizSchema = createInsertSchema(quizzes).omit({
  id: true,
  createdAt: true,
}).extend({
  topic: z.string(),
  questionCount: z.number(),
  questionType: z.string()
}).transform(data => ({
  source: "topic",
  topic: data.topic,
  content: null,
  questionCount: data.questionCount,
  questionType: data.questionType,
  difficulty: "mixed",
  questions: data.questions
}));

export type InsertStudyTopic = z.infer<typeof insertStudyTopicSchema>;
export type StudyTopic = typeof studyTopics.$inferSelect;

export type InsertTextSummary = z.infer<typeof insertTextSummarySchema>;
export type TextSummary = typeof textSummaries.$inferSelect;

export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type Quiz = typeof quizzes.$inferSelect;
