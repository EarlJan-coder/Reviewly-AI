import { Loader2 } from "lucide-react";

export function LoadingState({ label = "Loading workspace..." }: { label?: string }) {
  return (
    <div className="flex min-h-48 items-center justify-center rounded-lg border border-zinc-200 bg-white p-8 shadow-sm">
      <div className="text-center">
        <Loader2 className="mx-auto size-6 animate-spin text-zinc-500" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-zinc-600">{label}</p>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="h-44 animate-pulse rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"
        >
          <div className="h-4 w-2/3 rounded bg-zinc-200" />
          <div className="mt-4 h-3 w-full rounded bg-zinc-100" />
          <div className="mt-2 h-3 w-5/6 rounded bg-zinc-100" />
          <div className="mt-8 h-9 rounded bg-zinc-100" />
        </div>
      ))}
    </div>
  );
}
