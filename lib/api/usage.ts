import { apiFetch } from "@/lib/api/client";
import type { UsageLimits, UsageSummary } from "@/lib/api/types";

export function getUsage() {
  return apiFetch<UsageSummary>("/api/usage");
}

export function getUsageLimits() {
  return apiFetch<UsageLimits>("/api/usage/limits");
}
