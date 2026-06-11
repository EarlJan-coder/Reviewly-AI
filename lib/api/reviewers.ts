import { apiFetch, buildQuery } from "@/lib/api/client";
import type { Reviewer } from "@/lib/api/types";

export function getReviewers(filters: { search?: string; subjectId?: string } = {}) {
  return apiFetch<Reviewer[]>(`/api/reviewers${buildQuery(filters)}`);
}

export function getReviewerById(id: string) {
  return apiFetch<Reviewer>(`/api/reviewers/${id}`);
}

export function generateReviewer(input: { documentId: string; subjectId?: string; title?: string }) {
  return apiFetch<Reviewer>("/api/reviewers", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export function updateReviewer(id: string, input: Partial<Reviewer>) {
  return apiFetch<Reviewer>(`/api/reviewers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input)
  });
}

export function regenerateReviewer(id: string) {
  return apiFetch<Reviewer>(`/api/reviewers/${id}/regenerate-placeholder`, {
    method: "POST"
  });
}

export function deleteReviewer(id: string) {
  return apiFetch<Reviewer>(`/api/reviewers/${id}`, {
    method: "DELETE"
  });
}
