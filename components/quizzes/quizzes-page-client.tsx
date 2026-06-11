"use client";

import { useEffect, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SkeletonGrid } from "@/components/shared/loading-state";
import { useToast } from "@/components/shared/toast-provider";
import { QuizCard } from "@/components/quizzes/quiz-card";
import { getErrorMessage } from "@/lib/api/client";
import { deleteQuiz, getQuizById, getQuizzes } from "@/lib/api/quizzes";
import type { Quiz } from "@/lib/api/types";
import { pageTransition, staggerContainer } from "@/lib/animations";

export function QuizzesPageClient() {
  const { toast } = useToast();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Quiz | null>(null);

  async function loadQuizzes() {
    setLoading(true);
    setError(null);

    try {
      const quizRows = await getQuizzes({ search, type });
      const detailedQuizzes = await Promise.all(quizRows.map((quiz) => getQuizById(quiz.id)));
      setQuizzes(detailedQuizzes);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadQuizzes();
    }, 200);

    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, type]);

  async function handleDelete() {
    if (!pendingDelete) {
      return;
    }

    try {
      await deleteQuiz(pendingDelete.id);
      toast({ title: "Quiz deleted", type: "success" });
      setPendingDelete(null);
      await loadQuizzes();
    } catch (caughtError) {
      toast({ title: "Delete failed", description: getErrorMessage(caughtError), type: "error" });
    }
  }

  return (
    <motion.div {...pageTransition} className="space-y-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold text-zinc-950">Quizzes</h1>
        <p className="mt-1 text-sm text-zinc-600">Practice generated questions and review explanations.</p>
      </section>

      <section className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_220px]">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search quizzes"
            className="h-11 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
          />
        </label>
        <select
          value={type}
          onChange={(event) => setType(event.target.value)}
          className="h-11 rounded-lg border border-zinc-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
        >
          <option value="">All types</option>
          <option value="MULTIPLE_CHOICE">Multiple choice</option>
          <option value="TRUE_FALSE">True or false</option>
          <option value="IDENTIFICATION">Identification</option>
          <option value="MIXED">Mixed</option>
        </select>
      </section>

      {error ? <ErrorState description={error} onRetry={loadQuizzes} /> : null}

      {loading ? (
        <SkeletonGrid />
      ) : quizzes.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No quizzes yet"
          description="Generate a quiz from a processed document or reviewer."
          actionLabel="Choose document"
          actionHref="/dashboard/documents"
        />
      ) : (
        <motion.section
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} onDelete={setPendingDelete} />
          ))}
        </motion.section>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete quiz?"
        description="This removes all questions connected to this quiz."
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleDelete}
      />
    </motion.div>
  );
}
