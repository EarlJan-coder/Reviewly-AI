import { asc, desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { quizQuestions, quizzes } from "@/db/schema";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import type { SessionUser } from "@/lib/permissions";
import type {
  createQuizQuestionSchema,
  createQuizSchema,
  updateQuizQuestionSchema,
  updateQuizSchema
} from "@/lib/validators";
import { generateQuizFromDocument } from "@/services/ai.service";
import { getDocumentById } from "@/services/document.service";
import { getReviewerById } from "@/services/reviewer.service";
import { canAccessUserOwnedResource, whereAll } from "@/services/service-utils";
import { checkUsageLimit, incrementUsage } from "@/services/usage.service";
import type { z } from "zod";

const SAMPLE_QUESTIONS = [
  {
    question: "What is the main topic of this material?",
    choices: ["Placeholder topic", "Unrelated topic", "Future AI answer", "Manual answer"],
    correctAnswer: "Placeholder topic",
    explanation: "This is a placeholder question. AI quiz generation will be integrated later."
  },
  {
    question: "Which concept is most important in this lesson?",
    choices: ["Key concept placeholder", "Minor detail", "Citation format", "File name"],
    correctAnswer: "Key concept placeholder",
    explanation: "This sample answer will be replaced by generated quiz logic later."
  },
  {
    question: "What term should be reviewed before the exam?",
    choices: ["Important term placeholder", "Upload path", "Database index", "Session token"],
    correctAnswer: "Important term placeholder",
    explanation: "This is placeholder data only."
  }
];

export type QuizFilters = {
  search?: string | null;
  type?: string | null;
};

async function getQuizRecord(actor: SessionUser, quizId: string) {
  const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, quizId)).limit(1);

  if (!quiz) {
    throw new NotFoundError("Quiz not found");
  }

  if (!canAccessUserOwnedResource(actor, quiz.userId)) {
    throw new ForbiddenError();
  }

  return quiz;
}

export async function getUserQuizzes(actor: SessionUser, filters: QuizFilters = {}) {
  return db
    .select()
    .from(quizzes)
    .where(
      whereAll([
        actor.role === "ADMIN" ? undefined : eq(quizzes.userId, actor.id),
        filters.search ? ilike(quizzes.title, `%${filters.search}%`) : undefined,
        filters.type ? eq(quizzes.type, filters.type as typeof quizzes.$inferSelect.type) : undefined
      ])
    )
    .orderBy(desc(quizzes.createdAt));
}

export async function getQuizById(actor: SessionUser, quizId: string) {
  const quiz = await getQuizRecord(actor, quizId);
  const questions = await db
    .select()
    .from(quizQuestions)
    .where(eq(quizQuestions.quizId, quizId))
    .orderBy(asc(quizQuestions.orderIndex), asc(quizQuestions.createdAt));

  return {
    ...quiz,
    questions
  };
}

export async function createQuiz(actor: SessionUser, input: z.infer<typeof createQuizSchema>) {
  await checkUsageLimit(actor.id, "QUIZ_CREATE");

  let documentId = input.documentId ?? null;
  let documentTitle = input.title;
  let sourceText = "";

  if (input.documentId) {
    const document = await getDocumentById(actor, input.documentId);
    documentTitle = document.originalFileName;
    sourceText = document.extractedText ?? "";
  }

  if (input.reviewerId) {
    const reviewer = await getReviewerById(actor, input.reviewerId);
    documentId ??= reviewer.documentId;
    documentTitle = reviewer.title;
    sourceText = reviewer.content ?? reviewer.overview ?? sourceText;
  }

  const generatedQuiz = sourceText
    ? await generateQuizFromDocument({
        documentTitle,
        extractedText: sourceText,
        questionCount: 5
      })
    : null;

  const [quiz] = await db
    .insert(quizzes)
    .values({
      userId: actor.id,
      documentId,
      reviewerId: input.reviewerId ?? null,
      title: input.title || generatedQuiz?.title || "Generated Quiz",
      description: input.description ?? generatedQuiz?.description,
      type: input.type,
      status: "GENERATED"
    })
    .returning();

  if (generatedQuiz?.questions.length) {
    await db.insert(quizQuestions).values(
      generatedQuiz.questions.map((question, index) => ({
        quizId: quiz.id,
        question: question.question,
        choices: question.choices,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        orderIndex: index
      }))
    );
  } else if (input.includeSampleQuestions) {
    await db.insert(quizQuestions).values(
      SAMPLE_QUESTIONS.map((question, index) => ({
        quizId: quiz.id,
        ...question,
        orderIndex: index
      }))
    );
  }

  await incrementUsage({
    userId: actor.id,
    action: "QUIZ_CREATE",
    resourceId: quiz.id,
    resourceType: "QUIZ"
  });

  return getQuizById(actor, quiz.id);
}

export async function updateQuiz(actor: SessionUser, quizId: string, input: z.infer<typeof updateQuizSchema>) {
  await getQuizRecord(actor, quizId);

  const [quiz] = await db.update(quizzes).set(input).where(eq(quizzes.id, quizId)).returning();
  return quiz;
}

export async function deleteQuiz(actor: SessionUser, quizId: string) {
  await getQuizRecord(actor, quizId);
  const [quiz] = await db.delete(quizzes).where(eq(quizzes.id, quizId)).returning();
  return quiz;
}

export async function addQuizQuestion(
  actor: SessionUser,
  quizId: string,
  input: z.infer<typeof createQuizQuestionSchema>
) {
  await getQuizRecord(actor, quizId);

  const [question] = await db
    .insert(quizQuestions)
    .values({
      quizId,
      question: input.question,
      choices: input.choices,
      correctAnswer: input.correctAnswer,
      explanation: input.explanation,
      orderIndex: input.orderIndex
    })
    .returning();

  return question;
}

export async function updateQuizQuestion(
  actor: SessionUser,
  quizId: string,
  questionId: string,
  input: z.infer<typeof updateQuizQuestionSchema>
) {
  await getQuizRecord(actor, quizId);
  await getQuestionById(quizId, questionId);

  const [question] = await db
    .update(quizQuestions)
    .set(input)
    .where(eq(quizQuestions.id, questionId))
    .returning();

  return question;
}

export async function deleteQuizQuestion(actor: SessionUser, quizId: string, questionId: string) {
  await getQuizRecord(actor, quizId);
  await getQuestionById(quizId, questionId);

  const [question] = await db.delete(quizQuestions).where(eq(quizQuestions.id, questionId)).returning();
  return question;
}

async function getQuestionById(quizId: string, questionId: string) {
  const [question] = await db
    .select()
    .from(quizQuestions)
    .where(whereAll([eq(quizQuestions.id, questionId), eq(quizQuestions.quizId, quizId)]))
    .limit(1);

  if (!question) {
    throw new NotFoundError("Quiz question not found");
  }

  return question;
}
