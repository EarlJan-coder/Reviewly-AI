import { getSearchParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { getUserDocuments } from "@/services/document.service";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const searchParams = getSearchParams(request);
    const documents = await getUserDocuments(user, {
      search: searchParams.get("search"),
      fileType: searchParams.get("fileType"),
      status: searchParams.get("status"),
      subjectId: searchParams.get("subjectId")
    });
    return successResponse(documents);
  } catch (error) {
    return handleApiError(error);
  }
}
