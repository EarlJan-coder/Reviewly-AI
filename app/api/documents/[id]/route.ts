import { parseJsonBody, parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { updateDocumentSchema } from "@/lib/validators";
import { deleteDocument, getDocumentById, updateDocument } from "@/services/document.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const document = await getDocumentById(user, id);
    return successResponse(document);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const input = await parseJsonBody(request, updateDocumentSchema);
    const document = await updateDocument(user, id, input);
    return successResponse(document);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const document = await deleteDocument(user, id);
    return successResponse(document);
  } catch (error) {
    return handleApiError(error);
  }
}
