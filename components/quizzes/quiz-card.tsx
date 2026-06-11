"use client";

import Link from "next/link";
import { PlayCircle, Sparkles, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import type { Quiz } from "@/lib/api/types";
import { listItem } from "@/lib/animations";
import { formatDate } from "@/lib/format";

export function QuizCard({ quiz, onDelete }: { quiz: Quiz; onDelete?: (quiz: Quiz) => void }) {
  return (
    <motion.article
      variants={listItem}
      whileHover={{ y: -3 }}
      className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-soft"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <StatusBadge status={quiz.status} />
          <h3 className="mt-3 text-lg font-bold text-zinc-950">{quiz.title}</h3>
        </div>
        <div className="flex size-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
          <Sparkles className="size-5" aria-hidden="true" />
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-zinc-600">
        {quiz.description || "AI-generated quiz for your study material."}
      </p>
      <p className="mt-4 text-xs text-zinc-500">
        {quiz.type.replaceAll("_", " ")} · {quiz.questions?.length ?? 0} questions · {formatDate(quiz.createdAt)}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild>
          <Link href={`/dashboard/quizzes/${quiz.id}`}>
            <PlayCircle aria-hidden="true" />
            Start
          </Link>
        </Button>
        <Button
          variant="ghost"
          className="text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => onDelete?.(quiz)}
        >
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
      </div>
    </motion.article>
  );
}
