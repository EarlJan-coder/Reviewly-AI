import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ForbiddenError, UnauthenticatedError } from "@/lib/errors";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: "USER" | "ADMIN";
  plan: "FREE" | "STUDENT" | "PRO";
};

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  return session?.user?.id ? (session.user as SessionUser) : null;
}

export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    throw new UnauthenticatedError();
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireAuth();

  if (user.role !== "ADMIN") {
    throw new ForbiddenError("Admin access required");
  }

  return user;
}

export function isAdmin(user: SessionUser) {
  return user.role === "ADMIN";
}
