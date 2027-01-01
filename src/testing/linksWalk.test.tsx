import { screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import type { Project } from "@/features/projects";
import { fakeServer } from "@/testing/fakeServer";
import { renderApp } from "@/testing/renderApp";

const PROJECT: Project = {
  id: "p1",
  name: "Bridge",
  short_name: "RB",
  goal: "Walk every link.",
  kind: "both",
  parts: ["research", "engineering"],
  state: "active",
  uses_epics: true,
  milestones: [],
  next_deadline: null,
};

const QUESTION = {
  id: "q1",
  text: "Does caching lower latency?",
  state: "open",
  scope: "",
  field: "",
  expected_output: "",
  assumptions: "",
  answer: null,
  dropped_because: null,
  version: 1,
};

const DECISION = {
  id: "d1",
  question_id: "q1",
  text: "Use Redis",
  reason: "Fast",
  refused: [],
  decided_by: "Ada",
  decided_on: "2026-12-01T10:00:00Z",
  replaced_by: null,
  replaces: null,
};

const PAPER = {
  id: "pp1",
  title: "Cache Paper",
  authors: ["Ada"],
  year: 2025,
  venue: "Conf",
  doi: "10.1000/abc",
  licence: null,
  source: "openalex",
  record_id: "W1",
  fetched_at: "2026-12-01T10:00:00Z",
  question_id: "q1",
  note_count: 0,
  added_at: "2026-12-01T10:00:00Z",
  version: 1,
  suggested_by: null,
};

const EXPERIMENT = {
  id: "e1",
  title: "Latency Bench",
  goal: "",
  hypothesis_id: null,
  method: "",
  data: [],
  settings: "",
  measures: [],
  state: "planned",
  outcome: null,
  conclusion: null,
  plan_version: 1,
  warnings: [],
  based_on: [],
  version: 1,
};

const CLAIM = {
  id: "c1",
  text: "Cache halves latency",
  question_id: "q1",
  state: "draft",
  flags: ["no_proof"],
  proofs: [],
  version: 1,
};

const TICKET = {
  id: "t1",
  project_id: "p1",
  key: "RB-1",
  title: "Add Redis cache",
  description: "",
  side: "engineering",
  checks: ["It works"],
  state: "todo",
  state_since: "2026-12-01T10:00:00Z",
  priority: "normal",
  reason: "",
  needs: [],
  parent: null,
  subtasks: [],
  sprint: null,
  block: null,
  can_start: true,
  version: 1,
  history: [],
  comments: [],
};

const EPIC = {
  id: "ep1",
  number: "E1",
  title: "Caching Epic",
  goal: "",
  done_when: "",
  stop_when: "",
  state: "not_started",
  stopped_reason: null,
  tickets_by_sprint: [],
  outcomes: {},
  version: 1,
};

function baseServer() {
  return {
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/sprints": [],
    "GET /api/projects/p1/questions": [QUESTION],
    "GET /api/projects/p1/hypotheses": [],
    "GET /api/projects/p1/experiments": [EXPERIMENT],
    "GET /api/projects/p1/decisions": [DECISION],
    "GET /api/projects/p1/papers": [PAPER],
    "GET /api/questions/q1": QUESTION,
    "GET /api/decisions/d1": DECISION,
    "GET /api/project-papers/pp1": PAPER,
    "GET /api/project-papers/pp1/notes": [],
    "GET /api/experiments/e1": EXPERIMENT,
    "GET /api/claims/c1": CLAIM,
    "GET /api/tickets/t1": TICKET,
    "GET /api/epics/ep1": EPIC,
    "GET /api/decision/d1/trace": { steps: [] },
    "GET /api/claim/c1/trace": { steps: [] },
  };
}

describe("walking links across every record kind", () => {
  test("walks by clicking links from ticket to question to decision to paper to experiment to claim and back", async () => {
    fakeServer({
      ...baseServer(),
      "GET /api/ticket/t1/links": {
        groups: [
          {
            kind: "question",
            items: [
              { link_id: "l1", id: "q1", title: QUESTION.text, state: "open", direction: "in" },
            ],
          },
        ],
      },
      "GET /api/question/q1/links": {
        groups: [
          {
            kind: "decision",
            items: [
              { link_id: "l2", id: "d1", title: DECISION.text, state: null, direction: "out" },
            ],
          },
        ],
      },
      "GET /api/decision/d1/links": {
        groups: [
          {
            kind: "paper",
            items: [{ link_id: "l3", id: "pp1", title: PAPER.title, state: null, direction: "in" }],
          },
        ],
      },
      "GET /api/paper/pp1/links": {
        groups: [
          {
            kind: "experiment",
            items: [
              {
                link_id: "l4",
                id: "e1",
                title: EXPERIMENT.title,
                state: "planned",
                direction: "out",
              },
            ],
          },
        ],
      },
      "GET /api/experiment/e1/links": {
        groups: [
          {
            kind: "claim",
            items: [
              { link_id: "l5", id: "c1", title: CLAIM.text, state: "draft", direction: "out" },
            ],
          },
        ],
      },
      "GET /api/claim/c1/links": {
        groups: [
          {
            kind: "ticket",
            items: [
              { link_id: "l6", id: "t1", title: TICKET.title, state: "todo", direction: "in" },
            ],
          },
        ],
      },
    });
    const person = renderApp("/projects/p1/tickets/t1");
    await person.click(await screen.findByRole("link", { name: QUESTION.text }));
    await person.click(
      (await screen.findAllByRole("link", { name: DECISION.text }))[0] as HTMLElement,
    );
    await person.click(
      (await screen.findAllByRole("link", { name: PAPER.title }))[0] as HTMLElement,
    );
    await person.click(
      (await screen.findAllByRole("link", { name: EXPERIMENT.title }))[0] as HTMLElement,
    );
    await person.click(
      (await screen.findAllByRole("link", { name: CLAIM.text }))[0] as HTMLElement,
    );
    expect(
      (await screen.findAllByRole("link", { name: TICKET.title })).length,
    ).toBeGreaterThanOrEqual(1);
  });

  test("ticket shows linked question and navigates to it", async () => {
    fakeServer({
      ...baseServer(),
      "GET /api/ticket/t1/links": {
        groups: [
          {
            kind: "question",
            items: [
              { link_id: "l1", id: "q1", title: QUESTION.text, state: "open", direction: "in" },
            ],
          },
        ],
      },
    });
    renderApp("/projects/p1/tickets/t1");
    expect(await screen.findByRole("link", { name: QUESTION.text })).toBeDefined();
    expect(screen.getByRole("button", { name: "Add a link" })).toBeDefined();
    expect(screen.getByRole("button", { name: `Remove link to ${QUESTION.text}` })).toBeDefined();
  });

  test("question shows linked decision, paper, experiment, claim, ticket", async () => {
    fakeServer({
      ...baseServer(),
      "GET /api/question/q1/links": {
        groups: [
          {
            kind: "decision",
            items: [
              { link_id: "l1", id: "d1", title: DECISION.text, state: null, direction: "out" },
            ],
          },
          {
            kind: "paper",
            items: [
              { link_id: "l2", id: "pp1", title: PAPER.title, state: null, direction: "out" },
            ],
          },
          {
            kind: "experiment",
            items: [
              {
                link_id: "l3",
                id: "e1",
                title: EXPERIMENT.title,
                state: "running",
                direction: "out",
              },
            ],
          },
          {
            kind: "claim",
            items: [
              { link_id: "l4", id: "c1", title: CLAIM.text, state: "draft", direction: "out" },
            ],
          },
          {
            kind: "ticket",
            items: [
              {
                link_id: "l5",
                id: "t1",
                title: TICKET.title,
                state: "in_progress",
                direction: "out",
              },
            ],
          },
        ],
      },
    });
    renderApp("/projects/p1/questions/q1");
    expect(
      (await screen.findAllByRole("link", { name: DECISION.text })).length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole("link", { name: PAPER.title }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole("link", { name: EXPERIMENT.title }).length).toBeGreaterThanOrEqual(
      1,
    );
    expect(screen.getAllByRole("link", { name: CLAIM.text }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole("link", { name: TICKET.title }).length).toBeGreaterThanOrEqual(1);
  });

  test("decision, paper, experiment, claim, and epic all render their server links", async () => {
    const linkResp = {
      groups: [
        {
          kind: "question",
          items: [
            { link_id: "lq", id: "q1", title: QUESTION.text, state: "open", direction: "in" },
          ],
        },
        {
          kind: "run",
          items: [
            { link_id: "lr", id: "r1", title: "Run 42", state: "finished", direction: "out" },
          ],
        },
      ],
    };
    fakeServer({
      ...baseServer(),
      "GET /api/decision/d1/links": linkResp,
      "GET /api/paper/pp1/links": linkResp,
      "GET /api/experiment/e1/links": linkResp,
      "GET /api/claim/c1/links": linkResp,
      "GET /api/epic/ep1/links": linkResp,
    });
    for (const path of [
      "/projects/p1/decisions/d1",
      "/projects/p1/papers/pp1",
      "/projects/p1/experiments/e1",
      "/projects/p1/claims/c1",
      "/projects/p1/epics/ep1",
    ]) {
      renderApp(path);
      expect(
        (await screen.findAllByRole("link", { name: QUESTION.text })).length,
      ).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText("Run 42").length).toBeGreaterThanOrEqual(1);
    }
  });
});
