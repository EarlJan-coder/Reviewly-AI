import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReviewlyAI - AI reviewer generator for students",
  description:
    "Upload study materials and generate reviewers, summaries, quizzes, flashcards, key terms, and document-based AI answers."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
