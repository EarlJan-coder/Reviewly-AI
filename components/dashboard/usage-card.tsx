"use client";

import { ProgressBar } from "@/components/shared/progress-bar";
import type { UsageLimits, UsageSummary } from "@/lib/api/types";
import { usageCount } from "@/lib/format";

export function UsageCard({
  usage,
  limits,
  compact = false
}: {
  usage?: UsageSummary;
  limits?: UsageLimits;
  compact?: boolean;
}) {
  const monthlyUsage = usage?.monthlyUsage ?? {};
  const planLimits = limits?.limits;

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-zinc-500">Usage limits</p>
          <h2 className="mt-1 text-xl font-bold text-zinc-950">
            {limits?.plan ?? "FREE"} plan
          </h2>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
          Upgrade soon
        </span>
      </div>

      <div className="mt-5 space-y-4">
        <ProgressBar
          label="Uploads"
          value={usageCount(monthlyUsage, "DOCUMENT_UPLOAD")}
          max={planLimits?.uploads ?? null}
        />
        <ProgressBar
          label="Reviewers"
          value={usageCount(monthlyUsage, "REVIEWER_CREATE")}
          max={planLimits?.reviewers ?? null}
        />
        <ProgressBar
          label="Quizzes"
          value={usageCount(monthlyUsage, "QUIZ_CREATE")}
          max={planLimits?.quizzes ?? null}
        />
        {!compact ? (
          <>
            <ProgressBar
              label="Flashcard decks"
              value={usageCount(monthlyUsage, "FLASHCARD_DECK_CREATE")}
              max={planLimits?.flashcardDecks ?? null}
            />
            <ProgressBar
              label="Chat messages"
              value={usageCount(monthlyUsage, "CHAT_MESSAGE")}
              max={planLimits?.chatMessages ?? null}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
