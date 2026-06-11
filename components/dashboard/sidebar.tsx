"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpenCheck,
  Bot,
  FileText,
  FolderOpen,
  Home,
  Layers3,
  MessageSquareText,
  Settings,
  Sparkles,
  Upload,
  WalletCards
} from "lucide-react";
import { cn } from "@/lib/utils";

export const dashboardLinks = [
  { label: "Dashboard", href: "/dashboard", icon: Home },
  { label: "Upload", href: "/dashboard/upload", icon: Upload },
  { label: "Documents", href: "/dashboard/documents", icon: FileText },
  { label: "Reviewers", href: "/dashboard/reviewers", icon: BookOpenCheck },
  { label: "Quizzes", href: "/dashboard/quizzes", icon: Sparkles },
  { label: "Flashcards", href: "/dashboard/flashcards", icon: Layers3 },
  { label: "AI Chat", href: "/dashboard/chat", icon: MessageSquareText },
  { label: "Subjects", href: "/dashboard/subjects", icon: FolderOpen },
  { label: "Usage", href: "/dashboard/usage", icon: BarChart3 },
  { label: "Settings", href: "/dashboard/settings", icon: Settings }
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full flex-col bg-white">
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex h-16 items-center gap-3 border-b border-zinc-200 px-5 font-bold text-zinc-950"
      >
        <span className="flex size-10 items-center justify-center rounded-lg bg-zinc-950 text-white shadow-sm">
          <Bot className="size-5" aria-hidden="true" />
        </span>
        <span>ReviewlyAI</span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard navigation">
        {dashboardLinks.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition",
                active
                  ? "bg-zinc-950 text-white shadow-sm"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-zinc-200 p-4">
        <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-indigo-900">
            <WalletCards className="size-4" aria-hidden="true" />
            Student workflow
          </div>
          <p className="mt-2 text-xs leading-5 text-indigo-700">
            Upload, generate, study, and chat from one workspace.
          </p>
        </div>
      </div>
    </aside>
  );
}
