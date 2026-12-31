import { expect, HOSTILE, test } from "./fixtures";

test("a person plans work and moves it to Done", async ({ page, project, problems }) => {
  await page.goto(`/projects/${project.id}/board`);
  await page.getByRole("button", { name: "New ticket" }).click();
  const dialog = page.getByRole("dialog", { name: "New ticket" });
  await dialog.getByLabel("Title").fill(HOSTILE);
  await dialog.getByRole("radio", { name: "Engineering" }).check();
  await dialog.getByLabel(/^Checks/).fill("It works");
  // An impatient person presses twice. That must add one ticket.
  await dialog.getByRole("button", { name: "Add ticket" }).dblclick();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("heading", { name: "To do 1" })).toBeVisible();

  await page.getByRole("link", { name: HOSTILE }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(HOSTILE);
  for (const step of ["In progress", "Review", "Done"]) {
    await page.getByRole("button", { name: new RegExp(`to ${step}`, "i") }).click();
  }
  await page.goto(`/projects/${project.id}/board`);
  await expect(page.getByRole("heading", { name: "Done 1" })).toBeVisible();
  await expect(page).not.toHaveTitle("broken in");
  expect(problems).toEqual([]);
});

test("a failed save keeps what was typed, and works again later", async ({ page, project }) => {
  await page.goto(`/projects/${project.id}`);
  await page.route("**/api/**", (route) => route.abort());
  await page.getByLabel("Milestone", { exact: true }).fill("First draft");
  await page.getByRole("button", { name: "Add milestone" }).click();
  await expect(page.getByRole("alert").filter({ hasText: /./ }).first()).toBeVisible();
  await expect(page.getByLabel("Milestone", { exact: true })).toHaveValue("First draft");

  await page.unroute("**/api/**");
  await page.getByRole("button", { name: "Add milestone" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "First draft" })).toHaveCount(1);
});

test("two people change one ticket, and no change is lost silently", async ({ page, project }) => {
  const added = await page.request.post(`/api/projects/${project.id}/tickets`, {
    data: { title: "Shared work", side: "engineering" },
  });
  const ticket = await added.json();
  await page.goto(`/projects/${project.id}/tickets/${ticket.id}`);
  await page.getByRole("button", { name: "Edit ticket" }).click();
  await page.request.patch(`/api/tickets/${ticket.id}`, {
    data: { title: "Changed by a colleague", version: ticket.version },
  });
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill("My title");
  await dialog.getByRole("button", { name: /save/i }).click();
  await expect(dialog.getByRole("alert").filter({ hasText: /./ }).first()).toBeVisible();
  await expect(dialog.getByLabel("Title")).toHaveValue("My title");
  const saved = await (await page.request.get(`/api/tickets/${ticket.id}`)).json();
  expect(saved.title).toBe("Changed by a colleague");
});
