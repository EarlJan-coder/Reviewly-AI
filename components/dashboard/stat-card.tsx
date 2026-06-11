"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { fadeUp } from "@/lib/animations";

export function StatCard({
  title,
  value,
  icon: Icon,
  tone = "bg-zinc-950 text-white"
}: {
  title: string;
  value: number | string;
  icon: LucideIcon;
  tone?: string;
}) {
  return (
    <motion.div
      {...fadeUp}
      whileHover={{ y: -3 }}
      className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-zinc-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-zinc-950">{value}</p>
        </div>
        <div className={`flex size-11 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </div>
    </motion.div>
  );
}
