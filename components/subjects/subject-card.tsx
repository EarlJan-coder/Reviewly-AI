"use client";

import { Edit3, FolderOpen, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { Subject } from "@/lib/api/types";
import { listItem } from "@/lib/animations";
import { formatDate } from "@/lib/format";

export function SubjectCard({
  subject,
  onEdit,
  onDelete
}: {
  subject: Subject;
  onEdit: (subject: Subject) => void;
  onDelete: (subject: Subject) => void;
}) {
  return (
    <motion.article
      variants={listItem}
      whileHover={{ y: -3 }}
      className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-soft"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="flex size-11 items-center justify-center rounded-lg text-white shadow-sm"
            style={{ backgroundColor: subject.color ?? "#18181b" }}
          >
            <FolderOpen className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-lg font-bold text-zinc-950">{subject.name}</h3>
            <p className="text-xs text-zinc-500">{formatDate(subject.createdAt)}</p>
          </div>
        </div>
      </div>
      <p className="mt-4 min-h-12 text-sm leading-6 text-zinc-600">
        {subject.description || "No description yet."}
      </p>
      <div className="mt-5 flex gap-2">
        <Button variant="secondary" onClick={() => onEdit(subject)}>
          <Edit3 aria-hidden="true" />
          Edit
        </Button>
        <Button
          variant="ghost"
          className="text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => onDelete(subject)}
        >
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
      </div>
    </motion.article>
  );
}
