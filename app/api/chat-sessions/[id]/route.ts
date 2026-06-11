import { parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { deleteChatSession, getChatSessionById } from "@/services/chat.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const session = await getChatSessionById(user, id);
    return successResponse(session);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const session = await deleteChatSession(user, id);
    return successResponse(session);
  } catch (error) {
    return handleApiError(error);
  }
}
