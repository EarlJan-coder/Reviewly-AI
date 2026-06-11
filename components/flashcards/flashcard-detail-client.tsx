"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, RotateCcw, Shuffle, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { getErrorMessage } from "@/lib/api/client";
import { getFlashcardDeckById } from "@/lib/api/flashcards";
import type { Flashcard, FlashcardDeck } from "@/lib/api/types";
import { pageTransition } from "@/lib/animations";

export function FlashcardDetailClient({ deckId }: { deckId: string }) {
  const [deck, setDeck] = useState<FlashcardDeck | null>(null);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [reviewAgain, setReviewAgain] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDeck() {
    setLoading(true);
    setError(null);

    try {
      const deckData = await getFlashcardDeckById(deckId);
      setDeck(deckData);
      setCards(deckData.cards ?? []);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadDeck();
    }, 0);

    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckId]);

  const card = cards[index];
  const progress = cards.length ? Math.round(((index + 1) / cards.length) * 100) : 0;
  const status = useMemo(
    () => ({
      known: known.size,
      reviewAgain: reviewAgain.size
    }),
    [known, reviewAgain]
  );

  function nextCard() {
    setFlipped(false);
    setIndex((value) => Math.min(cards.length - 1, value + 1));
  }

  function previousCard() {
    setFlipped(false);
    setIndex((value) => Math.max(0, value - 1));
  }

  function shuffleCards() {
    setCards((current) => [...current].sort(() => Math.random() - 0.5));
    setIndex(0);
    setFlipped(false);
  }

  function restart() {
    setIndex(0);
    setFlipped(false);
    setKnown(new Set());
    setReviewAgain(new Set());
  }

  if (loading) {
    return <LoadingState label="Loading flashcards..." />;
  }

  if (error || !deck) {
    return <ErrorState description={error ?? "Flashcard deck not found"} onRetry={loadDeck} />;
  }

  return (
    <motion.div {...pageTransition} className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold text-zinc-950">{deck.title}</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          {deck.description || "Flip each card, mark what you know, and review again later."}
        </p>
        <div className="mt-5 h-2 rounded-full bg-zinc-100">
          <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-500" style={{ width: `${progress}%` }} />
        </div>
      </section>

      {cards.length === 0 ? (
        <ErrorState description="This deck has no cards yet." />
      ) : (
        <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between text-sm font-semibold text-zinc-500">
            <span>
              Card {index + 1} of {cards.length}
            </span>
            <span>
              Known {status.known} · Review {status.reviewAgain}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((value) => !value)}
            className="group block w-full perspective-1000 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={flipped ? "back" : "front"}
                initial={{ rotateY: -90, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                exit={{ rotateY: 90, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="flex min-h-80 items-center justify-center rounded-2xl border border-zinc-200 bg-gradient-to-br from-white to-zinc-50 p-8 text-center shadow-soft"
              >
                <div>
                  <p className="text-xs font-bold uppercase text-zinc-500">
                    {flipped ? "Answer" : "Prompt"} · {card.difficulty}
                  </p>
                  <p className="mt-4 text-2xl font-bold leading-relaxed text-zinc-950">
                    {flipped ? card.back : card.front}
                  </p>
                  <p className="mt-6 text-sm font-semibold text-zinc-500">Click to flip</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </button>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={previousCard} disabled={index === 0}>
              Previous
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setKnown(new Set([...known, card.id]));
                nextCard();
              }}
            >
              <Check aria-hidden="true" />
              Known
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setReviewAgain(new Set([...reviewAgain, card.id]));
                nextCard();
              }}
            >
              <ThumbsDown aria-hidden="true" />
              Review Again
            </Button>
            <Button onClick={nextCard} disabled={index === cards.length - 1}>
              Next
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button variant="ghost" onClick={shuffleCards}>
              <Shuffle aria-hidden="true" />
              Shuffle
            </Button>
            <Button variant="ghost" onClick={restart}>
              <RotateCcw aria-hidden="true" />
              Restart
            </Button>
          </div>
        </section>
      )}
    </motion.div>
  );
}
