import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { BadRequestError } from "@/lib/errors";
import { getEnv } from "@/lib/env";

const LOCAL_STORAGE_ROOT = path.resolve(process.cwd(), "uploads");
const DOCUMENTS_FOLDER = "documents";

const SUPPORTED_FILE_TYPES = {
  ".pdf": "PDF",
  ".pptx": "PPTX",
  ".docx": "DOCX",
  ".txt": "TXT"
} as const;

export type SupportedFileType = (typeof SUPPORTED_FILE_TYPES)[keyof typeof SUPPORTED_FILE_TYPES];

export type StoredFile = {
  originalFileName: string;
  storedFileName: string;
  fileUrl: string;
  fileType: SupportedFileType;
  fileSize: number;
};

export function sanitizeFileName(fileName: string) {
  const baseName = path.basename(fileName).trim();
  const sanitized = baseName.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-");
  return sanitized || "uploaded-file";
}

export function getFileTypeFromName(fileName: string): SupportedFileType {
  const extension = path.extname(fileName).toLowerCase() as keyof typeof SUPPORTED_FILE_TYPES;
  const fileType = SUPPORTED_FILE_TYPES[extension];

  if (!fileType) {
    throw new BadRequestError("Unsupported file type. Upload PDF, PPTX, DOCX, or TXT files.");
  }

  return fileType;
}

export function getFileUrl(fileKey: string) {
  return `/api/files/${fileKey}`;
}

function assertLocalProvider() {
  const provider = getEnv().STORAGE_PROVIDER;

  if (provider !== "local") {
    throw new BadRequestError(
      `Storage provider "${provider}" is configured but not implemented yet. Use STORAGE_PROVIDER=local for now.`
    );
  }
}

export function getLocalFilePath(fileKey: string) {
  const resolvedPath = path.resolve(LOCAL_STORAGE_ROOT, fileKey);

  if (!resolvedPath.startsWith(LOCAL_STORAGE_ROOT)) {
    throw new BadRequestError("Invalid file path");
  }

  return resolvedPath;
}

export async function uploadFile(file: File): Promise<StoredFile> {
  assertLocalProvider();

  if (file.size <= 0) {
    throw new BadRequestError("Uploaded file is empty");
  }

  const originalFileName = sanitizeFileName(file.name);
  const fileType = getFileTypeFromName(originalFileName);
  const storedFileName = `${DOCUMENTS_FOLDER}/${randomUUID()}-${originalFileName}`;
  const filePath = getLocalFilePath(storedFileName);
  const fileBuffer = Buffer.from(await file.arrayBuffer());

  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, fileBuffer);

  return {
    originalFileName,
    storedFileName,
    fileUrl: getFileUrl(storedFileName),
    fileType,
    fileSize: file.size
  };
}

export async function deleteFile(fileKey: string) {
  assertLocalProvider();
  await rm(getLocalFilePath(fileKey), { force: true });
}

export async function readStoredFile(fileKey: string) {
  assertLocalProvider();
  return readFile(getLocalFilePath(fileKey));
}
