export function ProgressBar({
  value,
  max,
  label
}: {
  value: number;
  max: number | null;
  label: string;
}) {
  const percent = max ? Math.min(100, Math.round((value / max) * 100)) : 100;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-semibold text-zinc-700">{label}</span>
        <span className="text-zinc-500">{max ? `${value}/${max}` : `${value}/Unlimited`}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
