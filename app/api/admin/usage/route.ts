import { requireAdmin } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { getAdminUsage } from "@/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    const usage = await getAdminUsage();
    return successResponse(usage);
  } catch (error) {
    return handleApiError(error);
  }
}
