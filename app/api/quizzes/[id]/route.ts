import { parseJsonBody, parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { updateQuizSchema } from "@/lib/validators";
import { deleteQuiz, getQuizById, updateQuiz } from "@/services/quiz.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const quiz = await getQuizById(user, id);
    return successResponse(quiz);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const input = await parseJsonBody(request, updateQuizSchema);
    const quiz = await updateQuiz(user, id, input);
    return successResponse(quiz);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const quiz = await deleteQuiz(user, id);
    return successResponse(quiz);
  } catch (error) {
    return handleApiError(error);
  }
}
