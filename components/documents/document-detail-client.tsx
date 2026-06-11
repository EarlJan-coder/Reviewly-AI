"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpenCheck,
  FileText,
  Layers3,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Sparkles,
  TableProperties
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useToast } from "@/components/shared/toast-provider";
import { createChatSession, getChatSessions } from "@/lib/api/chat";
import { getErrorMessage } from "@/lib/api/client";
import {
  generateDocumentKeyTerms,
  getDocumentById,
  getDocumentKeyTerms,
  processDocument
} from "@/lib/api/documents";
import { generateFlashcards, getFlashcardDecks } from "@/lib/api/flashcards";
import { generateQuiz, getQuizzes } from "@/lib/api/quizzes";
import { generateReviewer, getReviewers } from "@/lib/api/reviewers";
import { getSubjects } from "@/lib/api/subjects";
import type {
  ChatSession,
  DocumentRecord,
  FlashcardDeck,
  KeyTerm,
  Quiz,
  Reviewer,
  Subject
} from "@/lib/api/types";
import { pageTransition } from "@/lib/animations";
import { formatBytes, formatDateTime, truncateText } from "@/lib/format";
import { cn } from "@/lib/utils";

const tabs = ["Extracted Text", "Reviewers", "Quizzes", "Flashcards", "Key Terms", "Chat"] as const;

