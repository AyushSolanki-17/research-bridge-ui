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

const EXPERIMENT = {
  id: "e1",
  title: "Compare batch sizes",
  goal: "Check throughput",
  hypothesis_id: "h1",
  method: "Benchmark",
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

const HYPOTHESIS = {
  id: "h1",
  question_id: "q1",
  text: "Larger batches increase throughput",
  state: "untested",
  version: 1,
};

test("shows empty experiments list with no sample data", async () => {
  fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/experiments": [],
    "GET /api/projects/p1/hypotheses": [],
    "GET /api/projects/p1/questions": [],
  });
  renderApp("/projects/p1/experiments");
  expect(await screen.findByText("No experiments yet")).toBeDefined();
});

test("after concluding, next links carry the experiment id without filling text", async () => {
  const changes = fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/experiments/e1": EXPERIMENT,
    "GET /api/projects/p1/hypotheses": [HYPOTHESIS],
    "POST /api/experiments/e1/conclude": { ...EXPERIMENT, state: "concluded", outcome: "supports" },
  });
  const person = renderApp("/projects/p1/experiments/e1/conclude");
  await person.click(await screen.findByRole("radio", { name: "Supports the hypothesis" }));
  await person.type(screen.getByLabelText("In my words"), "Throughput doubled.");
  await person.click(screen.getByRole("button", { name: "Save conclusion" }));
  await waitFor(() => expect(changes).toHaveLength(1));

  expect(screen.getByRole("link", { name: "Write a claim" }).getAttribute("href")).toBe(
    "/projects/p1/claims?question=q1&experiment=e1",
  );
  expect(screen.getByRole("link", { name: "Answer the question" }).getAttribute("href")).toBe(
    "/projects/p1/questions/q1?experiment=e1",
  );
});
