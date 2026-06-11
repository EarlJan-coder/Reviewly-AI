import { getSearchParams, parseJsonBody } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { createReviewerSchema } from "@/lib/validators";
import { createReviewer, getUserReviewers } from "@/services/reviewer.service";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const searchParams = getSearchParams(request);
    const reviewers = await getUserReviewers(user, {
      search: searchParams.get("search"),
      subjectId: searchParams.get("subjectId")
    });
    return successResponse(reviewers);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const input = await parseJsonBody(request, createReviewerSchema);
    const reviewer = await createReviewer(user, input);
    return successResponse(reviewer, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
