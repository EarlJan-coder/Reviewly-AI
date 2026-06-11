import { count, desc } from "drizzle-orm";
import { db } from "@/db";
import {
  chatSessions,
  documents,
  flashcardDecks,
  quizzes,
  reviewers,
  usageLogs,
  users
} from "@/db/schema";
import { sanitizeUser } from "@/services/auth.service";

export async function getAdminUsers() {
  const rows = await db.select().from(users).orderBy(desc(users.createdAt));
  return rows.map(sanitizeUser);
}

export async function getAdminDocuments() {
  return db.select().from(documents).orderBy(desc(documents.createdAt));
}

export async function getAdminUsage() {
  return db.select().from(usageLogs).orderBy(desc(usageLogs.createdAt));
}

async function tableCount(table: typeof users) {
  const [result] = await db.select({ value: count() }).from(table);
  return result.value;
}

export async function getAdminStats() {
  const [totalUsers, totalDocuments, totalReviewers, totalQuizzes, totalFlashcardDecks, totalChatSessions] =
    await Promise.all([
      tableCount(users),
      tableCount(documents as unknown as typeof users),
      tableCount(reviewers as unknown as typeof users),
      tableCount(quizzes as unknown as typeof users),
      tableCount(flashcardDecks as unknown as typeof users),
      tableCount(chatSessions as unknown as typeof users)
    ]);

  return {
    totalUsers,
    totalDocuments,
    totalReviewers,
    totalQuizzes,
    totalFlashcardDecks,
    totalChatSessions
  };
}
