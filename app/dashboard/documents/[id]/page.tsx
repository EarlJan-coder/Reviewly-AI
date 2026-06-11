import { DocumentDetailClient } from "@/components/documents/document-detail-client";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function DocumentDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <DocumentDetailClient documentId={id} />;
}