export function DocumentDetailClient({ documentId }: { documentId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [document, setDocument] = useState<DocumentRecord | null>(null);
  const [subject, setSubject] = useState<Subject | undefined>();
  const [reviewers, setReviewers] = useState<Reviewer[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [terms, setTerms] = useState<KeyTerm[]>([]);
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Extracted Text");
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadDetail() {
    setLoading(true);
    setError(null);

    try {
      const [documentData, subjectData, reviewerData, quizData, deckData, sessionData, termData] =
        await Promise.all([
          getDocumentById(documentId),
          getSubjects(),
          getReviewers(),
          getQuizzes(),
          getFlashcardDecks(),
          getChatSessions(),
          getDocumentKeyTerms(documentId)
        ]);
      setDocument(documentData);
      setSubject(documentData.subjectId ? subjectData.find((item) => item.id === documentData.subjectId) : undefined);
      setReviewers(reviewerData.filter((reviewer) => reviewer.documentId === documentId));
      setQuizzes(quizData.filter((quiz) => quiz.documentId === documentId));
      setDecks(deckData.filter((deck) => deck.documentId === documentId));
      setSessions(sessionData.filter((session) => session.documentId === documentId));
      setTerms(termData);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadDetail();
    }, 0);

    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documentId]);

  const canGenerate = document?.status === "READY";
  const meta = useMemo(
    () =>
      document
        ? [
            ["File type", document.fileType],
            ["File size", formatBytes(document.fileSize)],
            ["Uploaded", formatDateTime(document.createdAt)],
            ["Subject", subject?.name ?? "No subject"],
            ["Pages", document.pageCount ?? "Unknown"]
          ]
        : [],
    [document, subject]
  );

  async function runAction(label: string, callback: () => Promise<void>) {
    try {
      setAction(label);
      await callback();
      await loadDetail();
    } catch (caughtError) {
      const message = getErrorMessage(caughtError);
      toast({ title: `${label} failed`, description: message, type: "error" });
    } finally {
      setAction(null);
    }
  }

  if (loading) {
    return <LoadingState label="Opening document workspace..." />;
  }

  if (error || !document) {
    return <ErrorState description={error ?? "Document not found"} onRetry={loadDetail} />;
  }

  return (
    <motion.div {...pageTransition} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <StatusBadge status={document.status} />
                {document.errorMessage ? <span className="text-sm text-red-600">{document.errorMessage}</span> : null}
              </div>
              <h1 className="mt-4 truncate text-3xl font-bold text-zinc-950">{document.originalFileName}</h1>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Source material ready for reviewers, quizzes, flashcards, key terms, and chat.
              </p>
            </div>
            <div className="flex size-14 items-center justify-center rounded-2xl bg-zinc-950 text-white">
              <FileText className="size-7" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {meta.map(([label, value]) => (
              <div key={label} className="rounded-lg bg-zinc-50 p-3">
                <p className="text-xs font-semibold text-zinc-500">{label}</p>
                <p className="mt-1 truncate text-sm font-bold text-zinc-950">{value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white shadow-sm">
          <div className="flex gap-2 overflow-x-auto border-b border-zinc-200 p-3">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition",
                  activeTab === tab ? "bg-zinc-950 text-white" : "text-zinc-600 hover:bg-zinc-100"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="p-5">
            {activeTab === "Extracted Text" ? (
              <pre className="max-h-[560px] whitespace-pre-wrap rounded-lg bg-zinc-50 p-5 text-sm leading-7 text-zinc-700">
                {document.extractedText || "No extracted text yet. Reprocess the document to generate a preview."}
              </pre>
            ) : null}
            {activeTab === "Reviewers" ? (
              <LinkedList
                items={reviewers}
                empty="No reviewers generated from this document yet."
                href={(item) => `/dashboard/reviewers/${item.id}`}
                title={(item) => item.title}
                description={(item) => truncateText(item.overview ?? item.content)}
              />
            ) : null}
            {activeTab === "Quizzes" ? (
              <LinkedList
                items={quizzes}
                empty="No quizzes generated from this document yet."
                href={(item) => `/dashboard/quizzes/${item.id}`}
                title={(item) => item.title}
                description={(item) => item.description ?? item.type}
              />
            ) : null}
            {activeTab === "Flashcards" ? (
              <LinkedList
                items={decks}
                empty="No flashcard decks generated from this document yet."
                href={(item) => `/dashboard/flashcards/${item.id}`}
                title={(item) => item.title}
                description={(item) => item.description ?? "Study deck"}
              />
            ) : null}
            {activeTab === "Key Terms" ? (
              terms.length ? (
                <div className="grid gap-3">
                  {terms.map((term) => (
                    <div key={term.id} className="rounded-lg border border-zinc-200 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-bold text-zinc-950">{term.term}</h3>
                        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                          {term.importance}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-zinc-600">{term.definition}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-zinc-500">No key terms extracted yet.</p>
              )
            ) : null}
            {activeTab === "Chat" ? (
              <LinkedList
                items={sessions}
                empty="No chat sessions for this document yet."
                href={(item) => `/dashboard/chat?sessionId=${item.id}`}
                title={(item) => item.title}
                description={(item) => formatDateTime(item.updatedAt)}
              />
            ) : null}
          </div>
        </section>
      </div>

      <aside className="space-y-4">
        <section className="sticky top-24 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-zinc-950">Actions</h2>
          <div className="mt-4 grid gap-2">
            <Button
              disabled={!canGenerate || Boolean(action)}
              onClick={() =>
                runAction("Reviewer generation", async () => {
                  const reviewer = await generateReviewer({ documentId });
                  toast({ title: "Reviewer generated", type: "success" });
                  router.push(`/dashboard/reviewers/${reviewer.id}`);
                })
              }
            >
              <BookOpenCheck aria-hidden="true" />
              Generate Reviewer
            </Button>
            <Button
              variant="secondary"
              disabled={!canGenerate || Boolean(action)}
              onClick={() =>
                runAction("Quiz generation", async () => {
                  const quiz = await generateQuiz({
                    documentId,
                    title: `${document.originalFileName} Quiz`,
                    type: "MIXED"
                  });
                  toast({ title: "Quiz generated", type: "success" });
                  router.push(`/dashboard/quizzes/${quiz.id}`);
                })
              }
            >
              <Sparkles aria-hidden="true" />
              Generate Quiz
            </Button>
            <Button
              variant="secondary"
              disabled={!canGenerate || Boolean(action)}
              onClick={() =>
                runAction("Flashcard generation", async () => {
                  const deck = await generateFlashcards({
                    documentId,
                    title: `${document.originalFileName} Flashcards`
                  });
                  toast({ title: "Flashcards generated", type: "success" });
                  router.push(`/dashboard/flashcards/${deck.id}`);
                })
              }
            >
              <Layers3 aria-hidden="true" />
              Generate Flashcards
            </Button>
            <Button
              variant="secondary"
              disabled={!canGenerate || Boolean(action)}
              onClick={() =>
                runAction("Key term extraction", async () => {
                  const nextTerms = await generateDocumentKeyTerms(documentId);
                  setTerms(nextTerms);
                  setActiveTab("Key Terms");
                  toast({ title: "Key terms extracted", type: "success" });
                })
              }
            >
              <TableProperties aria-hidden="true" />
              Extract Key Terms
            </Button>
            <Button
              variant="secondary"
              disabled={Boolean(action)}
              onClick={() =>
                runAction("Chat creation", async () => {
                  const session = await createChatSession({
                    documentId,
                    title: `Chat - ${document.originalFileName}`
                  });
                  router.push(`/dashboard/chat?sessionId=${session.id}`);
                })
              }
            >
              <MessageSquareText aria-hidden="true" />
              Chat with Document
            </Button>
            <Button
              variant="ghost"
              disabled={Boolean(action)}
              onClick={() =>
                runAction("Document processing", async () => {
                  await processDocument(documentId);
                  toast({ title: "Document reprocessed", type: "success" });
                })
              }
            >
              <RefreshCw aria-hidden="true" />
              Reprocess Document
            </Button>
          </div>
          {action ? (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-zinc-50 p-3 text-sm font-semibold text-zinc-600">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              {action} running...
            </div>
          ) : null}
        </section>
      </aside>
    </motion.div>
  );
}

function LinkedList<TItem extends { id: string }>({
  items,
  empty,
  href,
  title,
  description
}: {
  items: TItem[];
  empty: string;
  href: (item: TItem) => string;
  title: (item: TItem) => string;
  description: (item: TItem) => string;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-zinc-500">{empty}</p>;
  }

  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <Link
          key={item.id}
          href={href(item)}
          className="rounded-lg border border-zinc-200 p-4 transition hover:border-zinc-300 hover:bg-zinc-50"
        >
          <p className="font-bold text-zinc-950">{title(item)}</p>
          <p className="mt-1 text-sm leading-6 text-zinc-600">{description(item)}</p>
        </Link>
      ))}
    </div>
  );
}
