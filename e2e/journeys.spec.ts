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
  // The page must have loaded before the connection is cut.
  await expect(page.getByLabel("Milestone", { exact: true })).toBeVisible();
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

test("a person walks from a ticket through linked records and back", async ({
  page,
  project,
  problems,
}) => {
  async function add<T = { id: string; version: number }>(path: string, data: object): Promise<T> {
    const answer = await page.request.post(`/api${path}`, { data });
    expect(answer.ok(), `${path}: ${await answer.text()}`).toBe(true);
    return (await answer.json()) as T;
  }
  const base = `/projects/${project.id}`;
  await page.request.patch(`/api/projects/${project.id}`, { data: { uses_epics: true } });
  await add(`/projects/${project.id}/epics`, { title: "Walk epic" });
  const ticket = await add(`/projects/${project.id}/tickets`, {
    title: "Walk ticket",
    side: "engineering",
  });
  const question = await add(`/projects/${project.id}/questions`, { text: "Walk question?" });
  await add(`/projects/${project.id}/decisions`, {
    text: "Walk decision",
    reason: "It is a test.",
    question_id: question.id,
  });
  const experiment = await add(`/projects/${project.id}/experiments`, { title: "Walk experiment" });
  const claim = await add(`/projects/${project.id}/claims`, { text: "Walk claim" });
  const plan = await add(`/projects/${project.id}/manuscripts`, { title: "Walk paper" });
  await add(`/manuscripts/${plan.id}/sections`, { name: "Walk section", claims: [claim.id] });
  async function link(from: string, fromId: string, to: string, toId: string) {
    await add(`/projects/${project.id}/links`, {
      from_kind: from,
      from_id: fromId,
      to_kind: to,
      to_id: toId,
    });
  }
  await link("question", question.id, "ticket", ticket.id);
  await link("decision", (await decisionId()) ?? "", "experiment", experiment.id);
  await link("experiment", experiment.id, "claim", claim.id);

  async function decisionId() {
    const answer = await page.request.get(`/api/projects/${project.id}/decisions`);
    return ((await answer.json()) as { id: string }[])[0]?.id;
  }
  async function follow(name: string, address: RegExp) {
    await page.getByRole("main").getByRole("link", { name }).first().click();
    await expect(page).toHaveURL(address);
  }

  await page.goto(`${base}/tickets/${ticket.id}`);
  await page.getByRole("combobox", { name: "Epic" }).selectOption({ label: "Walk epic" });
  await follow("Open the epic", /\/epics\//);
  // The tickets of a sprint are folded away until a person opens them.
  await page.getByRole("main").locator("summary").click();
  await follow("Walk ticket", /\/tickets\/[^/]+$/);
  await follow("Walk question?", /\/questions\//);
  await follow("Walk decision", /\/decisions\//);
  await follow("Walk experiment", /\/experiments\//);
  await follow("Walk claim", /\/claims\//);
  await follow("Walk section", /\/paper-plan$/);
  // The claim has no proof yet, so the paper plan lists it as one to look at.
  await follow("Open claim", /\/claims\//);
  await follow("Walk experiment", /\/experiments\//);
  await follow("Walk decision", /\/decisions\//);
  await follow("Walk question?", /\/questions\//);
  await follow("Walk ticket", /\/tickets\/[^/]+$/);
  expect(problems).toEqual([]);
});
