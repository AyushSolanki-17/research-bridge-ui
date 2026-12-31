import { afterEach, describe, expect, test, vi } from "vitest";
import { z } from "zod";
import { apiPath, request } from "./request";

afterEach(() => vi.unstubAllGlobals());

const schema = z.object({ id: z.string() });

function answerWith(response: () => Response) {
  const fetch = vi.fn(async () => response());
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

test("sends a change as JSON and returns the checked answer", async () => {
  const fetch = answerWith(() => Response.json({ id: "1", added_later: true }));

  const answer = await request("/notes", { schema, method: "POST", body: { title: "A" } });

  expect(answer).toEqual({ id: "1" });
  expect(fetch).toHaveBeenCalledWith("/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: '{"title":"A"}',
  });
});

test("an answer of the wrong shape is refused, and names the place but not the value", async () => {
  answerWith(() => Response.json({ id: 7 }, { headers: { "X-Request-ID": "abc" } }));

  const refused = request("/notes", { schema });

  await expect(refused).rejects.toMatchObject({ kind: "ourFault", requestId: "abc" });
  await expect(refused).rejects.toThrow("(id)");
});

test("a value cannot change the address", () => {
  expect(apiPath`/tickets/${"../projects/p1?x=1"}/move`).toBe(
    "/tickets/..%2Fprojects%2Fp1%3Fx%3D1/move",
  );
});

describe("a refusal", () => {
  test("keeps the server's sentence, code, fields and request ID", async () => {
    const errors = [{ field: "title", code: "too_long", message: "Use fewer words." }];
    const headers = { "X-Request-ID": "abc" };
    answerWith(() =>
      Response.json({ detail: "Check it.", code: "wrong", errors }, { status: 422, headers }),
    );

    await expect(request("/notes", { schema })).rejects.toMatchObject({
      kind: "invalid",
      message: "Check it.",
      code: "wrong",
      requestId: "abc",
      fields: [{ field: "title", message: "Use fewer words." }],
    });
  });

  test.each([
    [401, "signedOut"],
    [403, "notAllowed"],
    [404, "notFound"],
    [409, "conflict"],
    [413, "tooLarge"],
    [429, "tooMany"],
    [500, "ourFault"],
    [503, "unavailable"],
    [504, "outsideService"],
    [418, "ourFault"],
  ])("with status %i is of kind %s", async (status, kind) => {
    answerWith(() => Response.json({ detail: "No." }, { status }));
    await expect(request("/notes", { schema })).rejects.toMatchObject({ kind });
  });

  test("says how long to wait", async () => {
    answerWith(() => Response.json({}, { status: 429, headers: { "Retry-After": "42" } }));
    await expect(request("/notes", { schema })).rejects.toMatchObject({ retryAfter: 42 });
  });

  test("that is not from our server still gives a sentence without a number", async () => {
    answerWith(() => new Response("<html>", { status: 500 }));
    await expect(request("/notes", { schema })).rejects.toThrow("could not finish this");
  });
});

describe("when the server is off", () => {
  test("a read says so", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("Failed to fetch");
    });
    await expect(request("/notes", { schema })).rejects.toMatchObject({ kind: "unreachable" });
  });

  test("a change does not claim that nothing was saved", async () => {
    answerWith(() => Response.json({ code: "server_unreachable" }, { status: 502 }));
    const change = request("/notes", { schema, method: "POST", body: {} });
    await expect(change).rejects.toMatchObject({ kind: "unreachable" });
    await expect(change).rejects.toThrow("Check whether your change was saved");
  });
});
