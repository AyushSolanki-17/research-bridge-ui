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

const QUESTION = {
  id: "q1",
  text: "Does caching lower latency?",
  state: "open",
  scope: "API",
  field: "Systems",
  expected_output: "Benchmark",
  assumptions: "Warm cache",
  answer: null,
  dropped_because: null,
  version: 1,
};

const HYPOTHESIS = {
  id: "h1",
  question_id: "q1",
  text: "Caching halves p95 latency.",
  state: "untested",
  version: 1,
};

const DECISION = {
  id: "d1",
  question_id: "q1",
  text: "Use Redis for shared cache",
  reason: "Fast enough for our load.",
  refused: [{ option: "Memcached", why: "No persistence" }],
  decided_by: "Ada",
  decided_on: "2026-12-01T10:00:00Z",
  replaced_by: null,
  replaces: null,
};

test("shows empty research state with no made-up sample data", async () => {
  fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/questions": [],
    "GET /api/projects/p1/hypotheses": [],
    "GET /api/projects/p1/decisions": [],
  });
  renderApp("/projects/p1/questions");
  expect(await screen.findByText("No research questions yet")).toBeDefined();
});

test("adds a question from the research list", async () => {
  const changes = fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/questions": [QUESTION],
    "GET /api/projects/p1/hypotheses": [HYPOTHESIS],
    "GET /api/projects/p1/decisions": [DECISION],
    "POST /api/projects/p1/questions": QUESTION,
  });
  const person = renderApp("/projects/p1/questions");
  expect(await screen.findByRole("link", { name: "Does caching lower latency?" })).toBeDefined();
  await person.click(screen.getByRole("button", { name: "New question" }));
  await person.type(screen.getByLabelText("Research question"), "Is warm-up needed?");
  await person.click(screen.getByRole("button", { name: "Save question" }));
  await waitFor(() => expect(changes).toHaveLength(1));
  expect(changes[0]?.body).toMatchObject({ text: "Is warm-up needed?" });
});

test("shows linked records and Add a link on the question page", async () => {
  fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/questions/q1": QUESTION,
    "GET /api/projects/p1/hypotheses": [HYPOTHESIS],
    "GET /api/projects/p1/decisions": [DECISION],
    "GET /api/projects/p1/experiments": [],
    "GET /api/question/q1/links": {
      groups: [
        {
          kind: "paper",
          items: [
            { link_id: "l1", id: "pp1", title: "Cache Paper", state: null, direction: "out" },
          ],
        },
        {
          kind: "experiment",
          items: [
            { link_id: "l2", id: "e1", title: "Cache Bench", state: "running", direction: "out" },
          ],
        },
      ],
    },
  });
  renderApp("/projects/p1/questions/q1");
  const paperLinks = await screen.findAllByRole("link", { name: "Cache Paper" });
  expect(paperLinks.length).toBeGreaterThanOrEqual(1);
  const expLinks = screen.getAllByRole("link", { name: "Cache Bench" });
  expect(expLinks.length).toBeGreaterThanOrEqual(1);
  expect(screen.getByRole("button", { name: "Add a link" })).toBeDefined();
});

test("shows a decision with its chain from trace", async () => {
  fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/decisions/d1": DECISION,
    "GET /api/projects/p1/decisions": [DECISION],
    "GET /api/projects/p1/questions": [QUESTION],
    "GET /api/decision/d1/links": { groups: [] },
    "GET /api/decision/d1/trace": {
      steps: [
        {
          step: "question",
          status: "recorded",
          items: [
            {
              id: "q1",
              kind: "question",
              title: "Does caching lower latency?",
              state: "open",
              extended: false,
            },
          ],
        },
        { step: "experiment", status: "not recorded", items: [] },
      ],
    },
  });
  renderApp("/projects/p1/decisions/d1");
  expect(await screen.findByRole("heading", { name: "Use Redis for shared cache" })).toBeDefined();
  expect(screen.getByRole("link", { name: "Does caching lower latency?" })).toBeDefined();
  expect(screen.getByText("Fast enough for our load.")).toBeDefined();
  expect(screen.getByText("No persistence")).toBeDefined();
});
