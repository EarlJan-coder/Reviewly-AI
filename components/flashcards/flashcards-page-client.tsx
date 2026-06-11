"use client";

import { useEffect, useState } from "react";
import { Layers3, Search } from "lucide-react";
import { motion } from "framer-motion";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SkeletonGrid } from "@/components/shared/loading-state";
import { useToast } from "@/components/shared/toast-provider";
import { FlashcardDeckCard } from "@/components/flashcards/flashcard-deck-card";
import { getErrorMessage } from "@/lib/api/client";
import {
  deleteFlashcardDeck,
  getFlashcardDeckById,
  getFlashcardDecks
} from "@/lib/api/flashcards";
import type { FlashcardDeck } from "@/lib/api/types";
import { pageTransition, staggerContainer } from "@/lib/animations";

export function FlashcardsPageClient() {
  const { toast } = useToast();
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<FlashcardDeck | null>(null);

  async function loadDecks() {
    setLoading(true);
    setError(null);

    try {
      const deckRows = await getFlashcardDecks({ search });
      const detailedDecks = await Promise.all(deckRows.map((deck) => getFlashcardDeckById(deck.id)));
      setDecks(detailedDecks);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadDecks();
    }, 200);

    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function handleDelete() {
    if (!pendingDelete) {
      return;
    }

    try {
      await deleteFlashcardDeck(pendingDelete.id);
      toast({ title: "Flashcard deck deleted", type: "success" });
      setPendingDelete(null);
      await loadDecks();
    } catch (caughtError) {
      toast({ title: "Delete failed", description: getErrorMessage(caughtError), type: "error" });
    }
  }

  return (
    <motion.div {...pageTransition} className="space-y-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold text-zinc-950">Flashcards</h1>
        <p className="mt-1 text-sm text-zinc-600">Study generated flashcard decks with a focused card player.</p>
      </section>

      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search decks"
          className="h-11 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
        />
      </label>

      {error ? <ErrorState description={error} onRetry={loadDecks} /> : null}

      {loading ? (
        <SkeletonGrid />
      ) : decks.length === 0 ? (
        <EmptyState
          icon={Layers3}
          title="No flashcards yet"
          description="Generate flashcards from a processed document or reviewer."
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
          {decks.map((deck) => (
            <FlashcardDeckCard key={deck.id} deck={deck} onDelete={setPendingDelete} />
          ))}
        </motion.section>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete flashcard deck?"
        description="This removes all cards in this deck."
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleDelete}
      />
    </motion.div>
  );
}
