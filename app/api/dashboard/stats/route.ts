import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { getDashboardStats } from "@/services/dashboard.service";

export async function GET() {
  try {
    const user = await requireAuth();
    const stats = await getDashboardStats(user);
    return successResponse(stats);
  } catch (error) {
    return handleApiError(error);
  }
}
