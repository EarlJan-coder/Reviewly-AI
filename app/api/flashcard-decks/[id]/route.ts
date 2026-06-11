import { parseJsonBody, parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { updateFlashcardDeckSchema } from "@/lib/validators";
import {
  deleteFlashcardDeck,
  getFlashcardDeckById,
  updateFlashcardDeck
} from "@/services/flashcard.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const deck = await getFlashcardDeckById(user, id);
    return successResponse(deck);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const input = await parseJsonBody(request, updateFlashcardDeckSchema);
    const deck = await updateFlashcardDeck(user, id, input);
    return successResponse(deck);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const deck = await deleteFlashcardDeck(user, id);
    return successResponse(deck);
  } catch (error) {
    return handleApiError(error);
  }
}
