import { parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { getDocumentChunks } from "@/services/document.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const chunks = await getDocumentChunks(user, id);
    return successResponse(chunks);
  } catch (error) {
    return handleApiError(error);
  }
}
