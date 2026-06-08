"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  FileQuestion,
  FileText,
  Layers,
  MessageSquare,
  Search
} from "lucide-react";
import { SectionHeader } from "./section-header";
import { fadeUp, staggerContainer, viewport } from "./motion";

const tabData = [
  {
    id: "documents",
    label: "Documents",
    icon: FileText,
    cards: [
      "Human Computer Interaction.pdf",
      "Software Engineering.pptx",
      "Database Systems.docx"
    ]
  },
  {
    id: "reviewers",
    label: "Reviewers",
    icon: Layers,
    cards: [
      "UX Research Reviewer",
      "Accessibility Testing Reviewer",
      "System Vulnerabilities Reviewer"
    ]
  },
  {
    id: "quizzes",
    label: "Quizzes",
    icon: FileQuestion,
    cards: [
      "20-item Multiple Choice Quiz",
      "True or False Practice",
      "Identification Drill"
    ]
  },
  {
    id: "flashcards",
    label: "Flashcards",
    icon: Bot,
    cards: ["Key Terms Deck", "Definitions Deck", "Exam Cram Deck"]
  },
  {
    id: "answers",
    label: "AI Answers",
    icon: MessageSquare,
    cards: [
      "Explain usability testing",
      "Summarize Chapter 2",
      "Create possible exam questions"
    ]
  }
];

export function SearchTabsShowcase() {
  const [activeTab, setActiveTab] = useState(tabData[0]);

  return (
    <section id="features" className="bg-zinc-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Find the study material you need in seconds."
          subtitle="Search across your uploaded files, generated reviewers, quizzes, flashcards, and AI answers."
        />

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          variants={fadeUp}
          className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft"
        >
          <div className="border-b border-zinc-200 bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-3 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-500">
              <Search className="size-4 text-zinc-400" aria-hidden="true" />
              Search chapter 2 research methods
            </div>

            <div
              role="tablist"
              aria-label="Study material categories"
              className="flex w-full max-w-full gap-2 overflow-x-auto pb-1"
            >
              {tabData.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab.id === tab.id;

                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab)}
                    className="relative flex min-w-max items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-zinc-600 transition hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="active-study-tab"
                        className="absolute inset-0 rounded-full bg-zinc-950"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    ) : null}
                    <span className="relative z-10 flex items-center gap-2">
                      <Icon
                        className={isActive ? "size-4 text-white" : "size-4"}
                        aria-hidden="true"
                      />
                      <span className={isActive ? "text-white" : undefined}>
                        {tab.label}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab.id}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
              variants={staggerContainer}
              className="grid gap-4 p-4 sm:grid-cols-3 sm:p-5"
            >
              {activeTab.cards.map((card, index) => (
                <motion.div
                  key={card}
                  variants={fadeUp}
                  whileHover={{ y: -5 }}
                  className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-zinc-950 text-white">
                      {index + 1}
                    </span>
                    <span className="text-xs font-bold uppercase text-zinc-400">
                      {activeTab.label}
                    </span>
                  </div>
                  <h3 className="min-h-12 text-base font-bold leading-6 text-zinc-950">
                    {card}
                  </h3>
                  <div className="mt-5 space-y-2">
                    <span className="block h-2 rounded-full bg-zinc-100" />
                    <span className="block h-2 w-3/5 rounded-full bg-zinc-100" />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
