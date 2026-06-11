import { parseJsonBody, parseRouteParams } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { createChatMessageSchema } from "@/lib/validators";
import { addChatMessage, getChatMessages } from "@/services/chat.service";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const messages = await getChatMessages(user, id);
    return successResponse(messages);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request, context: Context) {
  try {
    const user = await requireAuth();
    const { id } = await parseRouteParams(context.params);
    const input = await parseJsonBody(request, createChatMessageSchema);
    const messages = await addChatMessage(user, id, input);
    return successResponse(messages, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
