"use client";

import {
  MouseEvent,
  type ComponentType,
  type SVGProps
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring
} from "framer-motion";
import {
  ArrowRight,
  Bot,
  Check,
  FileText,
  Folder,
  GraduationCap,
  Play,
  Search,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fadeUp, floating, scaleIn, staggerContainer } from "./motion";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

const subjects = ["Thesis", "HCI", "Database", "Networks"];
const studyCards = [
  {
    title: "Human Computer Interaction",
    tag: "Reviewer",
    color: "bg-indigo-50 text-indigo-600"
  },
  {
    title: "Software Engineering",
    tag: "Quiz",
    color: "bg-sky-50 text-sky-600"
  },
  {
    title: "Database Systems",
    tag: "Flashcards",
    color: "bg-emerald-50 text-emerald-600"
  },
  {
    title: "Cybersecurity Basics",
    tag: "Key terms",
    color: "bg-violet-50 text-violet-600"
  }
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-white pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-28">
      <div className="absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-slate-50 via-white to-white" />
      <div className="absolute inset-x-0 top-20 mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-zinc-200 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          animate="show"
          variants={staggerContainer}
          className="mx-auto max-w-5xl text-center"
        >
          <motion.div
            variants={fadeUp}
            className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-sm font-semibold text-indigo-700 shadow-sm"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            AI-powered study workspace
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="mx-auto max-w-5xl text-5xl font-bold leading-none text-zinc-950 sm:text-6xl lg:text-7xl"
          >
            Create exam-ready reviewers from your study materials.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-6 max-w-3xl text-base leading-8 text-zinc-500 sm:text-xl"
          >
            Upload PDFs, slides, notes, or modules and let ReviewlyAI generate
            summaries, quizzes, flashcards, key terms, and document-based AI
            answers in minutes.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"
          >
            <Button size="lg" asChild>
              <a href="#pricing">
                Join for free <ArrowRight aria-hidden="true" />
              </a>
            </Button>
            <Button variant="secondary" size="lg" asChild>
              <a href="#demo">
                <Play aria-hidden="true" /> View demo
              </a>
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          id="demo"
          initial="hidden"
          animate="show"
          variants={scaleIn}
          className="relative mx-auto mt-14 max-w-6xl"
        >
          <ProductMockup />
        </motion.div>
      </div>
    </section>
  );
}

