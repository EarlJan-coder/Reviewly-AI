import { requireAdmin } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { getAdminStats } from "@/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    const stats = await getAdminStats();
    return successResponse(stats);
  } catch (error) {
    return handleApiError(error);
  }
}
