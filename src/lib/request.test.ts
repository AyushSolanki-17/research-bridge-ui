import { afterEach, expect, test, vi } from "vitest";
import { request } from "./request";

afterEach(() => vi.unstubAllGlobals());

test("sends a change as JSON and returns the answer", async () => {
  const fetch = vi.fn(async () => Response.json({ id: "1" }));
  vi.stubGlobal("fetch", fetch);

  expect(await request("/notes", { method: "POST", body: { title: "A" } })).toEqual({ id: "1" });

  expect(fetch).toHaveBeenCalledWith("/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: '{"title":"A"}',
  });
});

test("passes on the server's message, status and request ID", async () => {
  const headers = { "X-Request-ID": "abc" };
  vi.stubGlobal("fetch", async () =>
    Response.json({ detail: "Paper 7 is closed." }, { status: 409, headers }),
  );

  await expect(request("/notes")).rejects.toMatchObject({
    message: "Paper 7 is closed.",
    status: 409,
    requestId: "abc",
  });
});

test("explains an answer that is not from our server", async () => {
  vi.stubGlobal("fetch", async () => new Response("<html>", { status: 502 }));
  await expect(request("/notes")).rejects.toThrow("The server has a problem (502).");
});

test("explains that the server cannot be reached", async () => {
  vi.stubGlobal("fetch", async () => {
    throw new TypeError("Failed to fetch");
  });
  await expect(request("/notes")).rejects.toThrow("The server cannot be reached.");
});
