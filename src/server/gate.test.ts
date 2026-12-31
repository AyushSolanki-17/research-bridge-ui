import { expect, test } from "vitest";
import { whyRefused } from "./gate";

test("this computer's own app may read and change", () => {
  expect(whyRefused("GET", "localhost:3000", null)).toBe("");
  expect(whyRefused("POST", "127.0.0.1:3000", "http://127.0.0.1:3000")).toBe("");
  expect(whyRefused("POST", "localhost:3000", null)).toBe("");
});

test("another host name is refused, also for reading", () => {
  expect(whyRefused("GET", "evil.example", null)).toMatch(/localhost:3000/);
  expect(whyRefused("GET", "127.0.0.1.evil.example", null)).toMatch(/localhost:3000/);
  expect(whyRefused("GET", "evil.example:3105", null)).toMatch(/localhost:3105/);
});

test("a change from another website is refused", () => {
  for (const origin of ["https://evil.example", "null", "http://localhost:4000"]) {
    expect(whyRefused("POST", "localhost:3000", origin)).toMatch(/Another website/);
  }
});
