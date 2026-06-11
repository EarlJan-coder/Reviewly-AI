import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { getUserNotifications } from "@/services/notification.service";

export async function GET() {
  try {
    const user = await requireAuth();
    const notifications = await getUserNotifications(user);
    return successResponse(notifications);
  } catch (error) {
    return handleApiError(error);
  }
}
