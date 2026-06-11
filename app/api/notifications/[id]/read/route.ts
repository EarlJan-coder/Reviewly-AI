import { parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { markNotificationRead } from "@/services/notification.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const notification = await markNotificationRead(user, id);
    return successResponse(notification);
  } catch (error) {
    return handleApiError(error);
  }
}
