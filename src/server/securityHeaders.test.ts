import { expect, test } from "vitest";
import { contentPolicy } from "./securityHeaders";

test("only this page's own scripts run, and eval only while developing", () => {
  const script = (isDeveloping: boolean) =>
    contentPolicy("abc", isDeveloping)
      .split("; ")
      .find((rule) => rule.startsWith("script-src"));
  expect(script(false)).toBe("script-src 'self' 'nonce-abc' 'strict-dynamic'");
  expect(script(true)).toContain("'unsafe-eval'");
});

test("no other site can show the app inside itself", () => {
  expect(contentPolicy("abc", false)).toContain("frame-ancestors 'none'");
});
