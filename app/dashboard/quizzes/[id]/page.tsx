import { QuizDetailClient } from "@/components/quizzes/quiz-detail-client";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function QuizDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <QuizDetailClient quizId={id} />;
}
