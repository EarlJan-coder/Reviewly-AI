"use client";

import { motion } from "framer-motion";
import { SectionHeader } from "./section-header";
import { fadeUp, staggerContainer, viewport } from "./motion";

const stats = [
  { value: "1", label: "upload" },
  { value: "5", label: "study tools" },
  { value: "10x", label: "faster reviewer creation" },
  { value: "24/7", label: "AI study assistant" }
];

export function MetricsSection() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader title="A smarter way to prepare for exams." />
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          variants={staggerContainer}
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {stats.map((stat) => (
            <motion.div
              key={stat.label}
              variants={fadeUp}
              className="rounded-lg border border-zinc-200 bg-white p-6 text-center shadow-sm"
            >
              <div className="text-4xl font-bold text-zinc-950 sm:text-5xl">
                {stat.value}
              </div>
              <div className="mt-3 text-sm font-semibold text-zinc-500">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
