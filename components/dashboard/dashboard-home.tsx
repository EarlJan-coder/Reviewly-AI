"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  FileText,
  Layers3,
  MessageSquareText,
  Plus,
  Sparkles,
  Upload
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatCard } from "@/components/dashboard/stat-card";
import { UsageCard } from "@/components/dashboard/usage-card";
import { getCurrentUser, getDashboardStats } from "@/lib/api/dashboard";
import { getUsage, getUsageLimits } from "@/lib/api/usage";
import type { DashboardStats, UsageLimits, UsageSummary, User } from "@/lib/api/types";
import { pageTransition, staggerContainer } from "@/lib/animations";
import { formatDate, truncateText } from "@/lib/format";
import { getErrorMessage } from "@/lib/api/client";

export function DashboardHome() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [usage, setUsage] = useState<UsageSummary | undefined>();
  const [limits, setLimits] = useState<UsageLimits | undefined>();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    setError(null);

    try {
      const [statsData, usageData, limitsData, userData] = await Promise.all([
        getDashboardStats(),
        getUsage(),
        getUsageLimits(),
        getCurrentUser()
      ]);
      setStats(statsData);
      setUsage(usageData);
      setLimits(limitsData);
      setUser(userData);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadDashboard();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const statCards = useMemo(
    () => [
      {
        title: "Documents",
        value: stats?.totalDocuments ?? 0,
        icon: FileText,
        tone: "bg-zinc-950 text-white"
      },
      {
        title: "Reviewers",
        value: stats?.totalReviewers ?? 0,
        icon: BookOpenCheck,
        tone: "bg-indigo-600 text-white"
      },
      {
        title: "Quizzes",
        value: stats?.totalQuizzes ?? 0,
        icon: Sparkles,
        tone: "bg-sky-600 text-white"
      },
      {
        title: "Flashcards",
        value: stats?.totalFlashcardDecks ?? 0,
        icon: Layers3,
        tone: "bg-violet-600 text-white"
      },
      {
        title: "AI Chats",
        value: stats?.totalChatSessions ?? 0,
        icon: MessageSquareText,
        tone: "bg-emerald-600 text-white"
      }
    ],
    [stats]
  );

  if (loading) {
    return <LoadingState label="Loading your ReviewlyAI workspace..." />;
  }

  if (error) {
    return <ErrorState description={error} onRetry={loadDashboard} />;
  }

  return (
    <motion.div {...pageTransition} className="space-y-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-indigo-600">Welcome back</p>
            <h1 className="mt-2 text-3xl font-bold text-zinc-950">
              {user?.name ? `Hi, ${user.name}.` : "Your study workspace is ready."}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
              Upload your materials, process them, and generate reviewers, quizzes, flashcards, and grounded chat responses.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/dashboard/upload">
                <Upload aria-hidden="true" />
                Upload Material
              </Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/dashboard/documents">
                <Plus aria-hidden="true" />
                Generate
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <motion.section
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        {statCards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </motion.section>

      <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <RecentPanel title="Recent documents" href="/dashboard/documents">
            {stats?.recentDocuments.length ? (
              stats.recentDocuments.map((document) => (
                <Link
                  key={document.id}
                  href={`/dashboard/documents/${document.id}`}
                  className="block rounded-lg border border-zinc-200 p-4 transition hover:border-zinc-300 hover:bg-zinc-50"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-bold text-zinc-950">{document.originalFileName}</p>
                    <span className="text-xs font-semibold text-zinc-500">{document.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{formatDate(document.createdAt)}</p>
                </Link>
              ))
            ) : (
              <EmptyState
                icon={Upload}
                title="No documents yet"
                description="Upload your first study material to start generating reviewers."
                actionLabel="Upload material"
                actionHref="/dashboard/upload"
              />
            )}
          </RecentPanel>

          <RecentPanel title="Recent reviewers" href="/dashboard/reviewers">
            {stats?.recentReviewers.length ? (
              stats.recentReviewers.map((reviewer) => (
                <Link
                  key={reviewer.id}
                  href={`/dashboard/reviewers/${reviewer.id}`}
                  className="block rounded-lg border border-zinc-200 p-4 transition hover:border-zinc-300 hover:bg-zinc-50"
                >
                  <p className="text-sm font-bold text-zinc-950">{reviewer.title}</p>
                  <p className="mt-1 text-xs leading-5 text-zinc-500">
                    {truncateText(reviewer.overview ?? reviewer.content, 110)}
                  </p>
                </Link>
              ))
            ) : (
              <EmptyState
                icon={BookOpenCheck}
                title="No reviewers yet"
                description="Generate a reviewer from a processed document."
                actionLabel="Choose document"
                actionHref="/dashboard/documents"
              />
            )}
          </RecentPanel>
        </div>

        <div className="space-y-6">
          <UsageCard usage={usage} limits={limits} compact />
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-zinc-950">Quick actions</h2>
            <div className="mt-4 grid gap-2">
              {[
                ["Upload Material", "/dashboard/upload"],
                ["Generate Reviewer", "/dashboard/documents"],
                ["Create Quiz", "/dashboard/quizzes"],
                ["Chat with Document", "/dashboard/chat"]
              ].map(([label, href]) => (
                <Button key={label} variant="secondary" asChild>
                  <Link href={href}>{label}</Link>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}

function RecentPanel({
  title,
  href,
  children
}: {
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-zinc-950">{title}</h2>
        <Link href={href} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
          View all
        </Link>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
