import { parseJsonBody } from "@/lib/api";
import { handleApiError, successResponse } from "@/lib/responses";
import { registerSchema } from "@/lib/validators";
import { registerUser } from "@/services/auth.service";

export async function POST(request: Request) {
  try {
    const input = await parseJsonBody(request, registerSchema);
    const user = await registerUser(input);
    return successResponse(user, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
