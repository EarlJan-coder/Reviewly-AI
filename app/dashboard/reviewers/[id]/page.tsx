import { ReviewerDetailClient } from "@/components/reviewers/reviewer-detail-client";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ReviewerDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <ReviewerDetailClient reviewerId={id} />;
}
