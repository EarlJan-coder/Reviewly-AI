import { and, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import { usageLogs, users, type UserPlan } from "@/db/schema";
import { LimitExceededError, NotFoundError } from "@/lib/errors";
import { getEnv } from "@/lib/env";
import type { UsageAction } from "@/types";

export type UsageLimitValue = number | null;

export type PlanLimits = {
  uploads: UsageLimitValue;
  reviewers: UsageLimitValue;
  quizzes: UsageLimitValue;
  flashcardDecks: UsageLimitValue;
  chatMessages: UsageLimitValue;
  maxFileSizeMb: number;
};

function getMonthStart(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1, 0, 0, 0, 0));
}

export function getPlanLimits(plan: UserPlan): PlanLimits {
  const env = getEnv();

  const limits: Record<UserPlan, PlanLimits> = {
    FREE: {
      uploads: env.MAX_FREE_UPLOADS,
      reviewers: 5,
      quizzes: 5,
      flashcardDecks: 5,
      chatMessages: 20,
      maxFileSizeMb: env.MAX_FREE_FILE_SIZE_MB
    },
    STUDENT: {
      uploads: env.MAX_STUDENT_UPLOADS,
      reviewers: 100,
      quizzes: 100,
      flashcardDecks: 100,
      chatMessages: 500,
      maxFileSizeMb: 50
    },
    PRO: {
      uploads: env.MAX_PRO_UPLOADS,
      reviewers: null,
      quizzes: null,
      flashcardDecks: null,
      chatMessages: null,
      maxFileSizeMb: 100
    }
  };

  return limits[plan];
}

function getLimitForAction(limits: PlanLimits, action: UsageAction) {
  switch (action) {
    case "DOCUMENT_UPLOAD":
      return limits.uploads;
    case "REVIEWER_CREATE":
      return limits.reviewers;
    case "QUIZ_CREATE":
      return limits.quizzes;
    case "FLASHCARD_DECK_CREATE":
      return limits.flashcardDecks;
    case "CHAT_MESSAGE":
      return limits.chatMessages;
    case "DOCUMENT_PROCESS":
      return null;
  }
}

async function getUserPlan(userId: string) {
  const [user] = await db
    .select({ plan: users.plan })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    throw new NotFoundError("User not found");
  }

  return user.plan;
}

export async function getUserUsage(userId: string) {
  const monthStart = getMonthStart();
  const logs = await db
    .select({
      action: usageLogs.action,
      tokensUsed: usageLogs.tokensUsed,
      createdAt: usageLogs.createdAt
    })
    .from(usageLogs)
    .where(and(eq(usageLogs.userId, userId), gte(usageLogs.createdAt, monthStart)))
    .orderBy(desc(usageLogs.createdAt));

  const monthlyUsage = logs.reduce<Record<string, { count: number; tokensUsed: number }>>(
    (accumulator, log) => {
      accumulator[log.action] ??= { count: 0, tokensUsed: 0 };
      accumulator[log.action].count += 1;
      accumulator[log.action].tokensUsed += log.tokensUsed;
      return accumulator;
    },
    {}
  );

  return {
    monthStart,
    monthlyUsage,
    logs
  };
}

export async function checkUsageLimit(userId: string, action: UsageAction) {
  const plan = await getUserPlan(userId);
  const limits = getPlanLimits(plan);
  const limit = getLimitForAction(limits, action);

  if (limit === null) {
    return {
      allowed: true,
      limit,
      used: 0,
      remaining: null
    };
  }

  const monthStart = getMonthStart();
  const currentUsage = await db
    .select({ id: usageLogs.id })
    .from(usageLogs)
    .where(
      and(
        eq(usageLogs.userId, userId),
        eq(usageLogs.action, action),
        gte(usageLogs.createdAt, monthStart)
      )
    );

  const used = currentUsage.length;

  if (used >= limit) {
    throw new LimitExceededError(`Monthly ${action.toLowerCase()} limit reached for your plan`);
  }

  return {
    allowed: true,
    limit,
    used,
    remaining: limit - used
  };
}

export async function incrementUsage({
  userId,
  action,
  resourceId,
  resourceType,
  tokensUsed = 0,
  metadata
}: {
  userId: string;
  action: UsageAction;
  resourceId?: string | null;
  resourceType?: string | null;
  tokensUsed?: number;
  metadata?: Record<string, unknown> | null;
}) {
  const [log] = await db
    .insert(usageLogs)
    .values({
      userId,
      action,
      resourceId,
      resourceType,
      tokensUsed,
      metadata
    })
    .returning();

  return log;
}

export async function getUsageLimitsForUser(userId: string) {
  const plan = await getUserPlan(userId);
  return {
    plan,
    limits: getPlanLimits(plan)
  };
}
