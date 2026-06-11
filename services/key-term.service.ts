import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { documentKeyTerms } from "@/db/schema";
import { BadRequestError } from "@/lib/errors";
import type { SessionUser } from "@/lib/permissions";
import { generateKeyTermsFromDocument } from "@/services/ai.service";
import { getDocumentById } from "@/services/document.service";

export async function getDocumentKeyTerms(actor: SessionUser, documentId: string) {
  await getDocumentById(actor, documentId);

  return db
    .select()
    .from(documentKeyTerms)
    .where(eq(documentKeyTerms.documentId, documentId))
    .orderBy(asc(documentKeyTerms.term));
}

export async function generateDocumentKeyTerms(actor: SessionUser, documentId: string) {
  const document = await getDocumentById(actor, documentId);

  if (!document.extractedText) {
    throw new BadRequestError("Process the document before extracting key terms");
  }

  const generatedTerms = await generateKeyTermsFromDocument({
    documentTitle: document.originalFileName,
    extractedText: document.extractedText
  });

  await db.delete(documentKeyTerms).where(eq(documentKeyTerms.documentId, documentId));

  if (generatedTerms.length === 0) {
    return [];
  }

  return db
    .insert(documentKeyTerms)
    .values(
      generatedTerms.map((term) => ({
        documentId,
        userId: actor.id,
        term: term.term,
        definition: term.definition,
        importance: "HIGH",
        relatedTopic: null
      }))
    )
    .returning();
}
