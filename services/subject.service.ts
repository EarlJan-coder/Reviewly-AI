import { desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import type { SessionUser } from "@/lib/permissions";
import { canAccessUserOwnedResource, whereAll } from "@/services/service-utils";
import type { createSubjectSchema, updateSubjectSchema } from "@/lib/validators";
import type { z } from "zod";

export async function getUserSubjects(actor: SessionUser, search?: string | null) {
  return db
    .select()
    .from(subjects)
    .where(
      whereAll([
        actor.role === "ADMIN" ? undefined : eq(subjects.userId, actor.id),
        search ? ilike(subjects.name, `%${search}%`) : undefined
      ])
    )
    .orderBy(desc(subjects.createdAt));
}

export async function getSubjectById(actor: SessionUser, subjectId: string) {
  const [subject] = await db.select().from(subjects).where(eq(subjects.id, subjectId)).limit(1);

  if (!subject) {
    throw new NotFoundError("Subject not found");
  }

  if (!canAccessUserOwnedResource(actor, subject.userId)) {
    throw new ForbiddenError();
  }

  return subject;
}

export async function createSubject(actor: SessionUser, input: z.infer<typeof createSubjectSchema>) {
  const [subject] = await db
    .insert(subjects)
    .values({
      userId: actor.id,
      name: input.name,
      description: input.description,
      color: input.color
    })
    .returning();

  return subject;
}

export async function updateSubject(
  actor: SessionUser,
  subjectId: string,
  input: z.infer<typeof updateSubjectSchema>
) {
  await getSubjectById(actor, subjectId);

  const [subject] = await db
    .update(subjects)
    .set(input)
    .where(eq(subjects.id, subjectId))
    .returning();

  return subject;
}

export async function deleteSubject(actor: SessionUser, subjectId: string) {
  await getSubjectById(actor, subjectId);

  const [subject] = await db.delete(subjects).where(eq(subjects.id, subjectId)).returning();
  return subject;
}
