import { parseJsonBody } from "@/lib/api";
import { requireAuth } from "@/lib/permissions";
import { handleApiError, successResponse } from "@/lib/responses";
import { createChatSessionSchema } from "@/lib/validators";
import { createChatSession, getUserChatSessions } from "@/services/chat.service";

export async function GET() {
  try {
    const user = await requireAuth();
    const sessions = await getUserChatSessions(user);
    return successResponse(sessions);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const input = await parseJsonBody(request, createChatSessionSchema);
    const session = await createChatSession(user, input);
    return successResponse(session, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
