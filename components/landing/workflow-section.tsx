"use client";

import { motion } from "framer-motion";
import {
  Bot,
  FileText,
  ListChecks,
  UploadCloud
} from "lucide-react";
import { SectionHeader } from "./section-header";
import { fadeUp, staggerContainer, viewport } from "./motion";

const steps = [
  {
    title: "Upload your material",
    description: "Add PDFs, slides, notes, or modules.",
    icon: UploadCloud
  },
  {
    title: "AI analyzes the content",
    description: "ReviewlyAI extracts topics, key terms, and important concepts.",
    icon: FileText
  },
  {
    title: "Generate study tools",
    description: "Create reviewers, quizzes, flashcards, and summaries.",
    icon: ListChecks
  },
  {
    title: "Study with AI",
    description: "Ask questions and review using AI-powered explanations.",
    icon: Bot
  }
];

export function WorkflowSection() {
  return (
    <section id="workflow" className="bg-zinc-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="From uploaded file to exam-ready reviewer."
          subtitle="Follow a simple AI-powered workflow designed for students."
        />

        <div className="relative mt-12">
          <div className="absolute left-8 right-8 top-12 hidden h-px bg-zinc-200 lg:block" />
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={viewport}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-8 right-8 top-12 hidden h-px origin-left bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 lg:block"
          />

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            variants={staggerContainer}
            className="grid gap-4 lg:grid-cols-4"
          >
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.article
                  key={step.title}
                  variants={fadeUp}
                  whileHover={{ y: -5 }}
                  className="relative rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"
                >
                  <span className="mb-5 flex size-14 items-center justify-center rounded-lg bg-zinc-950 text-white transition group-hover:scale-105">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-bold text-indigo-600">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-zinc-950">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-zinc-500">
                    {step.description}
                  </p>
                </motion.article>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
