"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Download, RotateCcw, XCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useToast } from "@/components/shared/toast-provider";
import { getErrorMessage } from "@/lib/api/client";
import { getQuizById } from "@/lib/api/quizzes";
import type { Quiz } from "@/lib/api/types";
import { pageTransition } from "@/lib/animations";
import { cn } from "@/lib/utils";

type Mode = "intro" | "playing" | "result";

export function QuizDetailClient({ quizId }: { quizId: string }) {
  const { toast } = useToast();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  async function loadQuiz() {
    setLoading(true);
    setError(null);

    try {
      setQuiz(await getQuizById(quizId));
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadQuiz();
    }, 0);

    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  const questions = useMemo(() => quiz?.questions ?? [], [quiz?.questions]);
  const currentQuestion = questions[index];
  const selectedAnswer = currentQuestion ? answers[currentQuestion.id] : "";
  const score = useMemo(
    () =>
      questions.reduce(
        (total, question) => total + (answers[question.id] === question.correctAnswer ? 1 : 0),
        0
      ),
    [answers, questions]
  );

  function resetQuiz() {
    setAnswers({});
    setSubmitted(false);
    setIndex(0);
    setMode("intro");
  }

  if (loading) {
    return <LoadingState label="Loading quiz..." />;
  }

  if (error || !quiz) {
    return <ErrorState description={error ?? "Quiz not found"} onRetry={loadQuiz} />;
  }

  return (
    <motion.div {...pageTransition} className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <StatusBadge status={quiz.status} />
            <h1 className="mt-4 text-3xl font-bold text-zinc-950">{quiz.title}</h1>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              {quiz.description || "Practice your generated review questions."}
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => toast({ title: "PDF export will be added soon.", type: "info" })}
          >
            <Download aria-hidden="true" />
            Export PDF
          </Button>
        </div>
      </section>

      {questions.length === 0 ? (
        <ErrorState description="This quiz has no questions yet." />
      ) : mode === "intro" ? (
        <section className="rounded-lg border border-zinc-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-2xl font-bold text-zinc-950">Ready to start?</h2>
          <p className="mt-2 text-sm text-zinc-600">
            {questions.length} questions · {quiz.type.replaceAll("_", " ")}
          </p>
          <Button className="mt-6" size="lg" onClick={() => setMode("playing")}>
            Start quiz
          </Button>
        </section>
      ) : mode === "playing" && currentQuestion ? (
        <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm font-semibold text-zinc-600">
              <span>
                Question {index + 1} of {questions.length}
              </span>
              <span>{Math.round(((index + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-500"
                style={{ width: `${((index + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="text-xl font-bold text-zinc-950">{currentQuestion.question}</h2>
              <div className="mt-5 grid gap-3">
                {(currentQuestion.choices.length ? currentQuestion.choices : ["True", "False"]).map((choice) => {
                  const isSelected = selectedAnswer === choice;
                  const isCorrect = choice === currentQuestion.correctAnswer;
                  const showCorrect = submitted && isCorrect;
                  const showWrong = submitted && isSelected && !isCorrect;

                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers({ ...answers, [currentQuestion.id]: choice })}
                      className={cn(
                        "rounded-lg border p-4 text-left text-sm font-semibold transition",
                        isSelected ? "border-zinc-950 bg-zinc-950 text-white" : "border-zinc-200 hover:bg-zinc-50",
                        showCorrect && "border-emerald-300 bg-emerald-50 text-emerald-800",
                        showWrong && "border-red-300 bg-red-50 text-red-800"
                      )}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>

              {submitted ? (
                <div className="mt-5 rounded-lg bg-zinc-50 p-4">
                  <div className="flex items-center gap-2 font-bold text-zinc-950">
                    {selectedAnswer === currentQuestion.correctAnswer ? (
                      <CheckCircle2 className="size-5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <XCircle className="size-5 text-red-600" aria-hidden="true" />
                    )}
                    Correct answer: {currentQuestion.correctAnswer}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">{currentQuestion.explanation}</p>
                </div>
              ) : null}

              <div className="mt-6 flex justify-between gap-2">
                <Button
                  variant="secondary"
                  disabled={index === 0}
                  onClick={() => {
                    setSubmitted(false);
                    setIndex((value) => value - 1);
                  }}
                >
                  Previous
                </Button>
                {!submitted ? (
                  <Button disabled={!selectedAnswer} onClick={() => setSubmitted(true)}>
                    Submit answer
                  </Button>
                ) : index === questions.length - 1 ? (
                  <Button onClick={() => setMode("result")}>See score</Button>
                ) : (
                  <Button
                    onClick={() => {
                      setSubmitted(false);
                      setIndex((value) => value + 1);
                    }}
                  >
                    Next question
                  </Button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </section>
      ) : (
        <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="text-center">
            <p className="text-sm font-semibold text-indigo-600">Final score</p>
            <h2 className="mt-2 text-5xl font-bold text-zinc-950">
              {score}/{questions.length}
            </h2>
            <Button className="mt-5" onClick={resetQuiz}>
              <RotateCcw aria-hidden="true" />
              Restart quiz
            </Button>
          </div>
          <div className="mt-8 grid gap-3">
            {questions.map((question, questionIndex) => (
              <div key={question.id} className="rounded-lg border border-zinc-200 p-4">
                <p className="text-sm font-bold text-zinc-950">
                  {questionIndex + 1}. {question.question}
                </p>
                <p className="mt-2 text-sm text-zinc-600">Your answer: {answers[question.id] || "Skipped"}</p>
                <p className="text-sm text-zinc-600">Correct answer: {question.correctAnswer}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
}
