import { parseJsonBody, parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { createQuizQuestionSchema } from "@/lib/validators";
import { addQuizQuestion } from "@/services/quiz.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const input = await parseJsonBody(request, createQuizQuestionSchema);
    const question = await addQuizQuestion(user, id, input);
    return successResponse(question, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
