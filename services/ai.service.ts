import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { BadRequestError } from "@/lib/errors";
import { getEnv } from "@/lib/env";

const MAX_CONTEXT_CHARS = 24_000;

const reviewerOutputSchema = z.object({
  title: z.string().min(1).default("Generated Reviewer"),
  overview: z.string().min(1).default("Generated study overview."),
  content: z.string().min(1).default("Generated reviewer content."),
  keyConcepts: z.array(z.string()).default([]),
  importantTerms: z.array(z.string()).default([]),
  possibleQuestions: z.array(z.string()).default([])
});

const quizQuestionOutputSchema = z.object({
  question: z.string().min(1),
  choices: z.array(z.string()).default([]),
  correctAnswer: z.string().min(1),
  explanation: z.string().default("")
});

const quizOutputSchema = z.object({
  title: z.string().min(1).default("Generated Quiz"),
  description: z.string().default("AI-generated quiz."),
  questions: z.array(quizQuestionOutputSchema).default([])
});

const flashcardOutputSchema = z.object({
  title: z.string().min(1).default("Generated Flashcards"),
  description: z.string().default("AI-generated flashcard deck."),
  cards: z
    .array(
      z.object({
        front: z.string().min(1),
        back: z.string().min(1),
        difficulty: z.string().default("MEDIUM")
      })
    )
    .default([])
});

const keyTermsOutputSchema = z.object({
  terms: z
    .array(
      z.object({
        term: z.string().min(1),
        definition: z.string().min(1)
      })
    )
    .default([])
});

export type GeneratedReviewer = z.infer<typeof reviewerOutputSchema>;
export type GeneratedQuiz = z.infer<typeof quizOutputSchema>;
export type GeneratedFlashcards = z.infer<typeof flashcardOutputSchema>;
export type GeneratedKeyTerms = z.infer<typeof keyTermsOutputSchema>["terms"];

export type ChatMessageForAi = {
  role: "USER" | "ASSISTANT" | "SYSTEM";
  content: string;
};

export type SearchableChunk = {
  id: string;
  content: string;
};

let aiClient: GoogleGenAI | null = null;

function getGeminiClient() {
  if (aiClient) {
    return aiClient;
  }

  const { GEMINI_API_KEY } = getEnv();

  if (!GEMINI_API_KEY) {
    throw new BadRequestError("GEMINI_API_KEY is not configured");
  }

  aiClient = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  return aiClient;
}

async function generateText(prompt: string, responseMimeType?: "application/json") {
  const { GEMINI_MODEL } = getEnv();
  const response = await getGeminiClient().models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      temperature: 0.35,
      ...(responseMimeType ? { responseMimeType } : {})
    }
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  return text;
}

function trimContext(text: string) {
  const cleanText = text.replace(/\s+/g, " ").trim();
  return cleanText.length > MAX_CONTEXT_CHARS ? cleanText.slice(0, MAX_CONTEXT_CHARS) : cleanText;
}

function extractJson(text: string) {
  const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch?.[1] ?? text;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("Gemini response did not contain valid JSON");
  }

  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as unknown;
}

async function generateStructured<TSchema extends z.ZodType>(
  prompt: string,
  schema: TSchema
): Promise<z.infer<TSchema>> {
  const text = await generateText(prompt, "application/json");
  return schema.parse(extractJson(text));
}

export async function generateReviewerFromDocument(input: {
  documentTitle: string;
  extractedText: string;
}): Promise<GeneratedReviewer> {
  return generateStructured(
    `You are ReviewlyAI, a study reviewer generator for students.
Create a concise but useful reviewer from the material below.
Return only JSON with these keys:
title: string
overview: string
content: markdown string
keyConcepts: string[]
importantTerms: string[]
possibleQuestions: string[]

Document title: ${input.documentTitle}
Material:
${trimContext(input.extractedText)}`,
    reviewerOutputSchema
  );
}

export async function generateQuizFromDocument(input: {
  documentTitle: string;
  extractedText: string;
  questionCount?: number;
}): Promise<GeneratedQuiz> {
  const questionCount = input.questionCount ?? 5;

  return generateStructured(
    `You are ReviewlyAI, a quiz generator for students.
Create ${questionCount} multiple-choice questions from the material below.
Return only JSON with these keys:
title: string
description: string
questions: array of objects with question, choices, correctAnswer, explanation.
Each question should have exactly 4 choices.

Document title: ${input.documentTitle}
Material:
${trimContext(input.extractedText)}`,
    quizOutputSchema
  );
}

export async function generateFlashcardsFromDocument(input: {
  documentTitle: string;
  extractedText: string;
  cardCount?: number;
}): Promise<GeneratedFlashcards> {
  const cardCount = input.cardCount ?? 10;

  return generateStructured(
    `You are ReviewlyAI, a flashcard generator for students.
Create ${cardCount} study flashcards from the material below.
Return only JSON with these keys:
title: string
description: string
cards: array of objects with front, back, difficulty.
Use difficulty values EASY, MEDIUM, or HARD.

Document title: ${input.documentTitle}
Material:
${trimContext(input.extractedText)}`,
    flashcardOutputSchema
  );
}

export async function generateKeyTermsFromDocument(input: {
  documentTitle: string;
  extractedText: string;
}): Promise<GeneratedKeyTerms> {
  const result = await generateStructured(
    `You are ReviewlyAI, a key-term extractor for students.
Extract important exam-review terms from the material below.
Return only JSON with this key:
terms: array of objects with term and definition.

Document title: ${input.documentTitle}
Material:
${trimContext(input.extractedText)}`,
    keyTermsOutputSchema
  );

  return result.terms;
}

export async function generateChatResponse(input: {
  documentTitle: string;
  documentText: string;
  messages: ChatMessageForAi[];
}) {
  const conversation = input.messages
    .slice(-12)
    .map((message) => `${message.role}: ${message.content}`)
    .join("\n");

  return generateText(
    `You are ReviewlyAI, a helpful study assistant.
Answer the student's latest question using the study material when possible.
If the answer is not in the material, say so clearly and give study-safe guidance.

Document title: ${input.documentTitle}
Study material:
${trimContext(input.documentText)}

Conversation:
${conversation}`
  );
}

export async function createEmbeddings(input: string | string[]) {
  const { GEMINI_EMBEDDING_MODEL } = getEnv();
  const contents = Array.isArray(input) ? input : [input];
  const response = await getGeminiClient().models.embedContent({
    model: GEMINI_EMBEDDING_MODEL,
    contents
  });

  return response.embeddings?.map((embedding) => embedding.values ?? []) ?? [];
}

export async function searchRelevantChunks(input: {
  query: string;
  chunks: SearchableChunk[];
  limit?: number;
}) {
  const queryTerms = tokenizeForSearch(input.query);
  const limit = input.limit ?? 5;

  return input.chunks
    .map((chunk) => ({
      ...chunk,
      score: scoreChunk(queryTerms, tokenizeForSearch(chunk.content))
    }))
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}

function tokenizeForSearch(text: string) {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((term) => term.length > 2)
  );
}

function scoreChunk(queryTerms: Set<string>, chunkTerms: Set<string>) {
  if (queryTerms.size === 0 || chunkTerms.size === 0) {
    return 0;
  }

  let matches = 0;

  queryTerms.forEach((term) => {
    if (chunkTerms.has(term)) {
      matches += 1;
    }
  });

  return matches / queryTerms.size;
}
