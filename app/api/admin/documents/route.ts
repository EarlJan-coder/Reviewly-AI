import { requireAdmin } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { getAdminDocuments } from "@/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    const documents = await getAdminDocuments();
    return successResponse(documents);
  } catch (error) {
    return handleApiError(error);
  }
}
