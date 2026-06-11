import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { authOptions } from "@/lib/auth";
import type { User } from "@/lib/api/types";

export default async function DashboardLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const user: User = {
    id: session.user.id,
    name: session.user.name ?? "Student",
    email: session.user.email ?? "",
    image: session.user.image,
    role: session.user.role,
    plan: session.user.plan,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
