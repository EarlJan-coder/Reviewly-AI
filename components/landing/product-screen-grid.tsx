"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Bot,
  Download,
  FileQuestion,
  Files,
  Folder,
  MessageSquare,
  UploadCloud
} from "lucide-react";
import { SectionHeader } from "./section-header";
import { fadeUp, staggerContainer, viewport } from "./motion";

const screens = [
  {
    title: "Upload Material",
    description: "Drop files into a subject workspace.",
    icon: UploadCloud,
    accent: "bg-indigo-500"
  },
  {
    title: "AI Reviewer",
    description: "Structured summaries and definitions.",
    icon: Files,
    accent: "bg-sky-500"
  },
  {
    title: "Quiz Generator",
    description: "Practice questions from your notes.",
    icon: FileQuestion,
    accent: "bg-emerald-500"
  },
  {
    title: "Flashcard Study Mode",
    description: "Decks built from important terms.",
    icon: Bot,
    accent: "bg-violet-500"
  },
  {
    title: "AI Chat with File",
    description: "Ask questions tied to source content.",
    icon: MessageSquare,
    accent: "bg-zinc-900"
  },
  {
    title: "Export Reviewer",
    description: "Download clean review sheets.",
    icon: Download,
    accent: "bg-indigo-500"
  },
  {
    title: "Subject Folder",
    description: "Keep materials grouped by course.",
    icon: Folder,
    accent: "bg-sky-500"
  },
  {
    title: "Progress Dashboard",
    description: "Track what is ready for review.",
    icon: BarChart3,
    accent: "bg-emerald-500"
  }
];

export function ProductScreenGrid() {
  return (
    <section id="study-tools" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Every study workflow, organized in one place."
          subtitle="ReviewlyAI keeps your documents, reviewers, quizzes, flashcards, and AI conversations connected."
        />

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          variants={staggerContainer}
          className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {screens.map((screen) => {
            const Icon = screen.icon;

            return (
              <motion.article
                key={screen.title}
                variants={fadeUp}
                whileHover={{ y: -6 }}
                className="group relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 p-3 shadow-sm"
              >
                <div className="rounded-lg border border-zinc-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex size-9 items-center justify-center rounded-lg text-white ${screen.accent}`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="h-2 w-16 rounded-full bg-zinc-100" />
                  </div>

                  <div className="mt-5 space-y-2">
                    <span className="block h-2 rounded-full bg-zinc-100" />
                    <span className="block h-2 w-4/5 rounded-full bg-zinc-100" />
                    <span className="block h-2 w-2/3 rounded-full bg-zinc-100" />
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-2">
                    <span className="h-16 rounded-lg bg-zinc-100" />
                    <span className="h-16 rounded-lg bg-zinc-100" />
                  </div>
                </div>

                <div className="mt-4 px-1">
                  <h3 className="text-base font-bold text-zinc-950">
                    {screen.title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-zinc-500">
                    {screen.description}
                  </p>
                </div>

                <div className="absolute inset-x-3 bottom-3 translate-y-2 rounded-lg border border-zinc-200 bg-white/94 p-3 opacity-0 shadow-soft backdrop-blur transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                  <p className="text-sm font-bold text-zinc-950">
                    {screen.title}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-zinc-500">
                    {screen.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
