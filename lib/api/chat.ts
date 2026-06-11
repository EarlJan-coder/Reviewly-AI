import { apiFetch } from "@/lib/api/client";
import type { ChatMessage, ChatSession } from "@/lib/api/types";

export function getChatSessions() {
  return apiFetch<ChatSession[]>("/api/chat-sessions");
}

export function createChatSession(input: { documentId: string; title?: string }) {
  return apiFetch<ChatSession>("/api/chat-sessions", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export function deleteChatSession(id: string) {
  return apiFetch<ChatSession>(`/api/chat-sessions/${id}`, {
    method: "DELETE"
  });
}

export function getChatMessages(sessionId: string) {
  return apiFetch<ChatMessage[]>(`/api/chat-sessions/${sessionId}/messages`);
}

export function sendChatMessage(sessionId: string, content: string) {
  return apiFetch<{ userMessage: ChatMessage; assistantMessage: ChatMessage }>(
    `/api/chat-sessions/${sessionId}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ content })
    }
  );
}
