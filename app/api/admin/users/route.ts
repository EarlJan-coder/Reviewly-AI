import { requireAdmin } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { getAdminUsers } from "@/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    const users = await getAdminUsers();
    return successResponse(users);
  } catch (error) {
    return handleApiError(error);
  }
}
