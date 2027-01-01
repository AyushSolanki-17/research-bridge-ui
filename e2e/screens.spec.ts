import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

// Add each new screen here. The first two need no project.
const SCREENS = [
  "/",
  "/projects",
  "/projects/new",
  "/discover",
  "/settings/appearance",
  "/projects/:id",
  "/projects/:id/board",
  "/projects/:id/tickets",
  "/projects/:id/sprints",
  "/projects/:id/questions",
  "/projects/:id/decisions",
  "/projects/:id/papers",
  "/projects/:id/experiments",
  "/projects/:id/claims",
  "/projects/:id/paper-plan",
  "/projects/:id/epics",
  "/projects/:id/settings",
];

for (const address of SCREENS) {
  test(`${address} opens without a problem`, async ({ page, project, problems }, info) => {
    await page.goto(address.replace(":id", project.id));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: info.outputPath("screen.png"), fullPage: true });

    const tooWide = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(tooWide, "the page scrolls sideways").toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    const serious = violations.filter(({ impact }) => /serious|critical/.test(impact ?? ""));
    expect(serious.map(({ help, nodes }) => `${help}: ${nodes[0]?.html}`)).toEqual([]);
    expect(problems).toEqual([]);
  });
}

for (const address of ["/projects/nope", "/projects/:id/tickets/nope", "/nope", "/papers/%00"]) {
  test(`${address} says that nothing is there`, async ({ page, project }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(address.replace(":id", project.id));
    await expect(page.getByRole("main")).toContainText(/no |not |cannot/i);
    expect(errors).toEqual([]);
  });
}
