/** The only function that calls the server. Every area's `api.ts` uses it. */

/** The server refused, failed or did not answer. The message can be shown to a person. */
export class RequestError extends Error {
  /** The HTTP status, or 0 when nothing answered. */
  readonly status: number;
  /** Finds every log line of this request on the server. Empty when the server did not answer. */
  readonly requestId: string;

  constructor(message: string, status: number, requestId: string) {
    super(message);
    this.name = "RequestError";
    this.status = status;
    this.requestId = requestId;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: object;
  signal?: AbortSignal;
};

/** Returns the server's answer. Throws RequestError, or an AbortError when it was cancelled. */
export async function request<Answer>(
  path: string,
  { method = "GET", body, signal }: RequestOptions = {},
): Promise<Answer> {
  const response = await send(path, {
    method,
    ...(signal && { signal }),
    ...(body && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  if (!response.ok) throw await readError(response);
  return response.json();
}

async function send(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`/api${path}`, init);
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new RequestError(
      "The server cannot be reached. Start it with `make workspace` in research-bridge-ai, then try again.",
      0,
      "",
    );
  }
}

async function readError(response: Response): Promise<RequestError> {
  const requestId = response.headers.get("X-Request-ID") ?? "";
  const answer: unknown = await response.json().catch(() => null); // not JSON: not our server
  const detail =
    typeof answer === "object" && answer !== null && "detail" in answer ? answer.detail : null;
  const message =
    typeof detail === "string" ? detail : `The server has a problem (${response.status}).`;
  return new RequestError(message, response.status, requestId);
}
