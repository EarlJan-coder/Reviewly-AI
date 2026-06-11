import { apiFetch, buildQuery } from "@/lib/api/client";
import type { FlashcardDeck } from "@/lib/api/types";

export function getFlashcardDecks(filters: { search?: string } = {}) {
  return apiFetch<FlashcardDeck[]>(`/api/flashcard-decks${buildQuery(filters)}`);
}

export function getFlashcardDeckById(id: string) {
  return apiFetch<FlashcardDeck>(`/api/flashcard-decks/${id}`);
}

export function generateFlashcards(input: {
  documentId?: string;
  reviewerId?: string;
  title: string;
  description?: string;
}) {
  return apiFetch<FlashcardDeck>("/api/flashcard-decks", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export function deleteFlashcardDeck(id: string) {
  return apiFetch<FlashcardDeck>(`/api/flashcard-decks/${id}`, {
    method: "DELETE"
  });
}
