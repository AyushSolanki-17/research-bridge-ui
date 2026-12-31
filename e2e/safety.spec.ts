import { expect, test } from "./fixtures";

test("another website cannot change anything", async ({ request }) => {
  const answer = await request.post("/api/projects", {
    headers: { origin: "https://evil.example" },
    data: { name: "Bad", short_name: "BAD", goal: "x", kind: "both" },
  });
  expect(answer.status()).toBe(403);
});

test("a website that borrows this address cannot read anything", async ({ request }) => {
  const answer = await request.get("/api/projects", { headers: { host: "evil.example" } });
  expect(answer.status()).toBe(403);
});

test("the page refuses foreign scripts and frames", async ({ request }) => {
  const policy = (await request.get("/")).headers()["content-security-policy"] ?? "";
  expect(policy).toContain("default-src 'self'");
  expect(policy).toContain("frame-ancestors 'none'");
  expect(policy).not.toMatch(/script-src[^;]*unsafe-inline/);
});

test("an error shows nothing from inside the server", async ({ request }) => {
  for (const address of ["/api/tickets/%00", "/api/projects/..%2f..%2fetc%2fpasswd", "/api/no"]) {
    const answer = await request.get(address);
    expect(answer.status(), address).toBeGreaterThanOrEqual(400);
    expect(answer.status(), address).toBeLessThan(500);
    expect(await answer.text(), address).not.toMatch(/Traceback|SELECT |psycopg|\/Users\/|\.py/);
  }
});
