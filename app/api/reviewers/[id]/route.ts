import { parseJsonBody, parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { updateReviewerSchema } from "@/lib/validators";
import { deleteReviewer, getReviewerById, updateReviewer } from "@/services/reviewer.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const reviewer = await getReviewerById(user, id);
    return successResponse(reviewer);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const input = await parseJsonBody(request, updateReviewerSchema);
    const reviewer = await updateReviewer(user, id, input);
    return successResponse(reviewer);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const reviewer = await deleteReviewer(user, id);
    return successResponse(reviewer);
  } catch (error) {
    return handleApiError(error);
  }
}
