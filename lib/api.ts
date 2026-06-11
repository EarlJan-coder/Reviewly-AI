import type { z } from "zod";
import { BadRequestError } from "@/lib/errors";

export async function parseJsonBody<TSchema extends z.ZodType>(request: Request, schema: TSchema) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new BadRequestError("Request body must be valid JSON");
  }

  return schema.parse(body) as z.infer<TSchema>;
}

export async function parseRouteParams<TParams>(params: TParams | Promise<TParams>) {
  return await params;
}

export function getSearchParams(request: Request) {
  return new URL(request.url).searchParams;
}
