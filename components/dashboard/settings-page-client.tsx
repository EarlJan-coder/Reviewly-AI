"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut, Settings, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { UsageCard } from "@/components/dashboard/usage-card";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { useToast } from "@/components/shared/toast-provider";
import { getErrorMessage } from "@/lib/api/client";
import { getCurrentUser } from "@/lib/api/dashboard";
import { getUsage, getUsageLimits } from "@/lib/api/usage";
import type { UsageLimits, UsageSummary, User } from "@/lib/api/types";
import { pageTransition } from "@/lib/animations";

export function SettingsPageClient() {
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [usage, setUsage] = useState<UsageSummary | undefined>();
  const [limits, setLimits] = useState<UsageLimits | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadSettings() {
    setLoading(true);
    setError(null);

    try {
      const [userData, usageData, limitData] = await Promise.all([getCurrentUser(), getUsage(), getUsageLimits()]);
      setUser(userData);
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
      void loadSettings();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  if (loading) {
    return <LoadingState label="Loading settings..." />;
  }

  if (error || !user) {
    return <ErrorState description={error ?? "Could not load user settings"} onRetry={loadSettings} />;
  }

  return (
    <motion.div {...pageTransition} className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <section className="space-y-6">
        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-lg bg-zinc-950 text-white">
              <Settings className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-zinc-950">Settings</h1>
              <p className="text-sm text-zinc-500">Manage your account and ReviewlyAI preferences.</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-zinc-950">Profile</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Name" value={user.name} />
            <Field label="Email" value={user.email} />
            <Field label="Role" value={user.role} />
            <Field label="Plan" value={user.plan} />
          </div>
          <Button
            className="mt-5"
            variant="secondary"
            onClick={() => toast({ title: "Profile editing will be added soon.", type: "info" })}
          >
            Update profile
          </Button>
        </div>

        <div className="rounded-lg border border-red-200 bg-red-50 p-6 shadow-sm">
          <div className="flex gap-3">
            <ShieldAlert className="mt-0.5 size-5 text-red-700" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-red-900">Danger zone</h2>
              <p className="mt-1 text-sm text-red-700">Account deletion is intentionally not connected yet.</p>
              <Button
                className="mt-4 bg-red-600 hover:bg-red-700"
                onClick={() => toast({ title: "Delete account will be added soon.", type: "warning" })}
              >
                Delete account
              </Button>
            </div>
          </div>
        </div>
      </section>

      <aside className="space-y-6">
        <UsageCard usage={usage} limits={limits} />
        <Button className="w-full" variant="secondary" size="lg" onClick={() => signOut({ callbackUrl: "/" })}>
          <LogOut aria-hidden="true" />
          Log out
        </Button>
      </aside>
    </motion.div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-zinc-50 p-4">
      <p className="text-xs font-semibold text-zinc-500">{label}</p>
      <p className="mt-1 text-sm font-bold text-zinc-950">{value}</p>
    </div>
  );
}
