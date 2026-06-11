import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";

export async function GET() {
  try {
    const user = await requireAuth();
    return successResponse(user);
  } catch (error) {
    return handleApiError(error);
  }
}
