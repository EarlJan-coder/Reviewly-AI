import { parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { regenerateReviewerPlaceholder } from "@/services/reviewer.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const reviewer = await regenerateReviewerPlaceholder(user, id);
    return successResponse(reviewer);
  } catch (error) {
    return handleApiError(error);
  }
}
