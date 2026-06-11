export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type ApiFailure = {
  success: false;
  error: {
    message: string;
    code: string;
    issues?: Array<{
      path: string;
      message: string;
    }>;
  };
};

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export type UsageAction =
  | "DOCUMENT_UPLOAD"
  | "DOCUMENT_PROCESS"
  | "REVIEWER_CREATE"
  | "QUIZ_CREATE"
  | "FLASHCARD_DECK_CREATE"
  | "CHAT_MESSAGE";
