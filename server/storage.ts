import { type StudyTopic, type InsertStudyTopic, type TextSummary, type InsertTextSummary, type Quiz, type InsertQuiz } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Study Topics
  createStudyTopic(topic: InsertStudyTopic): Promise<StudyTopic>;
  getStudyTopic(id: string): Promise<StudyTopic | undefined>;
  
  // Text Summaries
  createTextSummary(summary: InsertTextSummary): Promise<TextSummary>;
  getTextSummary(id: string): Promise<TextSummary | undefined>;
  
  // Quizzes
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  getQuiz(id: string): Promise<Quiz | undefined>;
}

export class MemStorage implements IStorage {
  private studyTopics: Map<string, StudyTopic>;
  private textSummaries: Map<string, TextSummary>;
  private quizzes: Map<string, Quiz>;

  constructor() {
    this.studyTopics = new Map();
    this.textSummaries = new Map();
    this.quizzes = new Map();
  }

  async createStudyTopic(insertTopic: InsertStudyTopic): Promise<StudyTopic> {
    const id = randomUUID();
    const topic: StudyTopic = { 
      ...insertTopic,
      focus: insertTopic.focus || null,
      id, 
      createdAt: new Date() 
    };
    this.studyTopics.set(id, topic);
    return topic;
  }

  async getStudyTopic(id: string): Promise<StudyTopic | undefined> {
    return this.studyTopics.get(id);
  }

  async createTextSummary(insertSummary: InsertTextSummary): Promise<TextSummary> {
    const id = randomUUID();
    const summary: TextSummary = { 
      ...insertSummary, 
      id, 
      createdAt: new Date() 
    };
    this.textSummaries.set(id, summary);
    return summary;
  }

  async getTextSummary(id: string): Promise<TextSummary | undefined> {
    return this.textSummaries.get(id);
  }

  async createQuiz(insertQuiz: InsertQuiz): Promise<Quiz> {
    const id = randomUUID();
    const quiz: Quiz = { 
      ...insertQuiz,
      topic: insertQuiz.topic || null,
      content: insertQuiz.content || null,
      id, 
      createdAt: new Date() 
    };
    this.quizzes.set(id, quiz);
    return quiz;
  }

  async getQuiz(id: string): Promise<Quiz | undefined> {
    return this.quizzes.get(id);
  }
}

export const storage = new MemStorage();
