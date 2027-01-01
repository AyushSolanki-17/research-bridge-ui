import { screen, waitFor } from "@testing-library/react";
import { expect, test } from "vitest";
import type { Project } from "@/features/projects";
import { fakeServer } from "@/testing/fakeServer";
import { renderApp } from "@/testing/renderApp";

const PROJECT: Project = {
  id: "p1",
  name: "Bridge",
  short_name: "RB",
  goal: "Study citations.",
  kind: "both",
  parts: ["research", "engineering"],
  milestones: [],
  next_deadline: null,
};

const PAPER = {
  id: "pp1",
  title: "A Real Paper",
  authors: ["Ada Lovelace"],
  year: 2025,
  venue: "Conf",
  doi: "10.1000/abc",
  licence: null,
  source: "openalex",
  record_id: "W123",
  fetched_at: "2026-12-01T10:00:00Z",
  question_id: null,
  note_count: 1,
  added_at: "2026-12-01T10:00:00Z",
  version: 1,
  suggested_by: null,
};

const NOTE = {
  id: "n1",
  text: "Key finding on page 3.",
  page: "3",
  made_by: "Ada",
  made_at: "2026-12-02T10:00:00Z",
  version: 1,
};

test("shows empty library with no sample papers", async () => {
  fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/papers": [],
    "GET /api/projects/p1/questions": [],
  });
  renderApp("/projects/p1/papers");
  expect(await screen.findByText("No papers yet")).toBeDefined();
});

test("says DOI is sent to OpenAlex when adding a paper", async () => {
  const changes = fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/papers": [PAPER],
    "GET /api/projects/p1/questions": [],
    "POST /api/projects/p1/papers": PAPER,
  });
  const person = renderApp("/projects/p1/papers");
  await person.click(await screen.findByRole("button", { name: "Add a paper" }));
  expect(screen.getByText(/Your DOI is sent to OpenAlex/i)).toBeDefined();
  await person.type(screen.getByLabelText("DOI"), "10.1000/new");
  await person.click(screen.getByRole("button", { name: "Add to library" }));
  await waitFor(() => expect(changes).toHaveLength(1));
  expect(changes[0]?.body).toEqual({ doi: "10.1000/new" });
});

test("adds a note and removes a paper with its notes", async () => {
  const changes = fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/project-papers/pp1": PAPER,
    "GET /api/project-papers/pp1/notes": [NOTE],
    "GET /api/projects/p1/questions": [],
    "POST /api/project-papers/pp1/notes": NOTE,
    "DELETE /api/project-papers/pp1?with_notes=true": new Response(null, { status: 204 }),
  });
  const person = renderApp("/projects/p1/papers/pp1");
  expect(await screen.findByText("Key finding on page 3.")).toBeDefined();
  await person.type(screen.getByLabelText("Note"), "Another note");
  await person.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(changes).toHaveLength(1));
  expect(changes[0]?.body).toEqual({ text: "Another note", page: null });

  await person.click(screen.getByRole("button", { name: "Remove paper" }));
  await person.click(screen.getByRole("button", { name: "Remove paper and 1 note" }));
  await waitFor(() => expect(changes).toHaveLength(2));
  expect(changes[1]?.request).toBe("DELETE /api/project-papers/pp1?with_notes=true");
});
