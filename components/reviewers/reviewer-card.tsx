"use client";

import Link from "next/link";
import { Copy, FileText, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import type { DocumentRecord, Reviewer } from "@/lib/api/types";
import { listItem } from "@/lib/animations";
import { formatDate, truncateText } from "@/lib/format";

export function ReviewerCard({
  reviewer,
  document,
  onDelete,
  onExport
}: {
  reviewer: Reviewer;
  document?: DocumentRecord;
  onDelete?: (reviewer: Reviewer) => void;
  onExport?: () => void;
}) {
  return (
    <motion.article
      variants={listItem}
      whileHover={{ y: -3 }}
      className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-soft"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <StatusBadge status={reviewer.status} />
          <h3 className="mt-3 text-lg font-bold text-zinc-950">{reviewer.title}</h3>
        </div>
        <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
          <FileText className="size-5" aria-hidden="true" />
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-zinc-600">{truncateText(reviewer.overview ?? reviewer.content)}</p>
      <p className="mt-4 text-xs text-zinc-500">
        {document?.originalFileName ?? "No source document"} · {formatDate(reviewer.createdAt)}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild>
          <Link href={`/dashboard/reviewers/${reviewer.id}`}>View</Link>
        </Button>
        <Button variant="secondary" onClick={onExport}>
          <Copy aria-hidden="true" />
          Export
        </Button>
        <Button
          variant="ghost"
          className="text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => onDelete?.(reviewer)}
        >
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
      </div>
    </motion.article>
  );
}
