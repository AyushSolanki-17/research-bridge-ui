import "server-only";
import { env } from "./env";
import { whyRefused } from "./gate";

const PASSED_BACK = ["content-type", "x-request-id", "retry-after"];

/** Passes each request of the browser to the Python server, after the checks in `gate.ts`. */
export async function forward(request: Request): Promise<Response> {
  const host = request.headers.get("host") ?? "";
  const refusal = whyRefused(request.method, host, request.headers.get("origin"));
  if (refusal) return Response.json({ detail: refusal }, { status: 403 });

  const { pathname, search } = new URL(request.url);
  const type = request.headers.get("content-type");
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  try {
    const answer = await fetch(`${env.API_URL}${pathname}${search}`, {
      method: request.method,
      headers: type ? { "content-type": type } : {},
      body: hasBody ? await request.arrayBuffer() : null,
      cache: "no-store",
      signal: request.signal,
    });
    return new Response(answer.body, { status: answer.status, headers: passedBack(answer) });
  } catch {
    // The browser says this in its own words. See `readError` in `core/api/request.ts`.
    const detail =
      "The server cannot be reached. Start it with `make start` in research-bridge-ai.";
    return Response.json({ detail, code: "server_unreachable" }, { status: 502 });
  }
}

function passedBack(answer: Response): Headers {
  const headers = new Headers({ "x-content-type-options": "nosniff" });
  for (const name of PASSED_BACK) {
    const value = answer.headers.get(name);
    if (value) headers.set(name, value);
  }
  return headers;
}
