import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  READY: "border-emerald-200 bg-emerald-50 text-emerald-700",
  GENERATED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  UPLOADED: "border-sky-200 bg-sky-50 text-sky-700",
  PROCESSING: "border-amber-200 bg-amber-50 text-amber-700",
  DRAFT: "border-zinc-200 bg-zinc-50 text-zinc-700",
  FAILED: "border-red-200 bg-red-50 text-red-700"
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold",
        statusStyles[status] ?? "border-zinc-200 bg-zinc-50 text-zinc-700",
        className
      )}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}
