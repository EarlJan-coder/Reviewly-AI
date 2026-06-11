import { parseJsonBody, parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { updateFlashcardSchema } from "@/lib/validators";
import { deleteFlashcard, updateFlashcard } from "@/services/flashcard.service";

type Context = {
  params: Promise<{ id: string; cardId: string }>;
};

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id, cardId } = await parseRouteParams(context.params);
    const input = await parseJsonBody(request, updateFlashcardSchema);
    const card = await updateFlashcard(user, id, cardId, input);
    return successResponse(card);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id, cardId } = await parseRouteParams(context.params);
    const card = await deleteFlashcard(user, id, cardId);
    return successResponse(card);
  } catch (error) {
    return handleApiError(error);
  }
}
