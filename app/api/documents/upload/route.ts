import { BadRequestError } from "@/lib/errors";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { uploadDocumentSchema } from "@/lib/validators";
import { uploadDocument } from "@/services/document.service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new BadRequestError("A file field is required");
    }

    const input = uploadDocumentSchema.parse({
      subjectId: formData.get("subjectId") || undefined
    });

    const document = await uploadDocument(user, file, input);
    return successResponse(document, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
