import { screen } from "@testing-library/react";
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

const CLAIM = {
  id: "c1",
  text: "Caching halves latency",
  question_id: "q1",
  state: "disputed",
  flags: ["no_proof"],
  proofs: [],
  version: 1,
};

test("shows server flags and extended trace items on claim page", async () => {
  fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/claims/c1": CLAIM,
    "GET /api/projects/p1/questions": [
      {
        id: "q1",
        text: "Does cache help?",
        state: "open",
        scope: "",
        field: "",
        expected_output: "",
        assumptions: "",
        answer: null,
        dropped_because: null,
        version: 1,
      },
    ],
    "GET /api/claim/c1/trace": {
      steps: [
        {
          step: "question",
          status: "recorded",
          items: [
            {
              id: "q1",
              kind: "question",
              title: "Does cache help?",
              state: "open",
              extended: false,
            },
          ],
        },
        {
          step: "claim",
          status: "recorded",
          items: [
            {
              id: "c1",
              kind: "claim",
              title: "Caching halves latency",
              state: "disputed",
              extended: false,
            },
            {
              id: "c2",
              kind: "claim",
              title: "Warm cache beats cold",
              state: "supported",
              extended: true,
            },
          ],
        },
        {
          step: "section",
          status: "recorded",
          items: [
            { id: "s1", kind: "section", title: "Evaluation", state: "draft", extended: false },
          ],
        },
      ],
    },
  });
  renderApp("/projects/p1/claims/c1");
  expect(await screen.findByRole("heading", { name: "Caching halves latency" })).toBeDefined();
  expect(screen.getByRole("link", { name: "Does cache help?" })).toBeDefined();
  expect(screen.getByRole("link", { name: "Evaluation" }).getAttribute("href")).toBe(
    "/projects/p1/paper-plan",
  );
  expect(screen.getByRole("link", { name: "Warm cache beats cold" })).toBeDefined();
  expect(screen.getByText("(from the extended chain)")).toBeDefined();
});

test("shows empty paper plan with no sample data", async () => {
  fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/manuscripts": [],
    "GET /api/projects/p1/claims": [],
    "GET /api/projects/p1/questions": [],
  });
  renderApp("/projects/p1/paper-plan");
  expect(await screen.findByText("No paper plan yet")).toBeDefined();
});
