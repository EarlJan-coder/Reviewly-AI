import { relations } from "drizzle-orm";
import {
  chatMessages,
  chatSessions,
  documentChunks,
  documentKeyTerms,
  documents,
  flashcardDecks,
  flashcards,
  notifications,
  quizQuestions,
  quizzes,
  reviewers,
  subjects,
  subscriptions,
  usageLogs,
  users
} from "@/db/schema";

export const usersRelations = relations(users, ({ many }) => ({
  subjects: many(subjects),
  documents: many(documents),
  documentChunks: many(documentChunks),
  documentKeyTerms: many(documentKeyTerms),
  reviewers: many(reviewers),
  quizzes: many(quizzes),
  flashcardDecks: many(flashcardDecks),
  chatSessions: many(chatSessions),
  chatMessages: many(chatMessages),
  usageLogs: many(usageLogs),
  subscriptions: many(subscriptions),
  notifications: many(notifications)
}));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  user: one(users, {
    fields: [subjects.userId],
    references: [users.id]
  }),
  documents: many(documents),
  reviewers: many(reviewers)
}));

export const documentsRelations = relations(documents, ({ one, many }) => ({
  user: one(users, {
    fields: [documents.userId],
    references: [users.id]
  }),
  subject: one(subjects, {
    fields: [documents.subjectId],
    references: [subjects.id]
  }),
  chunks: many(documentChunks),
  reviewers: many(reviewers),
  quizzes: many(quizzes),
  flashcardDecks: many(flashcardDecks),
  chatSessions: many(chatSessions)
}));

export const documentChunksRelations = relations(documentChunks, ({ one }) => ({
  document: one(documents, {
    fields: [documentChunks.documentId],
    references: [documents.id]
  }),
  user: one(users, {
    fields: [documentChunks.userId],
    references: [users.id]
  })
}));

export const documentKeyTermsRelations = relations(documentKeyTerms, ({ one }) => ({
  document: one(documents, {
    fields: [documentKeyTerms.documentId],
    references: [documents.id]
  }),
  user: one(users, {
    fields: [documentKeyTerms.userId],
    references: [users.id]
  })
}));

export const reviewersRelations = relations(reviewers, ({ one, many }) => ({
  user: one(users, {
    fields: [reviewers.userId],
    references: [users.id]
  }),
  document: one(documents, {
    fields: [reviewers.documentId],
    references: [documents.id]
  }),
  subject: one(subjects, {
    fields: [reviewers.subjectId],
    references: [subjects.id]
  }),
  quizzes: many(quizzes),
  flashcardDecks: many(flashcardDecks)
}));

export const quizzesRelations = relations(quizzes, ({ one, many }) => ({
  user: one(users, {
    fields: [quizzes.userId],
    references: [users.id]
  }),
  document: one(documents, {
    fields: [quizzes.documentId],
    references: [documents.id]
  }),
  reviewer: one(reviewers, {
    fields: [quizzes.reviewerId],
    references: [reviewers.id]
  }),
  questions: many(quizQuestions)
}));

export const quizQuestionsRelations = relations(quizQuestions, ({ one }) => ({
  quiz: one(quizzes, {
    fields: [quizQuestions.quizId],
    references: [quizzes.id]
  })
}));

export const flashcardDecksRelations = relations(
  flashcardDecks,
  ({ one, many }) => ({
    user: one(users, {
      fields: [flashcardDecks.userId],
      references: [users.id]
    }),
    document: one(documents, {
      fields: [flashcardDecks.documentId],
      references: [documents.id]
    }),
    reviewer: one(reviewers, {
      fields: [flashcardDecks.reviewerId],
      references: [reviewers.id]
    }),
    cards: many(flashcards)
  })
);

export const flashcardsRelations = relations(flashcards, ({ one }) => ({
  deck: one(flashcardDecks, {
    fields: [flashcards.deckId],
    references: [flashcardDecks.id]
  })
}));

export const chatSessionsRelations = relations(chatSessions, ({ one, many }) => ({
  user: one(users, {
    fields: [chatSessions.userId],
    references: [users.id]
  }),
  document: one(documents, {
    fields: [chatSessions.documentId],
    references: [documents.id]
  }),
  messages: many(chatMessages)
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  session: one(chatSessions, {
    fields: [chatMessages.chatSessionId],
    references: [chatSessions.id]
  }),
  user: one(users, {
    fields: [chatMessages.userId],
    references: [users.id]
  })
}));

export const usageLogsRelations = relations(usageLogs, ({ one }) => ({
  user: one(users, {
    fields: [usageLogs.userId],
    references: [users.id]
  })
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id]
  })
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id]
  })
}));
