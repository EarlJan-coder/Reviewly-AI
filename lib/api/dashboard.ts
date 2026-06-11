import { apiFetch } from "@/lib/api/client";
import type { DashboardStats, User } from "@/lib/api/types";

export function getDashboardStats() {
  return apiFetch<DashboardStats>("/api/dashboard/stats");
}

export function getCurrentUser() {
  return apiFetch<User>("/api/auth/me");
}
