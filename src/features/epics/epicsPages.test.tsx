import { screen, waitFor } from "@testing-library/react";
import { expect, test } from "vitest";
import type { Project } from "@/features/projects";
import { fakeServer } from "@/testing/fakeServer";
import { renderApp } from "@/testing/renderApp";

const ENG_PROJECT: Project = {
  id: "p1",
  name: "Engine",
  short_name: "ENG",
  goal: "Build it.",
  kind: "engineering",
  parts: ["engineering"],
  state: "active",
  uses_epics: true,
  milestones: [],
  next_deadline: null,
};

test("shows a short non-error page when opening a research screen on an engineering project", async () => {
  fakeServer({
    "GET /api/projects/p1": ENG_PROJECT,
    "GET /api/projects/p1/questions": [],
    "GET /api/projects/p1/hypotheses": [],
    "GET /api/projects/p1/decisions": [],
  });
  renderApp("/projects/p1/questions");
  expect(
    await screen.findByText("Questions and decisions is turned off for this project"),
  ).toBeDefined();
  expect(screen.getByText(/Nothing was deleted/i)).toBeDefined();
  expect(screen.getByRole("link", { name: "Open project settings" }).getAttribute("href")).toBe(
    "/projects/p1/settings",
  );
});

test("shows what will be hidden when changing project type in settings", async () => {
  const changes = fakeServer({
    "GET /api/projects/p1": { ...ENG_PROJECT, kind: "both", parts: ["engineering", "research"] },
    "POST /api/projects/p1/archive": { ...ENG_PROJECT, state: "archived" },
  });
  const person = renderApp("/projects/p1/settings");
  await person.click(await screen.findByRole("radio", { name: "Engineering" }));
  expect(
    screen.getByText(/Research screens.*will be hidden\. Nothing is deleted\./i),
  ).toBeDefined();

  await person.click(screen.getByRole("button", { name: "Archive project" }));
  await waitFor(() => expect(changes).toHaveLength(1));
  expect(changes[0]?.request).toBe("POST /api/projects/p1/archive");
});
