import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { markAllNotificationsRead } from "@/services/notification.service";

export async function PATCH() {
  try {
    const user = await requireAuth();
    const notifications = await markAllNotificationsRead(user);
    return successResponse(notifications);
  } catch (error) {
    return handleApiError(error);
  }
}
