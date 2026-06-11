import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { chatMessages, chatSessions } from "@/db/schema";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import type { SessionUser } from "@/lib/permissions";
import type { createChatMessageSchema, createChatSessionSchema } from "@/lib/validators";
import { generateChatResponse, type ChatMessageForAi } from "@/services/ai.service";
import { getDocumentById } from "@/services/document.service";
import { canAccessUserOwnedResource } from "@/services/service-utils";
import { checkUsageLimit, incrementUsage } from "@/services/usage.service";
import type { z } from "zod";

const PLACEHOLDER_ASSISTANT_RESPONSE =
  "AI chat is not integrated yet. This message was saved successfully and will be processed by the LLM service in a future update.";

export async function getUserChatSessions(actor: SessionUser) {
  return db
    .select()
    .from(chatSessions)
    .where(actor.role === "ADMIN" ? undefined : eq(chatSessions.userId, actor.id))
    .orderBy(desc(chatSessions.updatedAt));
}

export async function createChatSession(actor: SessionUser, input: z.infer<typeof createChatSessionSchema>) {
  const document = await getDocumentById(actor, input.documentId);

  const [session] = await db
    .insert(chatSessions)
    .values({
      userId: actor.id,
      documentId: document.id,
      title: input.title ?? `Chat - ${document.originalFileName}`
    })
    .returning();

  return session;
}

export async function getChatSessionById(actor: SessionUser, sessionId: string) {
  const [session] = await db.select().from(chatSessions).where(eq(chatSessions.id, sessionId)).limit(1);

  if (!session) {
    throw new NotFoundError("Chat session not found");
  }

  if (!canAccessUserOwnedResource(actor, session.userId)) {
    throw new ForbiddenError();
  }

  return session;
}

export async function deleteChatSession(actor: SessionUser, sessionId: string) {
  await getChatSessionById(actor, sessionId);
  const [session] = await db.delete(chatSessions).where(eq(chatSessions.id, sessionId)).returning();
  return session;
}

export async function getChatMessages(actor: SessionUser, sessionId: string) {
  await getChatSessionById(actor, sessionId);

  return db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.chatSessionId, sessionId))
    .orderBy(asc(chatMessages.createdAt));
}

export async function addChatMessage(
  actor: SessionUser,
  sessionId: string,
  input: z.infer<typeof createChatMessageSchema>
) {
  const session = await getChatSessionById(actor, sessionId);
  await checkUsageLimit(actor.id, "CHAT_MESSAGE");
  const document = await getDocumentById(actor, session.documentId);
  const previousMessages = await getChatMessages(actor, sessionId);
  const assistantContent = await generateChatResponse({
    documentTitle: document.originalFileName,
    documentText: document.extractedText ?? "No extracted document text is available yet.",
    messages: [
      ...previousMessages.map(
        (message): ChatMessageForAi => ({
          role: message.role,
          content: message.content
        })
      ),
      {
        role: "USER",
        content: input.content
      }
    ]
  });

  const [userMessage] = await db
    .insert(chatMessages)
    .values({
      chatSessionId: session.id,
      userId: actor.id,
      role: "USER",
      content: input.content
    })
    .returning();

  const assistantMessage = await createPlaceholderAssistantMessage(actor.id, session.id, assistantContent);

  await db.update(chatSessions).set({ updatedAt: new Date() }).where(eq(chatSessions.id, session.id));

  await incrementUsage({
    userId: actor.id,
    action: "CHAT_MESSAGE",
    resourceId: userMessage.id,
    resourceType: "CHAT_MESSAGE"
  });

  return {
    userMessage,
    assistantMessage
  };
}

export async function createPlaceholderAssistantMessage(
  userId: string,
  sessionId: string,
  content = PLACEHOLDER_ASSISTANT_RESPONSE
) {
  const [message] = await db
    .insert(chatMessages)
    .values({
      chatSessionId: sessionId,
      userId,
      role: "ASSISTANT",
      content
    })
    .returning();

  return message;
}
