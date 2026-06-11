import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { NextResponse } from "next/server";
import { parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError } from "@/lib/responses";
import { getDocumentByStoredFileName } from "@/services/document.service";
import { getLocalFilePath } from "@/services/storage.service";

type Context = {
  params: Promise<{ key: string[] }>;
};

const CONTENT_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".txt": "text/plain; charset=utf-8"
};

export const runtime = "nodejs";

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { key } = await parseRouteParams(context.params);
    const fileKey = key.join("/");
    const document = await getDocumentByStoredFileName(user, fileKey);
    const buffer = await readFile(getLocalFilePath(document.storedFileName));
    const contentType = CONTENT_TYPES[extname(document.originalFileName).toLowerCase()] ?? "application/octet-stream";

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${document.originalFileName}"`
      }
    });
  } catch (error) {
    return handleApiError(error);
  }
}
