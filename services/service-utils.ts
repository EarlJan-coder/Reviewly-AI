import { and, type SQL } from "drizzle-orm";
import type { SessionUser } from "@/lib/permissions";

export function whereAll(conditions: Array<SQL | undefined>) {
  const filtered = conditions.filter(Boolean) as SQL[];
  return filtered.length > 0 ? and(...filtered) : undefined;
}

export function canAccessUserOwnedResource(actor: SessionUser, resourceUserId: string) {
  return actor.role === "ADMIN" || actor.id === resourceUserId;
}
