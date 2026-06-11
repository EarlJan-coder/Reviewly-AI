import { getSearchParams, parseJsonBody } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { createFlashcardDeckSchema } from "@/lib/validators";
import { createFlashcardDeck, getUserFlashcardDecks } from "@/services/flashcard.service";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const searchParams = getSearchParams(request);
    const decks = await getUserFlashcardDecks(user, {
      search: searchParams.get("search")
    });
    return successResponse(decks);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const input = await parseJsonBody(request, createFlashcardDeckSchema);
    const deck = await createFlashcardDeck(user, input);
    return successResponse(deck, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
