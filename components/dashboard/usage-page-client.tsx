"use client";

import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { motion } from "framer-motion";
import { UsageCard } from "@/components/dashboard/usage-card";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { getErrorMessage } from "@/lib/api/client";
import { getUsage, getUsageLimits } from "@/lib/api/usage";
import type { UsageLimits, UsageSummary } from "@/lib/api/types";
import { pageTransition } from "@/lib/animations";
import { formatDateTime } from "@/lib/format";

export function UsagePageClient() {
  const [usage, setUsage] = useState<UsageSummary | undefined>();
  const [limits, setLimits] = useState<UsageLimits | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadUsage() {
    setLoading(true);
    setError(null);

    try {
      const [usageData, limitData] = await Promise.all([getUsage(), getUsageLimits()]);
      setUsage(usageData);
      setLimits(limitData);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadUsage();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  if (loading) {
    return <LoadingState label="Loading usage..." />;
  }

  if (error) {
    return <ErrorState description={error} onRetry={loadUsage} />;
  }

  return (
    <motion.div {...pageTransition} className="grid gap-6 lg:grid-cols-[420px_1fr]">
      <UsageCard usage={usage} limits={limits} />
      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-lg bg-zinc-950 text-white">
            <BarChart3 className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-zinc-950">Monthly activity</h1>
            <p className="text-sm text-zinc-500">Current period starts {formatDateTime(usage?.monthStart)}</p>
          </div>
        </div>
        <div className="mt-5 divide-y divide-zinc-200">
          {usage?.logs.length ? (
            usage.logs.map((log, index) => (
              <div key={`${log.action}-${index}`} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span className="font-semibold text-zinc-700">{log.action.replaceAll("_", " ")}</span>
                <span className="text-zinc-500">{formatDateTime(log.createdAt)}</span>
              </div>
            ))
          ) : (
            <p className="rounded-lg bg-zinc-50 p-4 text-sm text-zinc-500">No usage logged this month yet.</p>
          )}
        </div>
      </section>
    </motion.div>
  );
}
