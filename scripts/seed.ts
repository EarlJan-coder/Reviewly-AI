import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  chatMessages,
  chatSessions,
  documents,
  flashcardDecks,
  flashcards,
  notifications,
  quizQuestions,
  quizzes,
  reviewers,
  subjects,
  users
} from "@/db/schema";

async function main() {
  const passwordHash = await bcrypt.hash("demo-password", 12);

  await db
    .insert(users)
    .values({
      name: "Demo Student",
      email: "demo@reviewlyai.test",
      passwordHash,
      role: "USER",
      plan: "STUDENT"
    })
    .onConflictDoNothing({ target: users.email });

  const [demoUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, "demo@reviewlyai.test"))
    .limit(1);

  if (!demoUser) {
    throw new Error("Failed to create or load demo user");
  }

  const [subject] = await db
    .insert(subjects)
    .values({
      userId: demoUser.id,
      name: "Biology",
      description: "Sample subject for ReviewlyAI seed data.",
      color: "#22c55e"
    })
    .returning();

  const [document] = await db
    .insert(documents)
    .values({
      userId: demoUser.id,
      subjectId: subject.id,
      originalFileName: "cell-biology-notes.txt",
      storedFileName: "documents/demo-cell-biology-notes.txt",
      fileUrl: "/api/files/documents/demo-cell-biology-notes.txt",
      fileType: "TXT",
      fileSize: 512,
      status: "READY",
      extractedText: "Sample extracted text for seeded ReviewlyAI document.",
      pageCount: 1
    })
    .returning();

  const [reviewer] = await db
    .insert(reviewers)
    .values({
      userId: demoUser.id,
      documentId: document.id,
      subjectId: subject.id,
      title: "Generated Reviewer Placeholder",
      overview: "This is a seeded placeholder overview.",
      content: "This section will contain the generated reviewer.",
      keyConcepts: ["Cells", "Organelles"],
      importantTerms: ["Mitochondria", "Nucleus"],
      possibleQuestions: ["What is the function of the nucleus?"],
      status: "GENERATED"
    })
    .returning();

  const [quiz] = await db
    .insert(quizzes)
    .values({
      userId: demoUser.id,
      documentId: document.id,
      reviewerId: reviewer.id,
      title: "Cell Biology Placeholder Quiz",
      description: "Seeded placeholder quiz.",
      type: "MULTIPLE_CHOICE",
      status: "GENERATED"
    })
    .returning();

  await db.insert(quizQuestions).values([
    {
      quizId: quiz.id,
      question: "What is the main topic of this material?",
      choices: ["Cell biology", "Geometry", "Literature", "Economics"],
      correctAnswer: "Cell biology",
      explanation: "This is seeded placeholder data.",
      orderIndex: 0
    },
    {
      quizId: quiz.id,
      question: "Which organelle is known as the powerhouse of the cell?",
      choices: ["Mitochondria", "Nucleus", "Ribosome", "Golgi apparatus"],
      correctAnswer: "Mitochondria",
      explanation: "This is seeded placeholder data.",
      orderIndex: 1
    }
  ]);

  const [deck] = await db
    .insert(flashcardDecks)
    .values({
      userId: demoUser.id,
      documentId: document.id,
      reviewerId: reviewer.id,
      title: "Cell Biology Flashcards",
      description: "Seeded placeholder flashcard deck."
    })
    .returning();

  await db.insert(flashcards).values([
    {
      deckId: deck.id,
      front: "Mitochondria",
      back: "The organelle commonly described as the powerhouse of the cell.",
      difficulty: "EASY",
      orderIndex: 0
    },
    {
      deckId: deck.id,
      front: "Nucleus",
      back: "The organelle that contains genetic material.",
      difficulty: "MEDIUM",
      orderIndex: 1
    }
  ]);

  const [session] = await db
    .insert(chatSessions)
    .values({
      userId: demoUser.id,
      documentId: document.id,
      title: "Cell Biology Chat"
    })
    .returning();

  await db.insert(chatMessages).values([
    {
      chatSessionId: session.id,
      userId: demoUser.id,
      role: "USER",
      content: "What should I review first?"
    },
    {
      chatSessionId: session.id,
      userId: demoUser.id,
      role: "ASSISTANT",
      content:
        "AI chat is not integrated yet. This message was saved successfully and will be processed by the LLM service in a future update."
    }
  ]);

  await db.insert(notifications).values({
    userId: demoUser.id,
    title: "Welcome to ReviewlyAI",
    message: "This is sample seed data for local development.",
    type: "INFO"
  });

  console.log("Seed complete. Demo login: demo@reviewlyai.test / demo-password");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
