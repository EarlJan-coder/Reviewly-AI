import { getSearchParams, parseJsonBody } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { createSubjectSchema } from "@/lib/validators";
import { createSubject, getUserSubjects } from "@/services/subject.service";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const searchParams = getSearchParams(request);
    const subjects = await getUserSubjects(user, searchParams.get("search"));
    return successResponse(subjects);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const input = await parseJsonBody(request, createSubjectSchema);
    const subject = await createSubject(user, input);
    return successResponse(subject, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
