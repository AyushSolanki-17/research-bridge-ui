import { vi } from "vitest";

type Answer = object | ((body: unknown) => object | Promise<object>);

/** Answers with this status and the server's error format. */
export function refusal(status: number, detail: string): Response {
  return Response.json({ detail }, { status, headers: { "X-Request-ID": "request-1" } });
}

/**
 * Replaces the server. Each key is a method and an address, such as "GET /api/projects". An
 * address without an answer fails the request. Returns the changes that the app sent, in order.
 */
export function fakeServer(answers: Record<string, Answer>) {
  const changes: { request: string; body: unknown }[] = [];
  vi.stubGlobal("fetch", async (path: string, init: RequestInit = {}) => {
    const method = init.method ?? "GET";
    const request = `${method} ${path}`;
    const body: unknown = init.body ? JSON.parse(String(init.body)) : undefined;
    if (method !== "GET") changes.push({ request, body });
    const answer = answers[request];
    if (!answer) return refusal(404, `The test has no answer for ${request}.`);
    const content = typeof answer === "function" ? await answer(body) : answer;
    // A Response can be read only once.
    return content instanceof Response ? content.clone() : Response.json(content);
  });
  return changes;
}
