export type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
    issues?: Array<{ path: string; message: string }>;
  };
};

export type User = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: "USER" | "ADMIN";
  plan: "FREE" | "STUDENT" | "PRO";
  createdAt: string;
  updatedAt: string;
};

export type Subject = {
  id: string;
  userId: string;
  name: string;
  description?: string | null;
  color?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DocumentStatus = "UPLOADED" | "PROCESSING" | "READY" | "FAILED";

export type DocumentRecord = {
  id: string;
  userId: string;
  subjectId?: string | null;
  originalFileName: string;
  storedFileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  status: DocumentStatus;
  extractedText?: string | null;
  pageCount?: number | null;
  errorMessage?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DocumentChunk = {
  id: string;
  documentId: string;
  userId: string;
  chunkIndex: number;
  content: string;
  tokenCount: number;
  createdAt: string;
};

export type Reviewer = {
  id: string;
  userId: string;
  documentId?: string | null;
  subjectId?: string | null;
  title: string;
  overview?: string | null;
  content?: string | null;
  keyConcepts: string[];
  importantTerms: string[];
  possibleQuestions: string[];
  status: "DRAFT" | "GENERATED" | "FAILED";
  createdAt: string;
  updatedAt: string;
};

export type QuizQuestion = {
  id: string;
  quizId: string;
  question: string;
  choices: string[];
  correctAnswer: string;
  explanation?: string | null;
  orderIndex: number;
  createdAt: string;
};

export type Quiz = {
  id: string;
  userId: string;
  documentId?: string | null;
  reviewerId?: string | null;
  title: string;
  description?: string | null;
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "IDENTIFICATION" | "MIXED";
  status: "DRAFT" | "GENERATED" | "FAILED";
  questions?: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
};

export type Flashcard = {
  id: string;
  deckId: string;
  front: string;
  back: string;
  difficulty: string;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
};

export type FlashcardDeck = {
  id: string;
  userId: string;
  documentId?: string | null;
  reviewerId?: string | null;
  title: string;
  description?: string | null;
  cards?: Flashcard[];
  createdAt: string;
  updatedAt: string;
};

export type ChatSession = {
  id: string;
  userId: string;
  documentId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type ChatMessage = {
  id: string;
  chatSessionId: string;
  userId: string;
  role: "USER" | "ASSISTANT" | "SYSTEM";
  content: string;
  createdAt: string;
};

export type UsageSummary = {
  monthStart: string;
  monthlyUsage: Record<string, { count: number; tokensUsed: number }>;
  logs: Array<{
    action: string;
    tokensUsed: number;
    createdAt: string;
  }>;
};

export type UsageLimits = {
  plan: User["plan"];
  limits: {
    uploads: number | null;
    reviewers: number | null;
    quizzes: number | null;
    flashcardDecks: number | null;
    chatMessages: number | null;
    maxFileSizeMb: number;
  };
};

export type DashboardStats = {
  totalDocuments: number;
  totalReviewers: number;
  totalQuizzes: number;
  totalFlashcardDecks: number;
  totalChatSessions: number;
  recentDocuments: DocumentRecord[];
  recentReviewers: Reviewer[];
  monthlyUsage: Record<string, { count: number; tokensUsed: number }>;
};

export type KeyTerm = {
  id: string;
  documentId: string;
  userId: string;
  term: string;
  definition: string;
  importance: string;
  relatedTopic?: string | null;
  createdAt: string;
};
