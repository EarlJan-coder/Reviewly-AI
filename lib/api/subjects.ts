import { apiFetch, buildQuery } from "@/lib/api/client";
import type { Subject } from "@/lib/api/types";

export function getSubjects(search?: string) {
  return apiFetch<Subject[]>(`/api/subjects${buildQuery({ search })}`);
}

export function createSubject(input: Pick<Subject, "name"> & Partial<Pick<Subject, "description" | "color">>) {
  return apiFetch<Subject>("/api/subjects", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export function updateSubject(id: string, input: Partial<Pick<Subject, "name" | "description" | "color">>) {
  return apiFetch<Subject>(`/api/subjects/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input)
  });
}

export function deleteSubject(id: string) {
  return apiFetch<Subject>(`/api/subjects/${id}`, {
    method: "DELETE"
  });
}
