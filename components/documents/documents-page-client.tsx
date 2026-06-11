"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SkeletonGrid } from "@/components/shared/loading-state";
import { useToast } from "@/components/shared/toast-provider";
import { DocumentCard } from "@/components/documents/document-card";
import { createChatSession } from "@/lib/api/chat";
import { getErrorMessage } from "@/lib/api/client";
import { deleteDocument, getDocuments } from "@/lib/api/documents";
import { generateFlashcards } from "@/lib/api/flashcards";
import { generateQuiz } from "@/lib/api/quizzes";
import { generateReviewer } from "@/lib/api/reviewers";
import { getSubjects } from "@/lib/api/subjects";
import type { DocumentRecord, Subject } from "@/lib/api/types";
import { pageTransition, staggerContainer } from "@/lib/animations";

export function DocumentsPageClient() {
  const router = useRouter();
  const { toast } = useToast();
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [fileType, setFileType] = useState("");
  const [status, setStatus] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [pendingDelete, setPendingDelete] = useState<DocumentRecord | null>(null);

  async function loadDocuments() {
    setLoading(true);
    setError(null);

    try {
      const [documentData, subjectData] = await Promise.all([
        getDocuments({ search, fileType, status, subjectId }),
        getSubjects()
      ]);
      setDocuments(documentData);
      setSubjects(subjectData);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadDocuments();
    }, 200);

    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, fileType, status, subjectId]);

  const subjectById = useMemo(
    () => new Map(subjects.map((subject) => [subject.id, subject])),
    [subjects]
  );

  async function withAction(document: DocumentRecord, action: () => Promise<void>) {
    try {
      setActionId(document.id);
      await action();
    } catch (caughtError) {
      const message = getErrorMessage(caughtError);
      toast({ title: "Action failed", description: message, type: "error" });
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete() {
    if (!pendingDelete) {
      return;
    }

    try {
      await deleteDocument(pendingDelete.id);
      toast({ title: "Document deleted", type: "success" });
      setPendingDelete(null);
      await loadDocuments();
    } catch (caughtError) {
      toast({ title: "Delete failed", description: getErrorMessage(caughtError), type: "error" });
    }
  }

  return (
    <motion.div {...pageTransition} className="space-y-6">
      <section className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-950">Documents</h1>
          <p className="mt-1 text-sm text-zinc-600">Manage uploaded materials and launch AI study workflows.</p>
        </div>
        <Button asChild>
          <a href="/dashboard/upload">
            <Upload aria-hidden="true" />
            Upload Material
          </a>
        </Button>
      </section>

      <section className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_160px_180px_180px]">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search file name"
            className="h-11 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
          />
        </label>
        <select
          value={fileType}
          onChange={(event) => setFileType(event.target.value)}
          className="h-11 rounded-lg border border-zinc-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
        >
          <option value="">All types</option>
          <option value="PDF">PDF</option>
          <option value="PPTX">PPTX</option>
          <option value="DOCX">DOCX</option>
          <option value="TXT">TXT</option>
        </select>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-11 rounded-lg border border-zinc-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
        >
          <option value="">All statuses</option>
          <option value="UPLOADED">Uploaded</option>
          <option value="PROCESSING">Processing</option>
          <option value="READY">Ready</option>
          <option value="FAILED">Failed</option>
        </select>
        <select
          value={subjectId}
          onChange={(event) => setSubjectId(event.target.value)}
          className="h-11 rounded-lg border border-zinc-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
        >
          <option value="">All subjects</option>
          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.name}
            </option>
          ))}
        </select>
      </section>

      {error ? <ErrorState description={error} onRetry={loadDocuments} /> : null}

      {loading ? (
        <SkeletonGrid />
      ) : documents.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No documents match your filters"
          description="Upload or process a study material to begin creating reviewers, quizzes, flashcards, and chats."
          actionLabel="Upload material"
          actionHref="/dashboard/upload"
        />
      ) : (
        <motion.section
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence>
            {documents.map((document) => (
              <DocumentCard
                key={document.id}
                document={document}
                subject={document.subjectId ? subjectById.get(document.subjectId) : undefined}
                onGenerateReviewer={(selected) =>
                  withAction(selected, async () => {
                    const reviewer = await generateReviewer({ documentId: selected.id });
                    toast({ title: "Reviewer generated", type: "success" });
                    router.push(`/dashboard/reviewers/${reviewer.id}`);
                  })
                }
                onGenerateQuiz={(selected) =>
                  withAction(selected, async () => {
                    const quiz = await generateQuiz({
                      documentId: selected.id,
                      title: `${selected.originalFileName} Quiz`,
                      type: "MIXED"
                    });
                    toast({ title: "Quiz generated", type: "success" });
                    router.push(`/dashboard/quizzes/${quiz.id}`);
                  })
                }
                onGenerateFlashcards={(selected) =>
                  withAction(selected, async () => {
                    const deck = await generateFlashcards({
                      documentId: selected.id,
                      title: `${selected.originalFileName} Flashcards`
                    });
                    toast({ title: "Flashcards generated", type: "success" });
                    router.push(`/dashboard/flashcards/${deck.id}`);
                  })
                }
                onChat={(selected) =>
                  withAction(selected, async () => {
                    const session = await createChatSession({
                      documentId: selected.id,
                      title: `Chat - ${selected.originalFileName}`
                    });
                    router.push(`/dashboard/chat?sessionId=${session.id}`);
                  })
                }
                onDelete={(selected) => setPendingDelete(selected)}
              />
            ))}
          </AnimatePresence>
        </motion.section>
      )}

      {actionId ? (
        <div className="fixed bottom-4 right-4 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 shadow-soft">
          Running AI action...
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete document?"
        description="This also removes connected chunks and generated outputs. This action cannot be undone."
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleDelete}
      />
    </motion.div>
  );
}
