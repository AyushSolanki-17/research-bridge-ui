import { whyRefused } from "@/lib/gate";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";
const PASSED_BACK = ["content-type", "x-request-id"];

/** Passes each request of the browser to the Python API, after the checks in `gate.ts`. */
async function forward(request: Request): Promise<Response> {
  const host = request.headers.get("host") ?? "";
  const refusal = whyRefused(request.method, host, request.headers.get("origin"));
  if (refusal) return Response.json({ detail: refusal }, { status: 403 });

  const { pathname, search } = new URL(request.url);
  const type = request.headers.get("content-type");
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  try {
    const answer = await fetch(`${API_URL}${pathname}${search}`, {
      method: request.method,
      headers: type ? { "content-type": type } : {},
      body: hasBody ? await request.arrayBuffer() : null,
      cache: "no-store",
      signal: request.signal,
    });
    const headers = new Headers();
    for (const name of PASSED_BACK) {
      const value = answer.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(answer.body, { status: answer.status, headers });
  } catch {
    const detail =
      "The API cannot be reached. Start it with `make workspace` in research-bridge-ai.";
    return Response.json({ detail }, { status: 502 });
  }
}

export { forward as DELETE, forward as GET, forward as PATCH, forward as POST };
