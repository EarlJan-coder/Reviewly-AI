"use client";

import Link from "next/link";
import { Layers3, PlayCircle, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { FlashcardDeck } from "@/lib/api/types";
import { listItem } from "@/lib/animations";
import { formatDate } from "@/lib/format";

export function FlashcardDeckCard({
  deck,
  onDelete
}: {
  deck: FlashcardDeck;
  onDelete?: (deck: FlashcardDeck) => void;
}) {
  return (
    <motion.article
      variants={listItem}
      whileHover={{ y: -3 }}
      className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-soft"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase text-zinc-500">Flashcard deck</p>
          <h3 className="mt-2 text-lg font-bold text-zinc-950">{deck.title}</h3>
        </div>
        <div className="flex size-10 items-center justify-center rounded-lg bg-violet-50 text-violet-700">
          <Layers3 className="size-5" aria-hidden="true" />
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-zinc-600">
        {deck.description || "Study this deck one card at a time."}
      </p>
      <p className="mt-4 text-xs text-zinc-500">
        {deck.cards?.length ?? 0} cards · {formatDate(deck.createdAt)}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild>
          <Link href={`/dashboard/flashcards/${deck.id}`}>
            <PlayCircle aria-hidden="true" />
            Study
          </Link>
        </Button>
        <Button
          variant="ghost"
          className="text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => onDelete?.(deck)}
        >
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
      </div>
    </motion.article>
  );
}
