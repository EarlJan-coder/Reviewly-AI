import { desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { reviewers } from "@/db/schema";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import type { SessionUser } from "@/lib/permissions";
import type { createReviewerSchema, updateReviewerSchema } from "@/lib/validators";
import { generateReviewerFromDocument } from "@/services/ai.service";
import { getDocumentById } from "@/services/document.service";
import { canAccessUserOwnedResource, whereAll } from "@/services/service-utils";
import { getSubjectById } from "@/services/subject.service";
import { checkUsageLimit, incrementUsage } from "@/services/usage.service";
import type { z } from "zod";

const PLACEHOLDER_REVIEWER = {
  title: "Generated Reviewer Placeholder",
  overview: "This is a placeholder overview. AI reviewer generation will be integrated later.",
  content: "This section will contain the generated reviewer.",
  keyConcepts: [] as string[],
  importantTerms: [] as string[],
  possibleQuestions: [] as string[]
};

export type ReviewerFilters = {
  search?: string | null;
  subjectId?: string | null;
};

async function ensureSubjectForReviewer(actor: SessionUser, subjectId?: string | null) {
  if (!subjectId) {
    return null;
  }

  const subject = await getSubjectById(actor, subjectId);

  if (subject.userId !== actor.id) {
    throw new ForbiddenError("Subject must belong to the authenticated user");
  }

  return subject;
}

export async function getUserReviewers(actor: SessionUser, filters: ReviewerFilters = {}) {
  return db
    .select()
    .from(reviewers)
    .where(
      whereAll([
        actor.role === "ADMIN" ? undefined : eq(reviewers.userId, actor.id),
        filters.search ? ilike(reviewers.title, `%${filters.search}%`) : undefined,
        filters.subjectId ? eq(reviewers.subjectId, filters.subjectId) : undefined
      ])
    )
    .orderBy(desc(reviewers.createdAt));
}

export async function getReviewerById(actor: SessionUser, reviewerId: string) {
  const [reviewer] = await db.select().from(reviewers).where(eq(reviewers.id, reviewerId)).limit(1);

  if (!reviewer) {
    throw new NotFoundError("Reviewer not found");
  }

  if (!canAccessUserOwnedResource(actor, reviewer.userId)) {
    throw new ForbiddenError();
  }

  return reviewer;
}

export async function createReviewer(actor: SessionUser, input: z.infer<typeof createReviewerSchema>) {
  await checkUsageLimit(actor.id, "REVIEWER_CREATE");
  const document = await getDocumentById(actor, input.documentId);
  await ensureSubjectForReviewer(actor, input.subjectId);
  const generatedReviewer = await generateReviewerFromDocument({
    documentTitle: document.originalFileName,
    extractedText: document.extractedText ?? PLACEHOLDER_REVIEWER.content
  });

  const [reviewer] = await db
    .insert(reviewers)
    .values({
      userId: actor.id,
      documentId: document.id,
      subjectId: input.subjectId ?? document.subjectId,
      title: input.title ?? generatedReviewer.title,
      overview: generatedReviewer.overview,
      content: generatedReviewer.content,
      keyConcepts: generatedReviewer.keyConcepts,
      importantTerms: generatedReviewer.importantTerms,
      possibleQuestions: generatedReviewer.possibleQuestions,
      status: "GENERATED"
    })
    .returning();

  await incrementUsage({
    userId: actor.id,
    action: "REVIEWER_CREATE",
    resourceId: reviewer.id,
    resourceType: "REVIEWER"
  });

  return reviewer;
}

export async function updateReviewer(
  actor: SessionUser,
  reviewerId: string,
  input: z.infer<typeof updateReviewerSchema>
) {
  await getReviewerById(actor, reviewerId);

  if ("subjectId" in input) {
    await ensureSubjectForReviewer(actor, input.subjectId);
  }

  const [reviewer] = await db
    .update(reviewers)
    .set(input)
    .where(eq(reviewers.id, reviewerId))
    .returning();

  return reviewer;
}

export async function deleteReviewer(actor: SessionUser, reviewerId: string) {
  await getReviewerById(actor, reviewerId);
  const [reviewer] = await db.delete(reviewers).where(eq(reviewers.id, reviewerId)).returning();
  return reviewer;
}

export async function regenerateReviewerPlaceholder(actor: SessionUser, reviewerId: string) {
  const existingReviewer = await getReviewerById(actor, reviewerId);

  if (!existingReviewer.documentId) {
    throw new NotFoundError("Reviewer is not connected to a document");
  }

  const document = await getDocumentById(actor, existingReviewer.documentId);
  const generatedReviewer = await generateReviewerFromDocument({
    documentTitle: document.originalFileName,
    extractedText: document.extractedText ?? existingReviewer.content ?? PLACEHOLDER_REVIEWER.content
  });

  const [reviewer] = await db
    .update(reviewers)
    .set({
      title: generatedReviewer.title,
      overview: generatedReviewer.overview,
      content: generatedReviewer.content,
      keyConcepts: generatedReviewer.keyConcepts,
      importantTerms: generatedReviewer.importantTerms,
      possibleQuestions: generatedReviewer.possibleQuestions,
      status: "GENERATED"
    })
    .where(eq(reviewers.id, reviewerId))
    .returning();

  return reviewer;
}
