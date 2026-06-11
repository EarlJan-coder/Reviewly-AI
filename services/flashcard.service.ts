import { asc, desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { flashcardDecks, flashcards } from "@/db/schema";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import type { SessionUser } from "@/lib/permissions";
import type {
  createFlashcardDeckSchema,
  createFlashcardSchema,
  updateFlashcardDeckSchema,
  updateFlashcardSchema
} from "@/lib/validators";
import { generateFlashcardsFromDocument } from "@/services/ai.service";
import { getDocumentById } from "@/services/document.service";
import { getReviewerById } from "@/services/reviewer.service";
import { canAccessUserOwnedResource, whereAll } from "@/services/service-utils";
import { checkUsageLimit, incrementUsage } from "@/services/usage.service";
import type { z } from "zod";

export type FlashcardDeckFilters = {
  search?: string | null;
};

async function getDeckRecord(actor: SessionUser, deckId: string) {
  const [deck] = await db.select().from(flashcardDecks).where(eq(flashcardDecks.id, deckId)).limit(1);

  if (!deck) {
    throw new NotFoundError("Flashcard deck not found");
  }

  if (!canAccessUserOwnedResource(actor, deck.userId)) {
    throw new ForbiddenError();
  }

  return deck;
}

export async function getUserFlashcardDecks(actor: SessionUser, filters: FlashcardDeckFilters = {}) {
  return db
    .select()
    .from(flashcardDecks)
    .where(
      whereAll([
        actor.role === "ADMIN" ? undefined : eq(flashcardDecks.userId, actor.id),
        filters.search ? ilike(flashcardDecks.title, `%${filters.search}%`) : undefined
      ])
    )
    .orderBy(desc(flashcardDecks.createdAt));
}

export async function getFlashcardDeckById(actor: SessionUser, deckId: string) {
  const deck = await getDeckRecord(actor, deckId);
  const cards = await db
    .select()
    .from(flashcards)
    .where(eq(flashcards.deckId, deckId))
    .orderBy(asc(flashcards.orderIndex), asc(flashcards.createdAt));

  return {
    ...deck,
    cards
  };
}

export async function createFlashcardDeck(
  actor: SessionUser,
  input: z.infer<typeof createFlashcardDeckSchema>
) {
  await checkUsageLimit(actor.id, "FLASHCARD_DECK_CREATE");

  let documentId = input.documentId ?? null;
  let documentTitle = input.title;
  let sourceText = "";

  if (input.documentId) {
    const document = await getDocumentById(actor, input.documentId);
    documentTitle = document.originalFileName;
    sourceText = document.extractedText ?? "";
  }

  if (input.reviewerId) {
    const reviewer = await getReviewerById(actor, input.reviewerId);
    documentId ??= reviewer.documentId;
    documentTitle = reviewer.title;
    sourceText = reviewer.content ?? reviewer.overview ?? sourceText;
  }

  const generatedDeck = sourceText
    ? await generateFlashcardsFromDocument({
        documentTitle,
        extractedText: sourceText,
        cardCount: 10
      })
    : null;

  const [deck] = await db
    .insert(flashcardDecks)
    .values({
      userId: actor.id,
      documentId,
      reviewerId: input.reviewerId ?? null,
      title: input.title || generatedDeck?.title || "Generated Flashcards",
      description: input.description ?? generatedDeck?.description
    })
    .returning();

  if (generatedDeck?.cards.length) {
    await db.insert(flashcards).values(
      generatedDeck.cards.map((card, index) => ({
        deckId: deck.id,
        front: card.front,
        back: card.back,
        difficulty: card.difficulty,
        orderIndex: index
      }))
    );
  }

  await incrementUsage({
    userId: actor.id,
    action: "FLASHCARD_DECK_CREATE",
    resourceId: deck.id,
    resourceType: "FLASHCARD_DECK"
  });

  return getFlashcardDeckById(actor, deck.id);
}

export async function updateFlashcardDeck(
  actor: SessionUser,
  deckId: string,
  input: z.infer<typeof updateFlashcardDeckSchema>
) {
  await getDeckRecord(actor, deckId);

  const [deck] = await db.update(flashcardDecks).set(input).where(eq(flashcardDecks.id, deckId)).returning();
  return deck;
}

export async function deleteFlashcardDeck(actor: SessionUser, deckId: string) {
  await getDeckRecord(actor, deckId);
  const [deck] = await db.delete(flashcardDecks).where(eq(flashcardDecks.id, deckId)).returning();
  return deck;
}

export async function addFlashcard(
  actor: SessionUser,
  deckId: string,
  input: z.infer<typeof createFlashcardSchema>
) {
  await getDeckRecord(actor, deckId);

  const [card] = await db
    .insert(flashcards)
    .values({
      deckId,
      front: input.front,
      back: input.back,
      difficulty: input.difficulty,
      orderIndex: input.orderIndex
    })
    .returning();

  return card;
}

export async function updateFlashcard(
  actor: SessionUser,
  deckId: string,
  cardId: string,
  input: z.infer<typeof updateFlashcardSchema>
) {
  await getDeckRecord(actor, deckId);
  await getFlashcardById(deckId, cardId);

  const [card] = await db.update(flashcards).set(input).where(eq(flashcards.id, cardId)).returning();
  return card;
}

export async function deleteFlashcard(actor: SessionUser, deckId: string, cardId: string) {
  await getDeckRecord(actor, deckId);
  await getFlashcardById(deckId, cardId);

  const [card] = await db.delete(flashcards).where(eq(flashcards.id, cardId)).returning();
  return card;
}

async function getFlashcardById(deckId: string, cardId: string) {
  const [card] = await db
    .select()
    .from(flashcards)
    .where(whereAll([eq(flashcards.id, cardId), eq(flashcards.deckId, deckId)]))
    .limit(1);

  if (!card) {
    throw new NotFoundError("Flashcard not found");
  }

  return card;
}
