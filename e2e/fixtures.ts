import { test as base, expect } from "@playwright/test";

type Project = { id: string; short_name: string };

/** Text that would do harm in a page, a query or a path if it were ever run. */
export const HOSTILE = `<img src=x onerror="document.title='broken in'">' OR 1=1 -- ../../etc/passwd`;

function randomLetters(count: number): string {
  return Array.from({ length: count }, () =>
    String.fromCharCode(65 + Math.floor(Math.random() * 26)),
  ).join("");
}

export const test = base.extend<{ project: Project; problems: string[] }>({
  /** A new project for one test, so that tests can run at the same time. */
  project: async ({ request }, use) => {
    const answer = await request.post("/api/projects", {
      data: { name: "Lab study", short_name: randomLetters(5), goal: "Find out", kind: "both" },
    });
    expect(answer.status(), await answer.text()).toBe(201);
    await use(await answer.json());
  },
  /** Script errors and failed requests of the page. Expect it to be empty. */
  problems: async ({ page }, use) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(`script error: ${error.message}`));
    page.on("response", (response) => {
      if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
    });
    await use(problems);
  },
});
export { expect };
