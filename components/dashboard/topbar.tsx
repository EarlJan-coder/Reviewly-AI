"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Bell, LogOut, Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { User } from "@/lib/api/types";

const titleMap: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/upload": "Upload Material",
  "/dashboard/documents": "Documents",
  "/dashboard/reviewers": "Reviewers",
  "/dashboard/quizzes": "Quizzes",
  "/dashboard/flashcards": "Flashcards",
  "/dashboard/chat": "AI Chat",
  "/dashboard/subjects": "Subjects",
  "/dashboard/usage": "Usage",
  "/dashboard/settings": "Settings"
};

export function Topbar({ user, onMenuClick }: { user: User; onMenuClick: () => void }) {
  const pathname = usePathname();
  const title = useMemo(() => {
    const exactTitle = titleMap[pathname];

    if (exactTitle) {
      return exactTitle;
    }

    const base = Object.keys(titleMap)
      .filter((path) => path !== "/dashboard")
      .find((path) => pathname.startsWith(path));

    return base ? titleMap[base] : "Workspace";
  }, [pathname]);

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu aria-hidden="true" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-bold text-zinc-950">{title}</h1>
          <p className="hidden text-xs text-zinc-500 sm:block">
            Build reviewers, quizzes, flashcards, and chat from your materials.
          </p>
        </div>
        <div className="hidden h-10 w-full max-w-xs items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-500 md:flex">
          <Search className="size-4" aria-hidden="true" />
          <span>Search workspace</span>
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label="Notifications">
          <Bell aria-hidden="true" />
        </Button>
        <div className="hidden items-center gap-3 rounded-full border border-zinc-200 bg-white py-1 pl-1 pr-3 shadow-sm sm:flex">
          <div className="flex size-8 items-center justify-center rounded-full bg-zinc-950 text-xs font-bold text-white">
            {(user.name || user.email).slice(0, 1).toUpperCase()}
          </div>
          <div className="max-w-[150px]">
            <p className="truncate text-xs font-bold text-zinc-950">{user.name}</p>
            <p className="truncate text-[11px] text-zinc-500">{user.plan}</p>
          </div>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          onClick={() => signOut({ callbackUrl: "/" })}
          aria-label="Log out"
        >
          <LogOut aria-hidden="true" />
        </Button>
      </div>
    </header>
  );
}
