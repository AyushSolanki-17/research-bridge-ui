import { expect, test } from "vitest";
import { ApiError } from "./ApiError";
import { describeError } from "./errorGuide";

test("the screen's own title comes first, and the server's sentence stays", () => {
  const error = new ApiError("conflict", "This ticket is blocked.", { requestId: "abc" });
  expect(describeError(error, "We could not move the ticket")).toEqual({
    title: "We could not move the ticket",
    text: "This ticket is blocked.",
    canRetry: false,
    requestId: "abc",
  });
});

test("too many tries say how long to wait", () => {
  const error = new ApiError("tooMany", "Too many tries.", { retryAfter: 30 });
  expect(describeError(error).text).toBe("Too many tries. You can try again in 30 seconds.");
});

test("a fault in the app never shows its technical message", () => {
  const words = describeError(new TypeError("Cannot read properties of undefined"));
  expect(words.title).toBe("Something went wrong on our side");
  expect(words.text).not.toContain("undefined");
});
