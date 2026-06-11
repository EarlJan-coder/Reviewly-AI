"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Download, Layers3, Loader2, RefreshCw, Save, Sparkles, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useToast } from "@/components/shared/toast-provider";
import { getErrorMessage } from "@/lib/api/client";
import { generateFlashcards } from "@/lib/api/flashcards";
import { generateQuiz } from "@/lib/api/quizzes";
import {
  deleteReviewer,
  getReviewerById,
  regenerateReviewer,
  updateReviewer
} from "@/lib/api/reviewers";
import type { Reviewer } from "@/lib/api/types";
import { pageTransition } from "@/lib/animations";
import { formatDateTime } from "@/lib/format";

export function ReviewerDetailClient({ reviewerId }: { reviewerId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [reviewer, setReviewer] = useState<Reviewer | null>(null);
  const [draft, setDraft] = useState<Reviewer | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [action, setAction] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  async function loadReviewer() {
    setLoading(true);
    setError(null);

    try {
      const reviewerData = await getReviewerById(reviewerId);
      setReviewer(reviewerData);
      setDraft(reviewerData);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadReviewer();
    }, 0);

    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewerId]);

  const fullText = useMemo(() => {
    if (!reviewer) {
      return "";
    }

    return [
      reviewer.title,
      reviewer.overview,
      reviewer.content,
      `Key concepts: ${reviewer.keyConcepts.join(", ")}`,
      `Important terms: ${reviewer.importantTerms.join(", ")}`,
      `Possible questions: ${reviewer.possibleQuestions.join("\n")}`
    ]
      .filter(Boolean)
      .join("\n\n");
  }, [reviewer]);

  async function handleSave() {
    if (!draft) {
      return;
    }

    try {
      setSaving(true);
      const saved = await updateReviewer(reviewerId, {
        title: draft.title,
        overview: draft.overview,
        content: draft.content,
        keyConcepts: draft.keyConcepts,
        importantTerms: draft.importantTerms,
        possibleQuestions: draft.possibleQuestions
      });
      setReviewer(saved);
      setDraft(saved);
      setEditing(false);
      toast({ title: "Reviewer saved", type: "success" });
    } catch (caughtError) {
      toast({ title: "Save failed", description: getErrorMessage(caughtError), type: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function runAction(label: string, callback: () => Promise<void>) {
    try {
      setAction(label);
      await callback();
    } catch (caughtError) {
      toast({ title: `${label} failed`, description: getErrorMessage(caughtError), type: "error" });
    } finally {
      setAction(null);
    }
  }

  if (loading) {
    return <LoadingState label="Loading reviewer..." />;
  }

  if (error || !reviewer || !draft) {
    return <ErrorState description={error ?? "Reviewer not found"} onRetry={loadReviewer} />;
  }

  return (
    <motion.div {...pageTransition} className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <article className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <StatusBadge status={reviewer.status} />
            {editing ? (
              <input
                value={draft.title}
                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                className="mt-4 w-full rounded-lg border border-zinc-200 px-3 py-2 text-3xl font-bold text-zinc-950 focus:outline-none focus:ring-2 focus:ring-ring/25"
              />
            ) : (
              <h1 className="mt-4 text-3xl font-bold text-zinc-950">{reviewer.title}</h1>
            )}
            <p className="mt-2 text-sm text-zinc-500">Created {formatDateTime(reviewer.createdAt)}</p>
          </div>
        </div>

        <ReviewerSection title="Overview">
          {editing ? (
            <Textarea value={draft.overview ?? ""} onChange={(value) => setDraft({ ...draft, overview: value })} />
          ) : (
            <p>{reviewer.overview}</p>
          )}
        </ReviewerSection>

        <ReviewerSection title="Detailed Reviewer">
          {editing ? (
            <Textarea
              value={draft.content ?? ""}
              rows={14}
              onChange={(value) => setDraft({ ...draft, content: value })}
            />
          ) : (
            <div className="whitespace-pre-wrap">{reviewer.content}</div>
          )}
        </ReviewerSection>

        <ReviewerSection title="Key Concepts">
          <EditableList
            editing={editing}
            values={draft.keyConcepts}
            onChange={(values) => setDraft({ ...draft, keyConcepts: values })}
          />
        </ReviewerSection>

        <ReviewerSection title="Important Terms">
          <EditableList
            editing={editing}
            values={draft.importantTerms}
            onChange={(values) => setDraft({ ...draft, importantTerms: values })}
          />
        </ReviewerSection>

        <ReviewerSection title="Possible Exam Questions">
          <EditableList
            editing={editing}
            values={draft.possibleQuestions}
            onChange={(values) => setDraft({ ...draft, possibleQuestions: values })}
          />
        </ReviewerSection>
      </article>

      <aside className="space-y-4">
        <section className="sticky top-24 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-zinc-950">Reviewer actions</h2>
          <div className="mt-4 grid gap-2">
            {editing ? (
              <Button onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
                Save changes
              </Button>
            ) : (
              <Button onClick={() => setEditing(true)}>
                <Save aria-hidden="true" />
                Edit reviewer
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() =>
                runAction("Regeneration", async () => {
                  const regenerated = await regenerateReviewer(reviewer.id);
                  setReviewer(regenerated);
                  setDraft(regenerated);
                  toast({ title: "Reviewer regenerated", type: "success" });
                })
              }
            >
              <RefreshCw aria-hidden="true" />
              Regenerate
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                void navigator.clipboard.writeText(fullText);
                toast({ title: "Reviewer copied", type: "success" });
              }}
            >
              <Copy aria-hidden="true" />
              Copy content
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast({ title: "PDF export will be added soon.", type: "info" })}
            >
              <Download aria-hidden="true" />
              Export PDF
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                runAction("Quiz generation", async () => {
                  const quiz = await generateQuiz({
                    reviewerId: reviewer.id,
                    title: `${reviewer.title} Quiz`,
                    type: "MIXED"
                  });
                  router.push(`/dashboard/quizzes/${quiz.id}`);
                })
              }
            >
              <Sparkles aria-hidden="true" />
              Generate quiz
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                runAction("Flashcard generation", async () => {
                  const deck = await generateFlashcards({
                    reviewerId: reviewer.id,
                    title: `${reviewer.title} Flashcards`
                  });
                  router.push(`/dashboard/flashcards/${deck.id}`);
                })
              }
            >
              <Layers3 aria-hidden="true" />
              Generate flashcards
            </Button>
            <Button
              variant="ghost"
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 aria-hidden="true" />
              Delete reviewer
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

      <ConfirmDialog
        open={deleteOpen}
        title="Delete reviewer?"
        description="This action cannot be undone."
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() =>
          runAction("Delete", async () => {
            await deleteReviewer(reviewer.id);
            toast({ title: "Reviewer deleted", type: "success" });
            router.push("/dashboard/reviewers");
          })
        }
      />
    </motion.div>
  );
}

function ReviewerSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 border-t border-zinc-200 pt-6">
      <h2 className="text-xl font-bold text-zinc-950">{title}</h2>
      <div className="mt-3 text-sm leading-7 text-zinc-700">{children}</div>
    </section>
  );
}

function Textarea({
  value,
  rows = 5,
  onChange
}: {
  value: string;
  rows?: number;
  onChange: (value: string) => void;
}) {
  return (
    <textarea
      value={value}
      rows={rows}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-zinc-200 p-3 text-sm leading-6 focus:outline-none focus:ring-2 focus:ring-ring/25"
    />
  );
}

function EditableList({
  editing,
  values,
  onChange
}: {
  editing: boolean;
  values: string[];
  onChange: (values: string[]) => void;
}) {
  if (editing) {
    return (
      <Textarea
        value={values.join("\n")}
        onChange={(value) => onChange(value.split("\n").map((item) => item.trim()).filter(Boolean))}
      />
    );
  }

  return values.length ? (
    <ul className="grid gap-2">
      {values.map((value) => (
        <li key={value} className="rounded-lg bg-zinc-50 px-3 py-2">
          {value}
        </li>
      ))}
    </ul>
  ) : (
    <p>No items yet.</p>
  );
}
