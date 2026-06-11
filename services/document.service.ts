import { desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { documentChunks, documents, type DocumentStatus } from "@/db/schema";
import { BadRequestError, ForbiddenError, NotFoundError } from "@/lib/errors";
import type { SessionUser } from "@/lib/permissions";
import type { updateDocumentSchema, uploadDocumentSchema } from "@/lib/validators";
import { canAccessUserOwnedResource, whereAll } from "@/services/service-utils";
import { getSubjectById } from "@/services/subject.service";
import { checkUsageLimit, getPlanLimits, incrementUsage } from "@/services/usage.service";
import { deleteFile, getFileTypeFromName, uploadFile } from "@/services/storage.service";
import type { z } from "zod";

export type DocumentFilters = {
  search?: string | null;
  fileType?: string | null;
  status?: DocumentStatus | string | null;
  subjectId?: string | null;
};

async function ensureSubjectBelongsToActor(actor: SessionUser, subjectId?: string | null) {
  if (!subjectId) {
    return null;
  }

  const subject = await getSubjectById(actor, subjectId);

  if (subject.userId !== actor.id) {
    throw new ForbiddenError("Subject must belong to the authenticated user");
  }

  return subject;
}

export async function getUserDocuments(actor: SessionUser, filters: DocumentFilters = {}) {
  return db
    .select()
    .from(documents)
    .where(
      whereAll([
        actor.role === "ADMIN" ? undefined : eq(documents.userId, actor.id),
        filters.search ? ilike(documents.originalFileName, `%${filters.search}%`) : undefined,
        filters.fileType ? eq(documents.fileType, filters.fileType.toUpperCase()) : undefined,
        filters.status ? eq(documents.status, filters.status as DocumentStatus) : undefined,
        filters.subjectId ? eq(documents.subjectId, filters.subjectId) : undefined
      ])
    )
    .orderBy(desc(documents.createdAt));
}

export async function getDocumentById(actor: SessionUser, documentId: string) {
  const [document] = await db.select().from(documents).where(eq(documents.id, documentId)).limit(1);

  if (!document) {
    throw new NotFoundError("Document not found");
  }

  if (!canAccessUserOwnedResource(actor, document.userId)) {
    throw new ForbiddenError();
  }

  return document;
}

export async function getDocumentByStoredFileName(actor: SessionUser, fileKey: string) {
  const [document] = await db
    .select()
    .from(documents)
    .where(eq(documents.storedFileName, fileKey))
    .limit(1);

  if (!document) {
    throw new NotFoundError("File not found");
  }

  if (!canAccessUserOwnedResource(actor, document.userId)) {
    throw new ForbiddenError();
  }

  return document;
}

export async function uploadDocument(
  actor: SessionUser,
  file: File,
  input: z.infer<typeof uploadDocumentSchema>
) {
  getFileTypeFromName(file.name);
  await ensureSubjectBelongsToActor(actor, input.subjectId);
  await checkUsageLimit(actor.id, "DOCUMENT_UPLOAD");

  const maxFileSizeMb = getPlanLimits(actor.plan).maxFileSizeMb;
  const maxFileSizeBytes = maxFileSizeMb * 1024 * 1024;

  if (file.size > maxFileSizeBytes) {
    throw new BadRequestError(`${actor.plan} plan uploads are limited to ${maxFileSizeMb}MB`);
  }

  const storedFile = await uploadFile(file);

  try {
    const [document] = await db
      .insert(documents)
      .values({
        userId: actor.id,
        subjectId: input.subjectId ?? null,
        originalFileName: storedFile.originalFileName,
        storedFileName: storedFile.storedFileName,
        fileUrl: storedFile.fileUrl,
        fileType: storedFile.fileType,
        fileSize: storedFile.fileSize,
        status: "UPLOADED"
      })
      .returning();

    await incrementUsage({
      userId: actor.id,
      action: "DOCUMENT_UPLOAD",
      resourceId: document.id,
      resourceType: "DOCUMENT"
    });

    return document;
  } catch (error) {
    await deleteFile(storedFile.storedFileName);
    throw error;
  }
}

export async function updateDocument(
  actor: SessionUser,
  documentId: string,
  input: z.infer<typeof updateDocumentSchema>
) {
  await getDocumentById(actor, documentId);

  if ("subjectId" in input) {
    await ensureSubjectBelongsToActor(actor, input.subjectId);
  }

  const updates: Partial<typeof documents.$inferInsert> = {};

  if ("subjectId" in input) {
    updates.subjectId = input.subjectId ?? null;
  }

  if (input.originalFileName) {
    updates.originalFileName = input.originalFileName;
  }

  const [document] = await db
    .update(documents)
    .set(updates)
    .where(eq(documents.id, documentId))
    .returning();

  return document;
}

export async function updateDocumentStatus(
  documentId: string,
  status: DocumentStatus,
  fields: Partial<Pick<typeof documents.$inferInsert, "extractedText" | "pageCount" | "errorMessage">> = {}
) {
  const [document] = await db
    .update(documents)
    .set({
      status,
      ...fields
    })
    .where(eq(documents.id, documentId))
    .returning();

  return document;
}

export async function deleteDocument(actor: SessionUser, documentId: string) {
  const document = await getDocumentById(actor, documentId);
  const [deletedDocument] = await db.delete(documents).where(eq(documents.id, documentId)).returning();
  await deleteFile(document.storedFileName);
  return deletedDocument;
}

export async function getDocumentChunks(actor: SessionUser, documentId: string) {
  await getDocumentById(actor, documentId);

  return db
    .select()
    .from(documentChunks)
    .where(eq(documentChunks.documentId, documentId))
    .orderBy(documentChunks.chunkIndex);
}
