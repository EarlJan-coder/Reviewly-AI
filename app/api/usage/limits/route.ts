import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { getUsageLimitsForUser } from "@/services/usage.service";

export async function GET() {
  try {
    const user = await requireAuth();
    const limits = await getUsageLimitsForUser(user.id);
    return successResponse(limits);
  } catch (error) {
    return handleApiError(error);
  }
}
