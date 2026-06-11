import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { getUserUsage } from "@/services/usage.service";

export async function GET() {
  try {
    const user = await requireAuth();
    const usage = await getUserUsage(user.id);
    return successResponse(usage);
  } catch (error) {
    return handleApiError(error);
  }
}
