import { parseJsonBody, parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { updateQuizQuestionSchema } from "@/lib/validators";
import { deleteQuizQuestion, updateQuizQuestion } from "@/services/quiz.service";

type Context = {
  params: Promise<{ id: string; questionId: string }>;
};

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id, questionId } = await parseRouteParams(context.params);
    const input = await parseJsonBody(request, updateQuizQuestionSchema);
    const question = await updateQuizQuestion(user, id, questionId, input);
    return successResponse(question);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id, questionId } = await parseRouteParams(context.params);
    const question = await deleteQuizQuestion(user, id, questionId);
    return successResponse(question);
  } catch (error) {
    return handleApiError(error);
  }
}
