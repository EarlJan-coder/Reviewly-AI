"use client";

import type { PropsWithChildren } from "react";
import { motion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import { viewport } from "./motion";

type AnimatedCardProps = PropsWithChildren<{
  className?: string;
  delay?: number;
  hover?: boolean;
}>;

export function AnimatedCard({
  children,
  className,
  delay = 0,
  hover = true
}: AnimatedCardProps) {
  const cardReveal: Variants = {
    hidden: { opacity: 0, y: 22 },
    show: {
      opacity: 1,
      y: 0,
      transition: { delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }
    }
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={viewport}
      variants={cardReveal}
      whileHover={hover ? { y: -5 } : undefined}
      className={cn(
        "rounded-lg border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-soft",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
