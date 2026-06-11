"use client";

import Link from "next/link";
import {
  BookOpenCheck,
  FileText,
  Layers3,
  MessageSquareText,
  MoreHorizontal,
  Sparkles,
  Trash2
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import type { DocumentRecord, Subject } from "@/lib/api/types";
import { listItem } from "@/lib/animations";
import { formatBytes, formatDate } from "@/lib/format";

type DocumentCardProps = {
  document: DocumentRecord;
  subject?: Subject;
  onGenerateReviewer?: (document: DocumentRecord) => void;
  onGenerateQuiz?: (document: DocumentRecord) => void;
  onGenerateFlashcards?: (document: DocumentRecord) => void;
  onChat?: (document: DocumentRecord) => void;
  onDelete?: (document: DocumentRecord) => void;
};

export function DocumentCard({
  document,
  subject,
  onGenerateReviewer,
  onGenerateQuiz,
  onGenerateFlashcards,
  onChat,
  onDelete
}: DocumentCardProps) {
  return (
    <motion.article
      variants={listItem}
      whileHover={{ y: -3 }}
      className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-soft"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-white">
            <FileText className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-zinc-950">{document.originalFileName}</h3>
            <p className="mt-1 text-sm text-zinc-500">
              {document.fileType} · {formatBytes(document.fileSize)}
            </p>
          </div>
        </div>
        <StatusBadge status={document.status} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-xs text-zinc-500">
        <span className="rounded-full bg-zinc-100 px-2.5 py-1">{formatDate(document.createdAt)}</span>
        <span className="rounded-full bg-zinc-100 px-2.5 py-1">{subject?.name ?? "No subject"}</span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <Button variant="secondary" asChild>
          <Link href={`/dashboard/documents/${document.id}`}>
            <MoreHorizontal aria-hidden="true" />
            View
          </Link>
        </Button>
        <Button
          type="button"
          onClick={() => onGenerateReviewer?.(document)}
          disabled={document.status !== "READY"}
        >
          <BookOpenCheck aria-hidden="true" />
          Reviewer
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => onGenerateQuiz?.(document)}
          disabled={document.status !== "READY"}
        >
          <Sparkles aria-hidden="true" />
          Quiz
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => onGenerateFlashcards?.(document)}
          disabled={document.status !== "READY"}
        >
          <Layers3 aria-hidden="true" />
          Cards
        </Button>
        <Button type="button" variant="secondary" onClick={() => onChat?.(document)}>
          <MessageSquareText aria-hidden="true" />
          Chat
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => onDelete?.(document)}
        >
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
      </div>
    </motion.article>
  );
}
