import { apiFetch, buildQuery } from "@/lib/api/client";
import type { DocumentChunk, DocumentRecord, KeyTerm } from "@/lib/api/types";

export type DocumentFilters = {
  search?: string;
  fileType?: string;
  status?: string;
  subjectId?: string;
};

export function getDocuments(filters: DocumentFilters = {}) {
  return apiFetch<DocumentRecord[]>(`/api/documents${buildQuery(filters)}`);
}

export function getDocumentById(id: string) {
  return apiFetch<DocumentRecord>(`/api/documents/${id}`);
}

export function uploadDocument(file: File, subjectId?: string) {
  const formData = new FormData();
  formData.set("file", file);

  if (subjectId) {
    formData.set("subjectId", subjectId);
  }

  return apiFetch<DocumentRecord>("/api/documents/upload", {
    method: "POST",
    body: formData
  });
}

export function processDocument(id: string) {
  return apiFetch<DocumentRecord>(`/api/documents/${id}/process`, {
    method: "POST"
  });
}

export function updateDocument(id: string, input: { subjectId?: string | null; originalFileName?: string }) {
  return apiFetch<DocumentRecord>(`/api/documents/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input)
  });
}

export function deleteDocument(id: string) {
  return apiFetch<DocumentRecord>(`/api/documents/${id}`, {
    method: "DELETE"
  });
}

export function getDocumentChunks(id: string) {
  return apiFetch<DocumentChunk[]>(`/api/documents/${id}/chunks`);
}

export function getDocumentKeyTerms(id: string) {
  return apiFetch<KeyTerm[]>(`/api/documents/${id}/key-terms`);
}

export function generateDocumentKeyTerms(id: string) {
  return apiFetch<KeyTerm[]>(`/api/documents/${id}/key-terms`, {
    method: "POST"
  });
}
