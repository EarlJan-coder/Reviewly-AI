import { FlashcardDetailClient } from "@/components/flashcards/flashcard-detail-client";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function FlashcardDeckPage({ params }: PageProps) {
  const { id } = await params;
  return <FlashcardDetailClient deckId={id} />;
}
