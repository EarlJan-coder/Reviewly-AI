"use client";

import { Quote } from "lucide-react";
import { SectionHeader } from "./section-header";

const testimonials = [
  {
    name: "BSIT Student",
    role: "College Reviewer",
    quote:
      "ReviewlyAI helped me turn long lecture slides into clean reviewers before exams."
  },
  {
    name: "Board Exam Reviewee",
    role: "Self-paced Learner",
    quote:
      "The flashcards and quizzes made my review sessions easier to organize."
  },
  {
    name: "Working Student",
    role: "Night Reviewer",
    quote:
      "I can upload my materials and quickly get summaries when I do not have time to rewrite notes."
  },
  {
    name: "Teacher",
    role: "Class Reviewer Creator",
    quote:
      "It is useful for preparing quick review materials from existing lessons."
  }
];

export function TestimonialMarquee() {
  const repeated = [...testimonials, ...testimonials];

  return (
    <section className="overflow-hidden bg-zinc-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader title="What students could say about ReviewlyAI." />
      </div>

      <div className="mask-fade-x mt-12 overflow-hidden">
        <div className="marquee-track flex w-max gap-4 px-4">
          {repeated.map((testimonial, index) => (
            <article
              key={`${testimonial.name}-${index}`}
              className="w-[310px] rounded-lg border border-zinc-200 bg-white p-5 shadow-sm sm:w-[380px]"
            >
              <Quote className="size-6 text-indigo-500" aria-hidden="true" />
              <p className="mt-5 min-h-24 text-base font-medium leading-7 text-zinc-800">
                &quot;{testimonial.quote}&quot;
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-zinc-950 text-sm font-bold text-white">
                  {testimonial.name.slice(0, 2)}
                </span>
                <span>
                  <span className="block text-sm font-bold text-zinc-950">
                    {testimonial.name}
                  </span>
                  <span className="block text-sm text-zinc-500">
                    {testimonial.role}
                  </span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
