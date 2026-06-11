import { parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import {
  generateDocumentKeyTerms,
  getDocumentKeyTerms
} from "@/services/key-term.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const terms = await getDocumentKeyTerms(user, id);
    return successResponse(terms);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const terms = await generateDocumentKeyTerms(user, id);
    return successResponse(terms, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
