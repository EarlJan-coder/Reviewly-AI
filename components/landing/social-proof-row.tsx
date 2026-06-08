"use client";

import { motion } from "framer-motion";
import { fadeUp, staggerContainer, viewport } from "./motion";

const audiences = [
  "College Students",
  "Board Exam Reviewers",
  "Online Learners",
  "Teachers",
  "Study Groups",
  "Self-paced Learners"
];

export function SocialProofRow() {
  return (
    <section className="border-y border-zinc-200 bg-zinc-50/70 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.p
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          variants={fadeUp}
          className="text-center text-sm font-semibold text-zinc-500"
        >
          Built for students, reviewers, and self-learners
        </motion.p>
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          variants={staggerContainer}
          className="mx-auto mt-6 flex max-w-5xl flex-wrap justify-center gap-3"
        >
          {audiences.map((audience) => (
            <motion.div
              key={audience}
              variants={fadeUp}
              className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-600 shadow-sm"
            >
              {audience}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
