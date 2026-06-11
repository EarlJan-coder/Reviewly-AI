import type { DefaultSession } from "next-auth";
import type { UserPlan, UserRole } from "@/db/schema";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      plan: UserPlan;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: UserRole;
    plan: UserPlan;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    plan: UserPlan;
  }
}
