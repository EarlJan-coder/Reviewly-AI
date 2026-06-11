import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["USER", "ADMIN"]);
export const userPlanEnum = pgEnum("user_plan", ["FREE", "STUDENT", "PRO"]);
export const documentStatusEnum = pgEnum("document_status", [
  "UPLOADED",
  "PROCESSING",
  "READY",
  "FAILED"
]);
export const reviewerStatusEnum = pgEnum("reviewer_status", [
  "DRAFT",
  "GENERATED",
  "FAILED"
]);
export const quizTypeEnum = pgEnum("quiz_type", [
  "MULTIPLE_CHOICE",
  "TRUE_FALSE",
  "IDENTIFICATION",
  "MIXED"
]);
export const quizStatusEnum = pgEnum("quiz_status", [
  "DRAFT",
  "GENERATED",
  "FAILED"
]);
export const chatRoleEnum = pgEnum("chat_role", [
  "USER",
  "ASSISTANT",
  "SYSTEM"
]);
export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "ACTIVE",
  "INACTIVE",
  "CANCELED",
  "PAST_DUE"
]);
export const notificationTypeEnum = pgEnum("notification_type", [
  "INFO",
  "SUCCESS",
  "WARNING",
  "ERROR"
]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date())
};

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    passwordHash: text("password_hash"),
    image: text("image"),
    role: userRoleEnum("role").default("USER").notNull(),
    plan: userPlanEnum("plan").default("FREE").notNull(),
    ...timestamps
  },
  (table) => [uniqueIndex("users_email_idx").on(table.email)]
);

export const subjects = pgTable(
  "subjects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 160 }).notNull(),
    description: text("description"),
    color: varchar("color", { length: 32 }),
    ...timestamps
  },
  (table) => [index("subjects_user_id_idx").on(table.userId)]
);

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id").references(() => subjects.id, {
      onDelete: "set null"
    }),
    originalFileName: varchar("original_file_name", { length: 512 }).notNull(),
    storedFileName: varchar("stored_file_name", { length: 512 }).notNull(),
    fileUrl: text("file_url").notNull(),
    fileType: varchar("file_type", { length: 16 }).notNull(),
    fileSize: integer("file_size").notNull(),
    status: documentStatusEnum("status").default("UPLOADED").notNull(),
    extractedText: text("extracted_text"),
    pageCount: integer("page_count"),
    errorMessage: text("error_message"),
    ...timestamps
  },
  (table) => [
    index("documents_user_id_idx").on(table.userId),
    index("documents_subject_id_idx").on(table.subjectId)
  ]
);

export const documentChunks = pgTable(
  "document_chunks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    documentId: uuid("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    chunkIndex: integer("chunk_index").notNull(),
    content: text("content").notNull(),
    tokenCount: integer("token_count").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  (table) => [
    index("document_chunks_document_id_idx").on(table.documentId),
    index("document_chunks_user_id_idx").on(table.userId)
  ]
);

export const documentKeyTerms = pgTable(
  "document_key_terms",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    documentId: uuid("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    term: varchar("term", { length: 255 }).notNull(),
    definition: text("definition").notNull(),
    importance: varchar("importance", { length: 32 }).default("HIGH").notNull(),
    relatedTopic: varchar("related_topic", { length: 255 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  (table) => [
    index("document_key_terms_document_id_idx").on(table.documentId),
    index("document_key_terms_user_id_idx").on(table.userId)
  ]
);

export const reviewers = pgTable(
  "reviewers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    documentId: uuid("document_id").references(() => documents.id, {
      onDelete: "cascade"
    }),
    subjectId: uuid("subject_id").references(() => subjects.id, {
      onDelete: "set null"
    }),
    title: varchar("title", { length: 255 }).notNull(),
    overview: text("overview"),
    content: text("content"),
    keyConcepts: jsonb("key_concepts")
      .$type<string[]>()
      .default(sql`'[]'::jsonb`)
      .notNull(),
    importantTerms: jsonb("important_terms")
      .$type<string[]>()
      .default(sql`'[]'::jsonb`)
      .notNull(),
    possibleQuestions: jsonb("possible_questions")
      .$type<string[]>()
      .default(sql`'[]'::jsonb`)
      .notNull(),
    status: reviewerStatusEnum("status").default("DRAFT").notNull(),
    ...timestamps
  },
  (table) => [
    index("reviewers_user_id_idx").on(table.userId),
    index("reviewers_document_id_idx").on(table.documentId),
    index("reviewers_subject_id_idx").on(table.subjectId)
  ]
);

