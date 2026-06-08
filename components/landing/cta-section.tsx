"use client";

import { motion } from "framer-motion";
import { ArrowRight, Bot, FileText, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fadeUp, floating, scaleIn, staggerContainer, viewport } from "./motion";

export function CTASection() {
  return (
    <section className="bg-zinc-50 px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={viewport}
        variants={staggerContainer}
        className="grid-paper relative mx-auto max-w-6xl overflow-hidden rounded-lg border border-zinc-200 bg-white px-5 py-16 text-center shadow-soft sm:px-8"
      >
        <motion.div
          animate={{ ...floating, transition: { ...floating.transition, delay: 0.3 } }}
          className="absolute left-6 top-6 hidden rounded-lg border border-zinc-200 bg-white px-4 py-3 text-left shadow-sm md:block"
        >
          <div className="flex items-center gap-3">
            <Sparkles className="size-5 text-indigo-500" aria-hidden="true" />
            <span className="text-sm font-bold text-zinc-950">
              Quiz generated
            </span>
          </div>
        </motion.div>
        <motion.div
          animate={{ ...floating, transition: { ...floating.transition, delay: 1.1 } }}
          className="absolute bottom-8 right-8 hidden rounded-lg border border-zinc-200 bg-white px-4 py-3 text-left shadow-sm md:block"
        >
          <div className="flex items-center gap-3">
            <Bot className="size-5 text-emerald-500" aria-hidden="true" />
            <span className="text-sm font-bold text-zinc-950">
              AI answer ready
            </span>
          </div>
        </motion.div>

        <motion.div variants={scaleIn} className="mx-auto mb-8 max-w-sm">
          <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-left">
              <span className="flex size-9 items-center justify-center rounded-lg bg-zinc-950 text-white">
                <FileText className="size-5" aria-hidden="true" />
              </span>
              <span className="text-sm font-bold text-zinc-950">
                Complete reviewer
              </span>
            </div>
            <div className="space-y-2">
              <span className="block h-2 rounded-full bg-zinc-100" />
              <span className="block h-2 w-5/6 rounded-full bg-zinc-100" />
              <span className="block h-2 w-2/3 rounded-full bg-zinc-100" />
            </div>
          </div>
        </motion.div>

        <motion.h2
          variants={fadeUp}
          className="mx-auto max-w-3xl text-4xl font-bold leading-tight text-zinc-950 sm:text-5xl"
        >
          Ready to study smarter?
        </motion.h2>
        <motion.p
          variants={fadeUp}
          className="mx-auto mt-4 max-w-2xl text-base leading-8 text-zinc-500 sm:text-lg"
        >
          Upload your first material and let ReviewlyAI turn it into a complete
          reviewer, quiz, flashcard deck, and AI study guide.
        </motion.p>
        <motion.div
          variants={fadeUp}
          className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"
        >
          <Button size="lg">
            Join for free <ArrowRight aria-hidden="true" />
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <a href="#pricing">See pricing</a>
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
