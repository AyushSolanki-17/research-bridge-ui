import { afterEach, expect, test, vi } from "vitest";
import { forward } from "./forward";

afterEach(() => vi.unstubAllGlobals());

function fromBrowser(path: string, init: RequestInit & { headers?: Record<string, string> } = {}) {
  const headers = { host: "localhost:3000", ...init.headers };
  const request = new Request(`http://localhost:3000${path}`, init);
  // A browser sets these itself, and `Request` does not let a program set them.
  vi.spyOn(request.headers, "get").mockImplementation(
    (name) => new Map(Object.entries(headers)).get(name) ?? null,
  );
  return request;
}

function pythonServer(answer: () => Response) {
  const fetch = vi.fn(async (_address: string, _init?: RequestInit) => answer());
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

test("passes back the status, the request ID and how long to wait, and nothing else", async () => {
  const headers = { "Retry-After": "30", "X-Request-ID": "abc", "Set-Cookie": "a=1", Server: "x" };
  pythonServer(() => Response.json({ detail: "Wait." }, { status: 429, headers }));

  const answer = await forward(fromBrowser("/api/home"));

  expect(answer.status).toBe(429);
  expect(Object.fromEntries(answer.headers)).toEqual({
    "content-type": "application/json",
    "retry-after": "30",
    "x-content-type-options": "nosniff",
    "x-request-id": "abc",
  });
});

test("an address with two slashes cannot reach another computer", async () => {
  const fetch = pythonServer(() => Response.json({}));
  await forward(fromBrowser("//evil.example/api"));
  expect(new URL(String(fetch.mock.calls[0]?.[0])).host).toBe("127.0.0.1:8000");
});

test("a change from another website never reaches the server", async () => {
  const fetch = pythonServer(() => Response.json({}));
  const headers = { origin: "https://evil.example" };
  const answer = await forward(fromBrowser("/api/projects", { method: "POST", headers }));
  expect(answer.status).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});

test("a server that is off has its own code", async () => {
  pythonServer(() => {
    throw new TypeError("fetch failed");
  });
  const answer = await forward(fromBrowser("/api/home"));
  expect(answer.status).toBe(502);
  expect(await answer.json()).toMatchObject({ code: "server_unreachable" });
});
