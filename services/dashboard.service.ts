import { and, count, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import {
  chatSessions,
  documents,
  flashcardDecks,
  quizzes,
  reviewers,
  usageLogs
} from "@/db/schema";
import type { SessionUser } from "@/lib/permissions";

function monthStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
}

async function countByUser(table: typeof documents, userId: string): Promise<number> {
  const [result] = await db.select({ value: count() }).from(table).where(eq(table.userId, userId));
  return result.value;
}

export async function getDashboardStats(actor: SessionUser) {
  const [totalDocuments, totalReviewers, totalQuizzes, totalFlashcardDecks, totalChatSessions] =
    await Promise.all([
      countByUser(documents, actor.id),
      countByUser(reviewers as unknown as typeof documents, actor.id),
      countByUser(quizzes as unknown as typeof documents, actor.id),
      countByUser(flashcardDecks as unknown as typeof documents, actor.id),
      countByUser(chatSessions as unknown as typeof documents, actor.id)
    ]);

  const recentDocuments = await db
    .select()
    .from(documents)
    .where(eq(documents.userId, actor.id))
    .orderBy(desc(documents.createdAt))
    .limit(5);

  const recentReviewers = await db
    .select()
    .from(reviewers)
    .where(eq(reviewers.userId, actor.id))
    .orderBy(desc(reviewers.createdAt))
    .limit(5);

  const usage = await db
    .select({
      action: usageLogs.action,
      tokensUsed: usageLogs.tokensUsed,
      createdAt: usageLogs.createdAt
    })
    .from(usageLogs)
    .where(and(eq(usageLogs.userId, actor.id), gte(usageLogs.createdAt, monthStart())));

  const monthlyUsage = usage.reduce<Record<string, { count: number; tokensUsed: number }>>(
    (accumulator, log) => {
      accumulator[log.action] ??= { count: 0, tokensUsed: 0 };
      accumulator[log.action].count += 1;
      accumulator[log.action].tokensUsed += log.tokensUsed;
      return accumulator;
    },
    {}
  );

  return {
    totalDocuments,
    totalReviewers,
    totalQuizzes,
    totalFlashcardDecks,
    totalChatSessions,
    recentDocuments,
    recentReviewers,
    monthlyUsage
  };
}
