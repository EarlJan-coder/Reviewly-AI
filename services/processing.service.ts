import { eq } from "drizzle-orm";
import { db } from "@/db";
import { documentChunks, documents } from "@/db/schema";
import type { SessionUser } from "@/lib/permissions";
import { getDocumentById, updateDocumentStatus } from "@/services/document.service";
import { readStoredFile } from "@/services/storage.service";
import { incrementUsage } from "@/services/usage.service";

const PLACEHOLDER_EXTRACTED_TEXT =
  "This is placeholder extracted text. AI document extraction will be implemented later.";

export async function processDocument(actor: SessionUser, documentId: string) {
  const document = await getDocumentById(actor, documentId);

  await updateDocumentStatus(documentId, "PROCESSING", {
    errorMessage: null
  });

  try {
    const extractedText = await extractTextFromDocument(document.storedFileName, document.fileType);
    const cleanedText = cleanExtractedText(extractedText);
    const chunks = chunkText(cleanedText);

    await saveDocumentChunks(documentId, chunks);

    const updatedDocument = await updateDocumentStatus(documentId, "READY", {
      extractedText: cleanedText,
      pageCount: document.fileType === "TXT" ? 1 : null,
      errorMessage: null
    });

    await incrementUsage({
      userId: document.userId,
      action: "DOCUMENT_PROCESS",
      resourceId: document.id,
      resourceType: "DOCUMENT"
    });

    return updatedDocument;
  } catch (error) {
    await updateDocumentStatus(documentId, "FAILED", {
      errorMessage: error instanceof Error ? error.message : "Document processing failed"
    });

    throw error;
  }
}

export async function extractTextFromDocument(fileUrl: string, fileType: string) {
  if (fileType === "TXT") {
    const buffer = await readStoredFile(fileUrl);
    const text = buffer.toString("utf8");
    return text.trim().length > 0 ? text : PLACEHOLDER_EXTRACTED_TEXT;
  }

  return `${PLACEHOLDER_EXTRACTED_TEXT} ${fileType} extraction is a TODO for a future update.`;
}

export function cleanExtractedText(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

export function chunkText(text: string) {
  const maxChunkLength = 1200;
  const chunks: Array<{ content: string; tokenCount: number }> = [];

  for (let index = 0; index < text.length; index += maxChunkLength) {
    const content = text.slice(index, index + maxChunkLength).trim();

    if (content.length > 0) {
      chunks.push({
        content,
        tokenCount: estimateTokenCount(content)
      });
    }
  }

  return chunks.length > 0
    ? chunks
    : [{ content: PLACEHOLDER_EXTRACTED_TEXT, tokenCount: estimateTokenCount(PLACEHOLDER_EXTRACTED_TEXT) }];
}

export async function saveDocumentChunks(
  documentId: string,
  chunks: Array<{ content: string; tokenCount: number }>
) {
  const [document] = await db.select().from(documents).where(eq(documents.id, documentId)).limit(1);

  if (!document) {
    return [];
  }

  await db.delete(documentChunks).where(eq(documentChunks.documentId, documentId));

  if (chunks.length === 0) {
    return [];
  }

  return db
    .insert(documentChunks)
    .values(
      chunks.map((chunk, index) => ({
        documentId,
        userId: document.userId,
        chunkIndex: index,
        content: chunk.content,
        tokenCount: chunk.tokenCount
      }))
    )
    .returning();
}

function estimateTokenCount(text: string) {
  return Math.ceil(text.split(/\s+/).filter(Boolean).length * 1.3);
}
