/** The only function that calls the server. Every feature's `api.ts` uses it. */

import { z } from "zod";
import { ApiError, kindOfStatus } from "@/core/errors/ApiError";

type RequestOptions<Schema extends z.ZodType> = {
  /** Checks the answer. What does not fit never reaches a screen. */
  schema: Schema;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: object;
  signal?: AbortSignal | undefined;
};

/** Builds a path and encodes every value in it, so that no ID can change the address. */
export function apiPath(parts: TemplateStringsArray, ...values: (string | number)[]): string {
  return String.raw({ raw: parts }, ...values.map((value) => encodeURIComponent(value)));
}

/** Returns the checked answer. Throws ApiError, or an AbortError when it was cancelled. */
export async function request<Schema extends z.ZodType>(
  path: string,
  { schema, method = "GET", body, signal }: RequestOptions<Schema>,
): Promise<z.output<Schema>> {
  const response = await send(path, {
    method,
    ...(signal && { signal }),
    ...(body && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  if (!response.ok) throw await readError(response, method);
  return checkAnswer(schema, await readJson(response), requestIdOf(response));
}

async function send(path: string, init: RequestInit & { method: string }): Promise<Response> {
  try {
    return await fetch(`/api${path}`, init);
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw unreachable(init.method);
  }
}

function unreachable(method: string): ApiError {
  const advice =
    method === "GET"
      ? "Check that it is running."
      : "Check whether your change was saved before you try again.";
  return new ApiError("unreachable", `The server cannot be reached. ${advice}`);
}

/** Null when the answer is not JSON, so it did not come from our server. */
function readJson(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

function requestIdOf(response: Response): string {
  return response.headers.get("X-Request-ID") ?? "";
}

function checkAnswer<Schema extends z.ZodType>(
  schema: Schema,
  answer: unknown,
  requestId: string,
): z.output<Schema> {
  const checked = schema.safeParse(answer);
  if (checked.success) return checked.data;
  // Only the place, because the value can be private.
  const place = checked.error.issues[0]?.path.join(".") || "the whole answer";
  const message = `The server sent something this app does not understand (${place}). The two may have different versions.`;
  throw new ApiError("ourFault", message, { requestId });
}

const errorSchema = z.object({
  detail: z.string().optional().catch(undefined),
  code: z.string().optional().catch(undefined),
  errors: z
    .array(z.object({ field: z.string(), message: z.string() }))
    .optional()
    .catch(undefined),
});

/** The code that `server/forward.ts` uses when the Python server does not answer it. */
const SERVER_OFF = "server_unreachable";

async function readError(response: Response, method: string): Promise<ApiError> {
  const { detail, code, errors } = errorSchema.catch({}).parse(await readJson(response));
  if (code === SERVER_OFF) return unreachable(method);
  const seconds = Number(response.headers.get("Retry-After"));
  return new ApiError(
    kindOfStatus(response.status),
    detail ?? "The server could not finish this. Try again in a moment.",
    {
      code,
      requestId: requestIdOf(response),
      fields: errors,
      retryAfter: seconds > 0 ? seconds : undefined,
    },
  );
}