export function ProductMockup() {
  const prefersReducedMotion = useReducedMotion();
  const rotateXValue = useMotionValue(0);
  const rotateYValue = useMotionValue(0);
  const rotateX = useSpring(rotateXValue, { stiffness: 140, damping: 20 });
  const rotateY = useSpring(rotateYValue, { stiffness: 140, damping: 20 });

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    rotateXValue.set(y * -4);
    rotateYValue.set(x * 5);
  };

  const resetTilt = () => {
    rotateXValue.set(0);
    rotateYValue.set(0);
  };

  return (
    <div className="relative">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={{ rotateX, rotateY, transformPerspective: 1200 }}
        className="relative overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-lift"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-rose-400" />
            <span className="size-3 rounded-full bg-amber-400" />
            <span className="size-3 rounded-full bg-emerald-400" />
          </div>
          <div className="hidden w-72 items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-500 sm:flex">
            <Search className="size-3.5" aria-hidden="true" />
            Search reviewers, quizzes, flashcards...
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500">
            <Sparkles className="size-4 text-indigo-500" aria-hidden="true" />
            AI ready
          </div>
        </div>

        <div className="grid min-h-[500px] grid-cols-1 bg-zinc-50/70 md:grid-cols-[190px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)_270px]">
          <aside className="hidden border-r border-zinc-200 bg-white p-4 md:block">
            <div className="mb-5 text-xs font-bold uppercase text-zinc-400">
              Subjects
            </div>
            <div className="space-y-2">
              {subjects.map((subject, index) => (
                <div
                  key={subject}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold",
                    index === 1
                      ? "bg-zinc-950 text-white"
                      : "text-zinc-600 hover:bg-zinc-50"
                  )}
                >
                  <Folder className="size-4" aria-hidden="true" />
                  {subject}
                </div>
              ))}
            </div>
            <div className="mt-8 rounded-lg border border-zinc-200 bg-zinc-50 p-3">
              <div className="flex items-center gap-2 text-sm font-bold text-zinc-950">
                <GraduationCap className="size-4 text-emerald-500" />
                Finals Mode
              </div>
              <p className="mt-2 text-xs leading-5 text-zinc-500">
                7 generated sets ready for this week.
              </p>
            </div>
          </aside>

          <main className="min-w-0 p-4 sm:p-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-indigo-600">
                  HCI workspace
                </p>
                <h2 className="mt-1 text-2xl font-bold text-zinc-950">
                  Study dashboard
                </h2>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
                <Check className="size-4" aria-hidden="true" />
                92% processed
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {studyCards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm"
                >
                  <div
                    className={cn(
                      "mb-4 inline-flex rounded-full px-2.5 py-1 text-xs font-bold",
                      card.color
                    )}
                  >
                    {card.tag}
                  </div>
                  <h3 className="truncate text-sm font-bold text-zinc-950 sm:text-base">
                    {card.title}
                  </h3>
                  <div className="mt-4 space-y-2">
                    <div className="h-2 rounded-full bg-zinc-100">
                      <div className="h-2 w-3/4 rounded-full bg-zinc-900" />
                    </div>
                    <div className="h-2 w-2/3 rounded-full bg-zinc-100" />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-zinc-950">
                    Quiz progress
                  </span>
                  <span className="text-xs font-semibold text-sky-600">
                    18 of 20
                  </span>
                </div>
                <div className="space-y-3">
                  {["Usability testing", "Heuristic evaluation", "Accessibility"].map(
                    (item, index) => (
                      <div key={item} className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex size-7 items-center justify-center rounded-full text-xs font-bold",
                            index === 0
                              ? "bg-zinc-950 text-white"
                              : "bg-zinc-100 text-zinc-500"
                          )}
                        >
                          {index + 1}
                        </span>
                        <span className="truncate text-sm font-medium text-zinc-600">
                          {item}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-zinc-200 bg-zinc-950 p-4 text-white shadow-sm">
                <Bot className="mb-4 size-6 text-sky-300" aria-hidden="true" />
                <p className="text-sm font-bold">Ask AI about this file</p>
                <p className="mt-2 text-xs leading-5 text-zinc-300">
                  Grounded answers from the selected lecture notes.
                </p>
              </div>
            </div>
          </main>

          <aside className="hidden border-l border-zinc-200 bg-white p-5 lg:block">
            <div className="mb-5 flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <FileText className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-zinc-950">
                  AI Generated Reviewer
                </p>
                <p className="text-xs text-zinc-500">Chapter 3 summary</p>
              </div>
            </div>
            <div className="space-y-3">
              {["Important concepts", "Key definitions", "Possible questions"].map(
                (item) => (
                  <div key={item} className="rounded-lg border border-zinc-200 p-3">
                    <p className="text-sm font-bold text-zinc-800">{item}</p>
                    <div className="mt-3 space-y-2">
                      <span className="block h-2 rounded-full bg-zinc-100" />
                      <span className="block h-2 w-4/5 rounded-full bg-zinc-100" />
                    </div>
                  </div>
                )
              )}
            </div>
          </aside>
        </div>
      </motion.div>

      <FloatingCard
        className="left-1 top-16 hidden md:flex xl:-left-10"
        icon={FileText}
        title="PDF analyzed"
        detail="42 pages mapped"
        delay={0}
      />
      <FloatingCard
        className="right-1 top-24 hidden md:flex xl:-right-8"
        icon={Sparkles}
        title="24 flashcards created"
        detail="Auto-tagged terms"
        delay={0.9}
      />
      <FloatingCard
        className="bottom-16 left-8 hidden lg:flex"
        icon={Check}
        title="Quiz ready"
        detail="20 items generated"
        delay={1.4}
      />
      <FloatingCard
        className="bottom-8 right-10 hidden lg:flex"
        icon={Bot}
        title="Ask AI about this file"
        detail="Source-aware answers"
        delay={0.4}
      />
    </div>
  );
}

type FloatingCardProps = {
  icon: IconType;
  title: string;
  detail: string;
  className?: string;
  delay?: number;
};

export function FloatingCard({
  icon: Icon,
  title,
  detail,
  className,
  delay = 0
}: FloatingCardProps) {
  return (
    <motion.div
      animate={{ ...floating, transition: { ...floating.transition, delay } }}
      className={cn(
        "absolute z-10 items-center gap-3 rounded-lg border border-zinc-200 bg-white/92 px-4 py-3 shadow-soft backdrop-blur",
        className
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-lg bg-zinc-950 text-white">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-sm font-bold text-zinc-950">{title}</span>
        <span className="block text-xs font-medium text-zinc-500">{detail}</span>
      </span>
    </motion.div>
  );
}
