import { getSearchParams, parseJsonBody } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { createQuizSchema } from "@/lib/validators";
import { createQuiz, getUserQuizzes } from "@/services/quiz.service";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const searchParams = getSearchParams(request);
    const quizzes = await getUserQuizzes(user, {
      search: searchParams.get("search"),
      type: searchParams.get("type")
    });
    return successResponse(quizzes);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const input = await parseJsonBody(request, createQuizSchema);
    const quiz = await createQuiz(user, input);
    return successResponse(quiz, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
