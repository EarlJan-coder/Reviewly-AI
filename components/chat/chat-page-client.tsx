"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Bot, FileText, Loader2, MessageSquarePlus, Send } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { useToast } from "@/components/shared/toast-provider";
import {
  createChatSession,
  getChatMessages,
  getChatSessions,
  sendChatMessage
} from "@/lib/api/chat";
import { getErrorMessage } from "@/lib/api/client";
import { getDocuments } from "@/lib/api/documents";
import type { ChatMessage, ChatSession, DocumentRecord } from "@/lib/api/types";
import { pageTransition } from "@/lib/animations";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const prompts = [
  "Summarize this document",
  "Create possible exam questions",
  "Explain this in simple terms",
  "List key terms",
  "Give me a reviewer",
  "Make a quiz"
];

export function ChatPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedSessionId = searchParams.get("sessionId");
  const { toast } = useToast();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [documentId, setDocumentId] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadWorkspace() {
    setLoading(true);
    setError(null);

    try {
      const [documentData, sessionData] = await Promise.all([getDocuments(), getChatSessions()]);
      setDocuments(documentData);
      setSessions(sessionData);
      const selectedSession = sessionData.find((session) => session.id === selectedSessionId);
      setDocumentId(selectedSession?.documentId ?? documentData.find((document) => document.status === "READY")?.id ?? "");

      if (selectedSessionId) {
        setMessages(await getChatMessages(selectedSessionId));
      } else {
        setMessages([]);
      }
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadWorkspace();
    }, 0);

    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSessionId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const selectedSession = useMemo(
    () => sessions.find((session) => session.id === selectedSessionId),
    [sessions, selectedSessionId]
  );

  async function handleNewChat() {
    if (!documentId) {
      toast({ title: "Choose a document first", type: "warning" });
      return;
    }

    try {
      const document = documents.find((item) => item.id === documentId);
      const session = await createChatSession({
        documentId,
        title: document ? `Chat - ${document.originalFileName}` : "New chat"
      });
      toast({ title: "Chat created", type: "success" });
      router.push(`/dashboard/chat?sessionId=${session.id}`);
    } catch (caughtError) {
      toast({ title: "Could not create chat", description: getErrorMessage(caughtError), type: "error" });
    }
  }

  async function handleSend(content = input) {
    if (!selectedSessionId) {
      await handleNewChat();
      return;
    }

    if (!content.trim()) {
      return;
    }

    try {
      setSending(true);
      setInput("");
      const result = await sendChatMessage(selectedSessionId, content.trim());
      setMessages((current) => [...current, result.userMessage, result.assistantMessage]);
    } catch (caughtError) {
      toast({ title: "Chat message failed", description: getErrorMessage(caughtError), type: "error" });
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return <LoadingState label="Loading chat workspace..." />;
  }

  if (error) {
    return <ErrorState description={error} onRetry={loadWorkspace} />;
  }

  return (
    <motion.div {...pageTransition} className="grid min-h-[calc(100vh-8rem)] gap-6 lg:grid-cols-[320px_1fr]">
      <aside className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
        <label className="block">
          <span className="text-sm font-bold text-zinc-800">Document</span>
          <select
            value={documentId}
            onChange={(event) => setDocumentId(event.target.value)}
            className="mt-2 h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
          >
            <option value="">Select document</option>
            {documents.map((document) => (
              <option key={document.id} value={document.id}>
                {document.originalFileName}
              </option>
            ))}
          </select>
        </label>
        <Button className="mt-4 w-full" onClick={handleNewChat}>
          <MessageSquarePlus aria-hidden="true" />
          New chat
        </Button>

        <div className="mt-6">
          <h2 className="text-sm font-bold text-zinc-950">Sessions</h2>
          <div className="mt-3 space-y-2">
            {sessions.length ? (
              sessions.map((session) => (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => router.push(`/dashboard/chat?sessionId=${session.id}`)}
                  className={cn(
                    "block w-full rounded-lg border p-3 text-left transition",
                    selectedSessionId === session.id
                      ? "border-zinc-950 bg-zinc-950 text-white"
                      : "border-zinc-200 hover:bg-zinc-50"
                  )}
                >
                  <p className="truncate text-sm font-bold">{session.title}</p>
                  <p className="mt-1 text-xs opacity-70">{formatDateTime(session.updatedAt)}</p>
                </button>
              ))
            ) : (
              <p className="rounded-lg bg-zinc-50 p-3 text-sm text-zinc-500">No chats yet.</p>
            )}
          </div>
        </div>
      </aside>

      <section className="flex min-h-[640px] flex-col rounded-lg border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-200 p-4">
          <h1 className="text-lg font-bold text-zinc-950">{selectedSession?.title ?? "AI Chat"}</h1>
          <p className="text-sm text-zinc-500">Ask grounded questions about your selected document.</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-zinc-950 text-white">
                <Bot className="size-7" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-zinc-950">Start a study conversation</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-zinc-600">
                Create a chat session, then ask ReviewlyAI to summarize, explain, or quiz you.
              </p>
              <div className="mt-5 flex max-w-xl flex-wrap justify-center gap-2">
                {prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      setInput(prompt);
                      void handleSend(prompt);
                    }}
                    className="rounded-full border border-zinc-200 px-3 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("flex", message.role === "USER" ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6",
                      message.role === "USER"
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-200 bg-zinc-50 text-zinc-800"
                    )}
                  >
                    {message.role !== "USER" ? (
                      <div className="mb-2 flex items-center gap-2 text-xs font-bold text-zinc-500">
                        <Bot className="size-3.5" aria-hidden="true" />
                        ReviewlyAI
                      </div>
                    ) : null}
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </motion.div>
              ))}
              {sending ? (
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-500">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ReviewlyAI is thinking...
                </div>
              ) : null}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <form
          className="border-t border-zinc-200 p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSend();
          }}
        >
          <div className="flex gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4">
              <FileText className="size-4 text-zinc-400" aria-hidden="true" />
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about this document..."
                className="h-12 min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
              />
            </div>
            <Button type="submit" size="icon" disabled={sending || !input.trim()}>
              {sending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
            </Button>
          </div>
        </form>
      </section>
    </motion.div>
  );
}
