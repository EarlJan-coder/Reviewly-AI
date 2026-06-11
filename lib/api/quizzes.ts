import { apiFetch, buildQuery } from "@/lib/api/client";
import type { Quiz } from "@/lib/api/types";

export function getQuizzes(filters: { search?: string; type?: string } = {}) {
  return apiFetch<Quiz[]>(`/api/quizzes${buildQuery(filters)}`);
}

export function getQuizById(id: string) {
  return apiFetch<Quiz>(`/api/quizzes/${id}`);
}

export function generateQuiz(input: {
  documentId?: string;
  reviewerId?: string;
  title: string;
  description?: string;
  type?: Quiz["type"];
  includeSampleQuestions?: boolean;
}) {
  return apiFetch<Quiz>("/api/quizzes", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export function deleteQuiz(id: string) {
  return apiFetch<Quiz>(`/api/quizzes/${id}`, {
    method: "DELETE"
  });
}