export const quizzes = pgTable(
  "quizzes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    documentId: uuid("document_id").references(() => documents.id, {
      onDelete: "cascade"
    }),
    reviewerId: uuid("reviewer_id").references(() => reviewers.id, {
      onDelete: "cascade"
    }),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    type: quizTypeEnum("type").default("MIXED").notNull(),
    status: quizStatusEnum("status").default("DRAFT").notNull(),
    ...timestamps
  },
  (table) => [
    index("quizzes_user_id_idx").on(table.userId),
    index("quizzes_document_id_idx").on(table.documentId),
    index("quizzes_reviewer_id_idx").on(table.reviewerId)
  ]
);

export const quizQuestions = pgTable(
  "quiz_questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    question: text("question").notNull(),
    choices: jsonb("choices").$type<string[]>().notNull(),
    correctAnswer: text("correct_answer").notNull(),
    explanation: text("explanation"),
    orderIndex: integer("order_index").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  (table) => [index("quiz_questions_quiz_id_idx").on(table.quizId)]
);

export const flashcardDecks = pgTable(
  "flashcard_decks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    documentId: uuid("document_id").references(() => documents.id, {
      onDelete: "cascade"
    }),
    reviewerId: uuid("reviewer_id").references(() => reviewers.id, {
      onDelete: "cascade"
    }),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    ...timestamps
  },
  (table) => [
    index("flashcard_decks_user_id_idx").on(table.userId),
    index("flashcard_decks_document_id_idx").on(table.documentId),
    index("flashcard_decks_reviewer_id_idx").on(table.reviewerId)
  ]
);

export const flashcards = pgTable(
  "flashcards",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    deckId: uuid("deck_id")
      .notNull()
      .references(() => flashcardDecks.id, { onDelete: "cascade" }),
    front: text("front").notNull(),
    back: text("back").notNull(),
    difficulty: varchar("difficulty", { length: 32 }).default("MEDIUM").notNull(),
    orderIndex: integer("order_index").default(0).notNull(),
    ...timestamps
  },
  (table) => [index("flashcards_deck_id_idx").on(table.deckId)]
);

export const chatSessions = pgTable(
  "chat_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    documentId: uuid("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    ...timestamps
  },
  (table) => [
    index("chat_sessions_user_id_idx").on(table.userId),
    index("chat_sessions_document_id_idx").on(table.documentId)
  ]
);

export const chatMessages = pgTable(
  "chat_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    chatSessionId: uuid("chat_session_id")
      .notNull()
      .references(() => chatSessions.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: chatRoleEnum("role").notNull(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  (table) => [
    index("chat_messages_session_id_idx").on(table.chatSessionId),
    index("chat_messages_user_id_idx").on(table.userId)
  ]
);

export const usageLogs = pgTable(
  "usage_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    action: varchar("action", { length: 64 }).notNull(),
    resourceId: uuid("resource_id"),
    resourceType: varchar("resource_type", { length: 64 }),
    tokensUsed: integer("tokens_used").default(0).notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown> | null>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  (table) => [
    index("usage_logs_user_id_idx").on(table.userId),
    index("usage_logs_action_idx").on(table.action),
    index("usage_logs_created_at_idx").on(table.createdAt)
  ]
);

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    plan: userPlanEnum("plan").default("FREE").notNull(),
    status: subscriptionStatusEnum("status").default("INACTIVE").notNull(),
    provider: varchar("provider", { length: 64 }),
    providerCustomerId: varchar("provider_customer_id", { length: 255 }),
    providerSubscriptionId: varchar("provider_subscription_id", { length: 255 }),
    currentPeriodStart: timestamp("current_period_start", {
      withTimezone: true
    }),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
    ...timestamps
  },
  (table) => [index("subscriptions_user_id_idx").on(table.userId)]
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message").notNull(),
    type: notificationTypeEnum("type").default("INFO").notNull(),
    isRead: boolean("is_read").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  (table) => [index("notifications_user_id_idx").on(table.userId)]
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type UserRole = (typeof userRoleEnum.enumValues)[number];
export type UserPlan = (typeof userPlanEnum.enumValues)[number];
export type DocumentStatus = (typeof documentStatusEnum.enumValues)[number];
export type ReviewerStatus = (typeof reviewerStatusEnum.enumValues)[number];
export type QuizType = (typeof quizTypeEnum.enumValues)[number];
export type QuizStatus = (typeof quizStatusEnum.enumValues)[number];
export type ChatRole = (typeof chatRoleEnum.enumValues)[number];
export type SubscriptionStatus =
  (typeof subscriptionStatusEnum.enumValues)[number];
export type NotificationType = (typeof notificationTypeEnum.enumValues)[number];
