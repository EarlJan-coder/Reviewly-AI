import { parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { processDocument } from "@/services/processing.service";

type Context = {
  params: Promise<{ id: string }>;
};

export const runtime = "nodejs";

export async function POST(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const document = await processDocument(user, id);
    return successResponse(document);
  } catch (error) {
    return handleApiError(error);
  }
}
