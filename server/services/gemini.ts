import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
//   - do not change this unless explicitly requested by the user

// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface TopicRecommendation {
  title: string;
  description: string;
  duration: string;
  difficulty: string;
}

export interface SummaryResult {
  keyPoints: string[];
  content: string;
  originalLength: number;
  summaryLength: number;
  reduction: number;
}

export interface QuizQuestion {
  id: string;
  type: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export async function generateStudyTopics(
  subject: string,
  level: string,
  focus?: string
): Promise<TopicRecommendation[]> {
  try {
    const prompt = `Generate 5-7 study topic recommendations for the subject "${subject}" at ${level} level.
    ${focus ? `Focus areas: ${focus}` : ''}
    
    For each topic, provide:
    - title: A clear, specific topic name
    - description: 2-3 sentences explaining what the student will learn
    - duration: Estimated study time (e.g., "2-3 hours", "1-2 days")
    - difficulty: One of: "Beginner", "Intermediate", "Advanced"
    
    Respond with JSON in this format:
    {
      "topics": [
        {
          "title": "Topic Name",
          "description": "Description of what will be learned",
          "duration": "2-3 hours",
          "difficulty": "Intermediate"
        }
      ]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: "You are an expert educational consultant who provides personalized study recommendations.",
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            topics: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  duration: { type: "string" },
                  difficulty: { type: "string" }
                },
                required: ["title", "description", "duration", "difficulty"]
              }
            }
          },
          required: ["topics"]
        }
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      return result.topics || [];
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    throw new Error("Failed to generate study topic recommendations: " + (error as Error).message);
  }
}

export async function summarizeText(
  text: string,
  length: string,
  style: string
): Promise<SummaryResult> {
  try {
    const lengthInstructions = {
      brief: "2-3 sentences maximum",
      moderate: "1 paragraph (4-6 sentences)",
      detailed: "2-3 paragraphs"
    };

    const styleInstructions = {
      academic: "formal academic tone with precise terminology",
      simple: "clear, simple language accessible to general audiences",
      bullet: "organized bullet points highlighting key information"
    };

    const prompt = `Summarize the following text in ${lengthInstructions[length as keyof typeof lengthInstructions]} using ${styleInstructions[style as keyof typeof styleInstructions]}.

    Also provide:
    - 3-5 key points as bullet points
    - Word count analysis (original vs summary)
    
    Text to summarize:
    ${text}
    
    Respond with JSON in this format:
    {
      "keyPoints": ["Point 1", "Point 2", "Point 3"],
      "content": "The summary text",
      "originalLength": ${text.split(' ').length},
      "summaryLength": 0
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: "You are an expert at creating clear, accurate summaries of complex texts.",
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            keyPoints: {
              type: "array",
              items: { type: "string" }
            },
            content: { type: "string" },
            originalLength: { type: "number" },
            summaryLength: { type: "number" }
          },
          required: ["keyPoints", "content", "originalLength", "summaryLength"]
        }
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      const summaryWordCount = result.content ? result.content.split(' ').length : 0;
      const originalWordCount = text.split(' ').length;
      
      return {
        keyPoints: result.keyPoints || [],
        content: result.content || "",
        originalLength: originalWordCount,
        summaryLength: summaryWordCount,
        reduction: Math.round((1 - summaryWordCount / originalWordCount) * 100)
      };
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    throw new Error("Failed to summarize text: " + (error as Error).message);
  }
}

export async function generateQuiz(
  source: string,
  topic: string,
  content: string,
  questionCount: number,
  questionType: string,
  difficulty: string
): Promise<QuizQuestion[]> {
  try {
    const sourceText = source === 'topic' ? `Topic: ${topic}` : `Content: ${content}`;
    
    const typeInstructions = {
      'multiple-choice': 'multiple choice questions with 4 options each',
      'true-false': 'true/false questions',
      'short-answer': 'short answer questions requiring 1-2 sentence responses',
      'mixed': 'a mix of multiple choice, true/false, and short answer questions'
    };

    const prompt = `Generate ${questionCount} ${typeInstructions[questionType as keyof typeof typeInstructions]} based on: ${sourceText}

    Difficulty level: ${difficulty}
    
    For each question, provide:
    - id: unique identifier (q1, q2, etc.)
    - type: question type ("multiple-choice", "true-false", or "short-answer")
    - question: the question text
    - options: array of 4 options (only for multiple choice)
    - correctAnswer: the correct answer (for multiple choice: "A", "B", "C", or "D"; for true/false: "True" or "False"; for short answer: the expected answer)
    - explanation: brief explanation of why the answer is correct
    
    Respond with JSON in this format:
    {
      "questions": [
        {
          "id": "q1",
          "type": "multiple-choice",
          "question": "Question text?",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "A",
          "explanation": "Explanation text"
        }
      ]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: "You are an expert educator who creates engaging and educational quiz questions.",
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  type: { type: "string" },
                  question: { type: "string" },
                  options: {
                    type: "array",
                    items: { type: "string" }
                  },
                  correctAnswer: { type: "string" },
                  explanation: { type: "string" }
                },
                required: ["id", "type", "question", "correctAnswer", "explanation"]
              }
            }
          },
          required: ["questions"]
        }
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      return result.questions || [];
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    throw new Error("Failed to generate quiz questions: " + (error as Error).message);
  }
}
