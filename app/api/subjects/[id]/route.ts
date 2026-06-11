import { parseJsonBody, parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { updateSubjectSchema } from "@/lib/validators";
import { deleteSubject, getSubjectById, updateSubject } from "@/services/subject.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const subject = await getSubjectById(user, id);
    return successResponse(subject);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const input = await parseJsonBody(request, updateSubjectSchema);
    const subject = await updateSubject(user, id, input);
    return successResponse(subject);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const subject = await deleteSubject(user, id);
    return successResponse(subject);
  } catch (error) {
    return handleApiError(error);
  }
}
