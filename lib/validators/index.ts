import { z } from "zod";

const uuid = z.uuid();
const optionalUuid = uuid.optional();
const nullableUuid = uuid.nullable().optional();

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(255),
  email: z.email().toLowerCase(),
  password: z.string().min(8).max(128)
});

export const loginSchema = z.object({
  email: z.email().toLowerCase(),
  password: z.string().min(1)
});

export const createSubjectSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).optional().nullable(),
  color: z.string().trim().max(32).optional().nullable()
});

export const updateSubjectSchema = createSubjectSchema.partial();

export const uploadDocumentSchema = z.object({
  subjectId: nullableUuid
});

export const updateDocumentSchema = z.object({
  subjectId: nullableUuid,
  originalFileName: z.string().trim().min(1).max(512).optional()
});

export const createReviewerSchema = z.object({
  documentId: uuid,
  subjectId: optionalUuid,
  title: z.string().trim().min(1).max(255).optional()
});

export const updateReviewerSchema = z.object({
  title: z.string().trim().min(1).max(255).optional(),
  overview: z.string().trim().optional().nullable(),
  content: z.string().trim().optional().nullable(),
  keyConcepts: z.array(z.string().trim()).optional(),
  importantTerms: z.array(z.string().trim()).optional(),
  possibleQuestions: z.array(z.string().trim()).optional(),
  subjectId: nullableUuid,
  status: z.enum(["DRAFT", "GENERATED", "FAILED"]).optional()
});

export const createQuizSchema = z
  .object({
    documentId: optionalUuid,
    reviewerId: optionalUuid,
    title: z.string().trim().min(1).max(255),
    description: z.string().trim().optional().nullable(),
    type: z
      .enum(["MULTIPLE_CHOICE", "TRUE_FALSE", "IDENTIFICATION", "MIXED"])
      .default("MIXED"),
    includeSampleQuestions: z.boolean().optional().default(false)
  })
  .refine((data) => data.documentId || data.reviewerId, {
    message: "documentId or reviewerId is required",
    path: ["documentId"]
  });

export const updateQuizSchema = z.object({
  title: z.string().trim().min(1).max(255).optional(),
  description: z.string().trim().optional().nullable(),
  type: z
    .enum(["MULTIPLE_CHOICE", "TRUE_FALSE", "IDENTIFICATION", "MIXED"])
    .optional(),
  status: z.enum(["DRAFT", "GENERATED", "FAILED"]).optional()
});

export const createQuizQuestionSchema = z.object({
  question: z.string().trim().min(1),
  choices: z.array(z.string().trim().min(1)).default([]),
  correctAnswer: z.string().trim().min(1),
  explanation: z.string().trim().optional().nullable(),
  orderIndex: z.number().int().min(0).optional().default(0)
});

export const updateQuizQuestionSchema = createQuizQuestionSchema.partial();

export const createFlashcardDeckSchema = z
  .object({
    documentId: optionalUuid,
    reviewerId: optionalUuid,
    title: z.string().trim().min(1).max(255),
    description: z.string().trim().optional().nullable()
  })
  .refine((data) => data.documentId || data.reviewerId, {
    message: "documentId or reviewerId is required",
    path: ["documentId"]
  });

export const updateFlashcardDeckSchema = z.object({
  title: z.string().trim().min(1).max(255).optional(),
  description: z.string().trim().optional().nullable()
});

export const createFlashcardSchema = z.object({
  front: z.string().trim().min(1),
  back: z.string().trim().min(1),
  difficulty: z.string().trim().min(1).max(32).optional().default("MEDIUM"),
  orderIndex: z.number().int().min(0).optional().default(0)
});

export const updateFlashcardSchema = createFlashcardSchema.partial();

export const createChatSessionSchema = z.object({
  documentId: uuid,
  title: z.string().trim().min(1).max(255).optional()
});

export const createChatMessageSchema = z.object({
  content: z.string().trim().min(1)
});
