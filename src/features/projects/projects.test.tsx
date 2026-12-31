import { screen, waitFor, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { fakeServer, refusal } from "@/testing/fakeServer";
import { renderApp } from "@/testing/renderApp";
import type { Milestone, Project } from "./data/project";

const DRAFT: Milestone = {
  id: "m1",
  name: "First draft",
  due_on: "2026-12-01",
  done_at: null,
  is_overdue: true,
};

const PAPER: Project = {
  id: "p1",
  name: "Attention paper",
  short_name: "AP",
  goal: "Submit it in May.",
  kind: "research",
  parts: ["research"],
  milestones: [DRAFT],
  next_deadline: DRAFT,
};

test("the list shows each project with its goal and an overdue deadline in words", async () => {
  fakeServer({ "GET /api/projects": [PAPER] });
  renderApp("/projects");
  const project = await screen.findByRole("listitem");
  expect(within(project).getByRole("link", { name: "Attention paper" })).toBeTruthy();
  expect(project.textContent).toContain("Submit it in May.");
  expect(project.textContent).toContain("First draft, Overdue: ");
});

test("an empty list invites to start a project", async () => {
  fakeServer({ "GET /api/projects": [] });
  renderApp("/projects");
  expect(await screen.findByText(/There are no projects yet/)).toBeTruthy();
});

test("a new project is saved with a short name in capitals, and opens", async () => {
  const changes = fakeServer({ "POST /api/projects": PAPER, "GET /api/projects/p1": PAPER });
  const person = renderApp("/projects/new");

  await person.type(screen.getByLabelText("Name"), "Attention paper");
  await person.type(screen.getByLabelText("Goal"), "Submit it in May.");
  await person.click(screen.getByLabelText("Research"));
  await person.type(screen.getByLabelText("Short name"), "ap");
  await person.click(screen.getByRole("button", { name: "Create project" }));

  expect(await screen.findByRole("heading", { name: "Attention paper" })).toBeTruthy();
  const { name, goal, kind, short_name } = PAPER;
  expect(changes[0]?.body).toEqual({ name, goal, kind, short_name });
});

test("a refused project keeps what was typed", async () => {
  fakeServer({ "POST /api/projects": refusal(409, "Another project uses AP.") });
  const person = renderApp("/projects/new");

  await person.type(screen.getByLabelText("Name"), "Attention paper");
  await person.type(screen.getByLabelText("Goal"), "Submit it.");
  await person.type(screen.getByLabelText("Short name"), "AP");
  await person.click(screen.getByRole("button", { name: "Create project" }));

  expect((await screen.findByRole("alert")).textContent).toContain("Another project uses AP.");
  expect(screen.getByLabelText<HTMLInputElement>("Name").value).toBe("Attention paper");
});

test("editing a project shows the server's answer and closes the window", async () => {
  const changes = fakeServer({
    "GET /api/projects/p1": PAPER,
    "PATCH /api/projects/p1": { ...PAPER, kind: "both", goal: "Submit it in June." },
  });
  const person = renderApp("/projects/p1");

  await person.click(await screen.findByRole("button", { name: "Edit project" }));
  expect(screen.getByRole("dialog", { name: "Edit project" })).toBeTruthy();
  await person.click(screen.getByLabelText("Research and engineering"));
  await person.click(screen.getByRole("button", { name: "Save project" }));

  expect(await screen.findByText("Submit it in June.")).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(changes[0]?.body).toMatchObject({ kind: "both", name: "Attention paper" });
});

test("a milestone is added, finished, changed and deleted", async () => {
  const empty = { ...PAPER, milestones: [], next_deadline: null };
  const done = { ...DRAFT, done_at: "2026-12-22T12:00:00Z", is_overdue: false };
  const changes = fakeServer({
    "GET /api/projects/p1": empty,
    "POST /api/projects/p1/milestones": PAPER,
    "PATCH /api/projects/p1/milestones/m1": { ...PAPER, milestones: [done] },
    "DELETE /api/projects/p1/milestones/m1": empty,
  });
  const person = renderApp("/projects/p1");

  await person.type(await screen.findByLabelText("Milestone"), "First draft");
  await person.click(screen.getByRole("button", { name: "Add milestone" }));
  await person.click(await screen.findByRole("checkbox", { name: "First draft" }));
  expect(await screen.findByRole("checkbox", { name: "First draft", checked: true })).toBeTruthy();

  await person.click(screen.getByRole("button", { name: "Edit First draft" }));
  await person.click(screen.getByRole("button", { name: "Save milestone" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await person.click(screen.getByRole("button", { name: "Delete First draft" }));
  expect(changes).toHaveLength(3);
  await person.click(screen.getByRole("button", { name: "Delete milestone" }));
  expect(await screen.findByText(/No milestones yet/)).toBeTruthy();

  expect(changes.map((change) => change.body)).toEqual([
    { name: "First draft", due_on: null },
    { done: true },
    { name: "First draft", due_on: "2026-12-01" },
    undefined,
  ]);
});
