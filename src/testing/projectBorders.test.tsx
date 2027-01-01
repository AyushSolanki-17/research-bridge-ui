import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import type { Project } from "@/features/projects";
import { fakeServer } from "@/testing/fakeServer";
import { renderApp } from "@/testing/renderApp";

const PROJECT: Project = {
  id: "p2",
  name: "Other",
  short_name: "OT",
  goal: "Another study.",
  kind: "both",
  parts: ["research", "engineering"],
  milestones: [],
  next_deadline: null,
};

const PAPER = {
  id: "pp1",
  title: "Deep learning",
  authors: [],
  year: 2015,
  venue: null,
  doi: "10.1/x",
  licence: null,
  question_id: null,
  note_count: 0,
  version: 1,
};

const DECISION = {
  id: "d1",
  question_id: null,
  text: "Use a cache",
  reason: "Fast.",
  refused: [],
  decided_by: "Ada",
  decided_on: "2026-12-01T10:00:00Z",
  replaced_by: null,
  replaces: null,
};

const CLAIM = {
  id: "c1",
  text: "Caching halves latency",
  question_id: null,
  state: "draft",
  flags: [],
  proofs: [],
  version: 1,
};

const EXPERIMENT = {
  id: "e1",
  title: "Latency test",
  goal: "",
  hypothesis_id: null,
  method: "",
  data: [],
  settings: "",
  measures: [],
  state: "running",
  outcome: null,
  conclusion: null,
  plan_version: 1,
  warnings: [],
  version: 1,
};

const EPIC = {
  id: "ep1",
  number: "RB-E1",
  title: "Cache epic",
  goal: "",
  done_when: "",
  stop_when: "",
  state: "not_started",
  stopped_reason: null,
  tickets_by_sprint: [],
  outcomes: {},
  version: 1,
};

// Each record is on the server, but not in the lists of project p2.
const RECORDS = {
  "GET /api/projects/p2": PROJECT,
  "GET /api/projects/p2/papers": [],
  "GET /api/projects/p2/decisions": [],
  "GET /api/projects/p2/claims": [],
  "GET /api/projects/p2/experiments": [],
  "GET /api/projects/p2/epics": [],
  "GET /api/projects/p2/questions": [],
  "GET /api/projects/p2/hypotheses": [],
  "GET /api/projects/p2/manuscripts": [],
  "GET /api/project-papers/pp1": PAPER,
  "GET /api/project-papers/pp1/notes": [],
  "GET /api/decisions/d1": DECISION,
  "GET /api/claims/c1": CLAIM,
  "GET /api/experiments/e1": EXPERIMENT,
  "GET /api/epics/ep1": EPIC,
  "GET /api/paper/pp1/links": { groups: [] },
  "GET /api/decision/d1/links": { groups: [] },
  "GET /api/decision/d1/trace": { steps: [] },
  "GET /api/claim/c1/links": { groups: [] },
  "GET /api/claim/c1/trace": { steps: [] },
  "GET /api/experiment/e1/links": { groups: [] },
  "GET /api/epic/ep1/links": { groups: [] },
};

test.each([
  ["papers/pp1", "This paper is not in this project"],
  ["decisions/d1", "This decision is not in this project"],
  ["claims/c1", "This claim is not in this project"],
  ["experiments/e1", "This experiment is not in this project"],
  ["experiments/e1/conclude", "This experiment is not in this project"],
  ["epics/ep1", "This epic is not in this project"],
])("does not show another project's record at %s", async (address, message) => {
  fakeServer(RECORDS);
  renderApp(`/projects/p2/${address}`);
  expect(await screen.findByText(message)).toBeDefined();
});

test("links a section that uses a claim to the paper plan", async () => {
  fakeServer({
    ...RECORDS,
    "GET /api/projects/p2/claims": [CLAIM],
    "GET /api/projects/p2/manuscripts": [
      { id: "m1", sections: [{ id: "s1", name: "Results", claims: ["c1"] }] },
    ],
  });
  renderApp("/projects/p2/claims/c1");
  const link = await screen.findByRole("link", { name: "Results" });
  expect(link.getAttribute("href")).toBe("/projects/p2/paper-plan");
});

test("asks for the page of a paper proof before sending it", async () => {
  const changes = fakeServer({
    ...RECORDS,
    "GET /api/projects/p2/claims": [CLAIM],
    "GET /api/projects/p2/papers": [PAPER],
  });
  const person = renderApp("/projects/p2/claims/c1");
  await person.click(await screen.findByRole("button", { name: "Add proof" }));
  await person.selectOptions(screen.getByLabelText("Paper"), "pp1");
  await person.click(screen.getByRole("button", { name: "Save proof" }));
  expect(screen.getByText("Write the page number first.")).toBeDefined();
  await vi.waitFor(() => expect(changes).toHaveLength(0));
});
