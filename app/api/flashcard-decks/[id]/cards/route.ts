import { parseJsonBody, parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { createFlashcardSchema } from "@/lib/validators";
import { addFlashcard } from "@/services/flashcard.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const input = await parseJsonBody(request, createFlashcardSchema);
    const card = await addFlashcard(user, id, input);
    return successResponse(card, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
