import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ApiError } from "@/lib/errors";

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json(
    {
      success: true,
      data
    },
    { status }
  );
}

export function errorResponse(message: string, status = 500, code = "INTERNAL_SERVER_ERROR") {
  return NextResponse.json(
    {
      success: false,
      error: {
        message,
        code
      }
    },
    { status }
  );
}

export function validationErrorResponse(error: ZodError) {
  return NextResponse.json(
    {
      success: false,
      error: {
        message: "Validation failed",
        code: "VALIDATION_ERROR",
        issues: error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message
        }))
      }
    },
    { status: 400 }
  );
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return validationErrorResponse(error);
  }

  if (error instanceof ApiError) {
    return errorResponse(error.message, error.status, error.code);
  }

  console.error(error);

  const isProduction = process.env.NODE_ENV === "production";

  return errorResponse(
    isProduction ? "Internal server error" : error instanceof Error ? error.message : "Unknown error",
    500,
    "INTERNAL_SERVER_ERROR"
  );
}
