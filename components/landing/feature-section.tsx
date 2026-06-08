"use client";

import { motion } from "framer-motion";
import {
  Bot,
  Check,
  FileQuestion,
  FileText,
  Layers,
  MessageSquare
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./section-header";
import { slideInLeft, slideInRight, viewport } from "./motion";

const features = [
  {
    title: "Generate clean, structured reviewers",
    description:
      "Turn long lessons into organized summaries, key concepts, definitions, and possible exam questions.",
    type: "reviewer"
  },
  {
    title: "Practice with AI-generated quizzes",
    description:
      "Create multiple-choice, true-or-false, and identification questions from your uploaded materials.",
    type: "quiz"
  },
  {
    title: "Memorize faster with flashcards",
    description:
      "Automatically convert important terms and concepts into interactive flashcards.",
    type: "flashcards"
  },
  {
    title: "Chat with your study files",
    description:
      "Ask questions about your uploaded material and get grounded answers based on your documents.",
    type: "chat"
  }
];

export function FeatureSection() {
  return (
    <section className="overflow-hidden bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Study tools"
          title="Purpose-built AI tools for serious review sessions."
        />

        <div className="mt-14 space-y-16">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12"
            >
              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={viewport}
                variants={index % 2 === 0 ? slideInLeft : slideInRight}
                className={cn(index % 2 === 1 && "lg:order-2")}
              >
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm font-semibold text-zinc-600">
                  <Layers className="size-4 text-indigo-500" aria-hidden="true" />
                  ReviewlyAI
                </div>
                <h3 className="text-3xl font-bold leading-tight text-zinc-950 sm:text-4xl">
                  {feature.title}
                </h3>
                <p className="mt-4 max-w-xl text-base leading-8 text-zinc-500">
                  {feature.description}
                </p>
              </motion.div>

              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={viewport}
                variants={index % 2 === 0 ? slideInRight : slideInLeft}
                whileHover={{ scale: 1.015 }}
                className={cn(index % 2 === 1 && "lg:order-1")}
              >
                <FeatureMockup type={feature.type} />
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureMockup({ type }: { type: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 p-4 shadow-soft sm:p-5">
      <div className="rounded-lg border border-zinc-200 bg-white p-5">
        {type === "reviewer" ? <ReviewerMockup /> : null}
        {type === "quiz" ? <QuizMockup /> : null}
        {type === "flashcards" ? <FlashcardMockup /> : null}
        {type === "chat" ? <ChatMockup /> : null}
      </div>
    </div>
  );
}

function ReviewerMockup() {
  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <FileText className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h4 className="font-bold text-zinc-950">Structured Reviewer</h4>
          <p className="text-sm text-zinc-500">Generated from Chapter 4</p>
        </div>
      </div>
      <div className="space-y-3">
        {["Key concepts", "Definitions", "Possible exam questions"].map(
          (item, index) => (
            <div key={item} className="rounded-lg border border-zinc-200 p-4">
              <div className="flex items-center justify-between">
                <p className="font-bold text-zinc-900">{item}</p>
                <span className="text-xs font-semibold text-zinc-400">
                  0{index + 1}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                <span className="block h-2 rounded-full bg-zinc-100" />
                <span className="block h-2 w-4/5 rounded-full bg-zinc-100" />
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}

function QuizMockup() {
  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <FileQuestion className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h4 className="font-bold text-zinc-950">Multiple Choice Quiz</h4>
            <p className="text-sm text-zinc-500">Question 12 of 20</p>
          </div>
        </div>
        <span className="hidden rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 sm:inline-flex">
          80%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
        <div className="h-full w-3/5 rounded-full bg-sky-500" />
      </div>
      <p className="mt-5 font-bold leading-7 text-zinc-950">
        Which method evaluates an interface using established usability rules?
      </p>
      <div className="mt-4 grid gap-2">
        {["Heuristic evaluation", "Waterfall model", "Indexing", "Normalization"].map(
          (choice, index) => (
            <div
              key={choice}
              className={cn(
                "flex items-center gap-3 rounded-lg border p-3 text-sm font-semibold",
                index === 0
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-zinc-200 text-zinc-600"
              )}
            >
              <span className="flex size-6 items-center justify-center rounded-full bg-white text-xs">
                {index === 0 ? <Check className="size-4" /> : index + 1}
              </span>
              {choice}
            </div>
          )
        )}
      </div>
    </div>
  );
}

function FlashcardMockup() {
  return (
    <div className="grid gap-4 sm:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded-lg bg-zinc-950 p-5 text-white">
        <Bot className="mb-8 size-7 text-emerald-300" aria-hidden="true" />
        <p className="text-sm font-semibold text-zinc-300">Term</p>
        <h4 className="mt-2 text-2xl font-bold">Cognitive Load</h4>
      </div>
      <div className="rounded-lg border border-zinc-200 p-5">
        <p className="text-sm font-semibold text-zinc-500">Definition</p>
        <p className="mt-3 text-base font-semibold leading-7 text-zinc-900">
          The amount of mental effort used while learning or completing a task.
        </p>
        <div className="mt-6 flex gap-2">
          <span className="h-2 flex-1 rounded-full bg-emerald-500" />
          <span className="h-2 flex-1 rounded-full bg-zinc-100" />
          <span className="h-2 flex-1 rounded-full bg-zinc-100" />
        </div>
      </div>
    </div>
  );
}

function ChatMockup() {
  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
          <MessageSquare className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h4 className="font-bold text-zinc-950">AI Chat with File</h4>
          <p className="text-sm text-zinc-500">Grounded in uploaded notes</p>
        </div>
      </div>
      <div className="space-y-3">
        <div className="ml-auto max-w-[80%] rounded-lg bg-zinc-950 p-3 text-sm font-medium text-white">
          Explain usability testing in simple terms.
        </div>
        <div className="max-w-[88%] rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm leading-6 text-zinc-700">
          Usability testing checks whether real users can complete tasks clearly,
          efficiently, and with fewer errors.
        </div>
        <div className="rounded-full border border-zinc-200 px-4 py-3 text-sm font-medium text-zinc-400">
          Ask about this reviewer...
        </div>
      </div>
    </div>
  );
}
