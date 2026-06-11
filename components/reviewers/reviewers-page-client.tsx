"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpenCheck, Search } from "lucide-react";
import { motion } from "framer-motion";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SkeletonGrid } from "@/components/shared/loading-state";
import { useToast } from "@/components/shared/toast-provider";
import { ReviewerCard } from "@/components/reviewers/reviewer-card";
import { getErrorMessage } from "@/lib/api/client";
import { getDocuments } from "@/lib/api/documents";
import { deleteReviewer, getReviewers } from "@/lib/api/reviewers";
import type { DocumentRecord, Reviewer } from "@/lib/api/types";
import { pageTransition, staggerContainer } from "@/lib/animations";

export function ReviewersPageClient() {
  const { toast } = useToast();
  const [reviewers, setReviewers] = useState<Reviewer[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Reviewer | null>(null);

  async function loadReviewers() {
    setLoading(true);
    setError(null);

    try {
      const [reviewerData, documentData] = await Promise.all([getReviewers({ search }), getDocuments()]);
      setReviewers(reviewerData);
      setDocuments(documentData);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadReviewers();
    }, 200);

    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const documentById = useMemo(
    () => new Map(documents.map((document) => [document.id, document])),
    [documents]
  );

  async function handleDelete() {
    if (!pendingDelete) {
      return;
    }

    try {
      await deleteReviewer(pendingDelete.id);
      toast({ title: "Reviewer deleted", type: "success" });
      setPendingDelete(null);
      await loadReviewers();
    } catch (caughtError) {
      toast({ title: "Delete failed", description: getErrorMessage(caughtError), type: "error" });
    }
  }

  return (
    <motion.div {...pageTransition} className="space-y-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold text-zinc-950">Reviewers</h1>
        <p className="mt-1 text-sm text-zinc-600">Read, edit, export, and regenerate AI-generated reviewers.</p>
      </section>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search reviewers"
          className="h-11 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
        />
      </div>

      {error ? <ErrorState description={error} onRetry={loadReviewers} /> : null}

      {loading ? (
        <SkeletonGrid />
      ) : reviewers.length === 0 ? (
        <EmptyState
          icon={BookOpenCheck}
          title="No reviewers yet"
          description="Open a ready document and generate your first AI reviewer."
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
          {reviewers.map((reviewer) => (
            <ReviewerCard
              key={reviewer.id}
              reviewer={reviewer}
              document={reviewer.documentId ? documentById.get(reviewer.documentId) : undefined}
              onDelete={setPendingDelete}
              onExport={() => toast({ title: "PDF export will be added soon.", type: "info" })}
            />
          ))}
        </motion.section>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete reviewer?"
        description="This removes the reviewer but leaves your original document intact."
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleDelete}
      />
    </motion.div>
  );
}
