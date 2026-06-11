import {
  PricingSection as InteractivePricingSection,
  type PricingPlan
} from "@/components/ui/pricing";

const plans: PricingPlan[] = [
  {
    name: "Free",
    price: "0",
    yearlyPrice: "0",
    period: "month",
    features: [
      "3 study uploads per month",
      "Basic reviewer generation",
      "Limited quiz generation",
      "Basic flashcards",
      "Community support"
    ],
    description: "Start generating simple study materials for lighter review sessions.",
    buttonText: "Start Free Trial",
    href: "/signup"
  },
  {
    name: "Student",
    price: "8",
    yearlyPrice: "6",
    period: "month",
    features: [
      "More monthly uploads",
      "Full reviewer generation",
      "Quizzes, flashcards, and key terms",
      "AI chat grounded in your files",
      "Export reviewers to PDF"
    ],
    description: "The best fit for regular exam prep and weekly coursework.",
    buttonText: "Get Started",
    href: "#pricing",
    isPopular: true
  },
  {
    name: "Pro",
    price: "16",
    yearlyPrice: "13",
    period: "month",
    features: [
      "Higher study limits",
      "Longer document processing",
      "Advanced AI generation",
      "Priority processing",
      "Unlimited saved reviewers"
    ],
    description: "For heavier study workflows, thesis prep, and advanced review sets.",
    buttonText: "Contact Sales",
    href: "#contact"
  }
];

export function PricingSection() {
  return (
    <InteractivePricingSection
      id="pricing"
      plans={plans}
      title="Start free. Upgrade when exams get serious."
      description="Choose a ReviewlyAI plan for your study workload. Switch to annual billing for lower monthly pricing."
    />
  );
}
