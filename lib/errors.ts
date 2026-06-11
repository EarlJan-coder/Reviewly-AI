export type ErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "LIMIT_EXCEEDED"
  | "INTERNAL_SERVER_ERROR";

export class ApiError extends Error {
  status: number;
  code: ErrorCode;

  constructor(message: string, status = 500, code: ErrorCode = "INTERNAL_SERVER_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export class BadRequestError extends ApiError {
  constructor(message = "Bad request", code: ErrorCode = "BAD_REQUEST") {
    super(message, 400, code);
  }
}

export class UnauthenticatedError extends ApiError {
  constructor(message = "Authentication required") {
    super(message, 401, "UNAUTHENTICATED");
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = "You do not have permission to access this resource") {
    super(message, 403, "FORBIDDEN");
  }
}

export class NotFoundError extends ApiError {
  constructor(message = "Resource not found") {
    super(message, 404, "NOT_FOUND");
  }
}

export class ConflictError extends ApiError {
  constructor(message = "Resource already exists") {
    super(message, 409, "CONFLICT");
  }
}

export class LimitExceededError extends ApiError {
  constructor(message = "Usage limit reached") {
    super(message, 403, "LIMIT_EXCEEDED");
  }
}
