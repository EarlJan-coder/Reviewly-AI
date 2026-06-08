"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { fadeUp, viewport } from "./motion";

type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  className?: string;
};

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  className
}: SectionHeaderProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={viewport}
      variants={fadeUp}
      className={cn("mx-auto max-w-3xl text-center", className)}
    >
      {eyebrow ? (
        <p className="mb-3 text-sm font-semibold uppercase text-indigo-600">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-3xl font-bold leading-tight text-zinc-950 sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-zinc-500 sm:text-lg">
          {subtitle}
        </p>
      ) : null}
    </motion.div>
  );
}
