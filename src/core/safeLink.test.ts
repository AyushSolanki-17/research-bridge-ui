import { expect, test } from "vitest";
import { webLink, webLinkOrNull } from "./safeLink";

test.each(["https://doi.org/10.1/x", "http://example.org"])("%s is a web address", (address) => {
  expect(webLink.safeParse(address).success).toBe(true);
});

test.each([
  "javascript:alert(1)",
  " JavaScript:alert(1)",
  "data:text/html,<script>",
  "file:///etc/passwd",
  "//evil.example",
  "",
])("%j is refused, and does not lose the record", (address) => {
  expect(webLink.safeParse(address).success).toBe(false);
  expect(webLinkOrNull.parse(address)).toBeNull();
});
