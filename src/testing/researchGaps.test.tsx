import { render, screen, waitFor } from "@testing-library/react";
import { expect, test } from "vitest";
import { toLinkGroups } from "@/components/records/useLinks";
import type { Project } from "@/features/projects";
import { TicketRecords } from "@/features/tickets/ticket/TicketRecords";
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
  text: "Does caching help?",
  state: "open",
  scope: "",
  field: "",
  expected_output: "",
  assumptions: "",
  answer: null,
  dropped_because: null,
  version: 1,
};

test("offers the experiments of a question's hypotheses behind its answer", async () => {
  const changes = fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/questions/q1": QUESTION,
    "GET /api/projects/p1/questions": [QUESTION],
    "GET /api/projects/p1/hypotheses": [
      { id: "h1", question_id: "q1", text: "It halves latency.", state: "untested", version: 1 },
    ],
    "GET /api/projects/p1/decisions": [],
    "GET /api/projects/p1/experiments": [
      { id: "e1", title: "Latency bench", hypothesis_id: "h1", state: "concluded" },
      { id: "e2", title: "Unrelated bench", hypothesis_id: null, state: "planned" },
    ],
    "GET /api/question/q1/links": { groups: [] },
    "PATCH /api/questions/q1": { ...QUESTION, state: "answered", answer: "Yes." },
  });
  const person = renderApp("/projects/p1/questions/q1?experiment=e1");
  const box = await screen.findByRole("checkbox", { name: "Latency bench" });
  expect((box as HTMLInputElement).checked).toBe(true);
  expect(screen.queryByRole("checkbox", { name: "Unrelated bench" })).toBeNull();
  expect(screen.getByRole("link", { name: "Latency bench" })).toBeDefined();
  await person.type(screen.getByRole("textbox", { name: "Answer" }), "Yes.");
  await person.click(screen.getByRole("button", { name: "Save answer" }));
  await waitFor(() => expect(changes).toHaveLength(1));
  expect(changes[0]?.body).toMatchObject({ answer: "Yes.", answer_behind: ["e1"] });
});

test("takes up a stopped epic again", async () => {
  const epic = {
    id: "ep1",
    number: "RB-E1",
    title: "Cache epic",
    goal: "",
    done_when: "",
    stop_when: "",
    state: "stopped",
    stopped_reason: "A mistake.",
    tickets_by_sprint: [],
    outcomes: {},
    version: 3,
  };
  const changes = fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/epics": [epic],
    "GET /api/epics/ep1": epic,
    "GET /api/epic/ep1/links": { groups: [] },
    "PATCH /api/epics/ep1": { ...epic, state: "not_started", stopped_reason: null },
  });
  const person = renderApp("/projects/p1/epics/ep1");
  await person.click(await screen.findByRole("button", { name: "Resume epic" }));
  await waitFor(() => expect(changes).toHaveLength(1));
  expect(changes[0]?.body).toEqual({ stopped: false, version: 3 });
});

test("offers no repository or key settings that cannot be saved yet", async () => {
  fakeServer({ "GET /api/projects/p1": PROJECT });
  renderApp("/projects/p1/settings");
  expect(await screen.findByRole("button", { name: "Delete project" })).toBeDefined();
  expect(screen.queryByRole("button", { name: "Connect a repository" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Make a key" })).toBeNull();
});

test("shows a ticket's record without a screen as text, not as a broken link", () => {
  render(
    <TicketRecords
      projectId="p1"
      linked={
        { runs: [{ id: "r1", title: "Run 42" }] } as Parameters<typeof TicketRecords>[0]["linked"]
      }
    />,
  );
  expect(screen.getByText("Run 42")).toBeDefined();
  expect(screen.queryByRole("link", { name: "Run 42" })).toBeNull();
});

test("writes a linked record's state in words", () => {
  const [group] = toLinkGroups("p1", [
    {
      kind: "section",
      items: [
        { link_id: null, id: "s1", title: "Results", state: "not_started", direction: "out" },
      ],
    },
  ]);
  expect(group?.records[0]?.detail).toBe("not started");
});

const PROOF = {
  id: "pr1",
  kind: "paper",
  target_id: "pp1",
  meaning: "supports",
  quote: "Halved.",
  page: "4",
  value_when_linked: "2",
  value_now: "3",
  checked_at: "2027-01-01T00:00:00+00:00",
};
const CLAIM = {
  id: "c1",
  text: "Caching halves latency",
  question_id: "q1",
  state: "draft",
  flags: ["result_changed"],
  proofs: [PROOF],
  version: 1,
};
const CLAIM_SERVER = {
  "GET /api/projects/p1": PROJECT,
  "GET /api/projects/p1/claims": [CLAIM],
  "GET /api/projects/p1/questions": [QUESTION],
  "GET /api/projects/p1/manuscripts": [],
  "GET /api/projects/p1/papers": [
    {
      id: "pp1",
      title: "Cache paper",
      authors: [],
      year: null,
      venue: null,
      doi: "10.1/x",
      licence: null,
      question_id: null,
      note_count: 0,
      version: 1,
    },
  ],
  "GET /api/claims/c1": CLAIM,
  "GET /api/claim/c1/trace": { steps: [] },
  "GET /api/claim/c1/links": { groups: [] },
};

test("filters claims by the paper behind them", async () => {
  fakeServer(CLAIM_SERVER);
  const person = renderApp("/projects/p1/claims");
  await person.click(await screen.findByRole("button", { name: "Filter by paper" }));
  expect(await screen.findByText("Cache paper")).toBeDefined();
});

test("offers no way to mark a proof while nothing can save it", async () => {
  fakeServer(CLAIM_SERVER);
  renderApp("/projects/p1/claims/c1");
  expect(await screen.findByRole("button", { name: "Reword the claim" })).toBeDefined();
  expect(screen.queryByRole("button", { name: /Speaks against/ })).toBeNull();
});

test("puts a ticket into an epic and links to it", async () => {
  const ticket = {
    id: "t1",
    project_id: "p1",
    key: "RB-1",
    title: "Build cache",
    description: "",
    side: "engineering",
    checks: [],
    state: "todo",
    state_since: "2027-01-01T00:00:00+00:00",
    priority: "normal",
    reason: "",
    needs: [],
    parent: null,
    subtasks: [],
    sprint: null,
    epic_id: null,
    block: null,
    can_start: true,
    version: 2,
    history: [],
  };
  let saved = ticket as Omit<typeof ticket, "epic_id"> & { epic_id: string | null };
  const changes = fakeServer({
    "GET /api/projects/p1": { ...PROJECT, uses_epics: true },
    "GET /api/projects/p1/sprints": [],
    "GET /api/projects/p1/epics": [
      {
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
      },
    ],
    "GET /api/tickets/t1": () => saved,
    "GET /api/ticket/t1/links": { groups: [] },
    "PATCH /api/tickets/t1": () => {
      saved = { ...saved, epic_id: "ep1", version: 3 };
      return saved;
    },
  });
  const person = renderApp("/projects/p1/tickets/t1");
  await person.selectOptions(await screen.findByRole("combobox", { name: "Epic" }), "ep1");
  expect(await screen.findByRole("link", { name: "Open the epic" })).toBeDefined();
  expect(changes[0]?.body).toEqual({ epic_id: "ep1", version: 2 });
});

test("links an epic's tickets and outcomes to their own pages", async () => {
  const epic = {
    id: "ep1",
    number: "RB-E1",
    title: "Cache epic",
    goal: "",
    done_when: "",
    stop_when: "",
    state: "not_started",
    stopped_reason: null,
    tickets_by_sprint: [
      {
        sprint_id: null,
        sprint_title: "In no sprint",
        tickets: [{ id: "t1", key: "RB-1", title: "Build cache", state: "todo" }],
      },
    ],
    outcomes: { claim: [{ id: "c1", title: "Caching halves latency", state: "draft" }] },
    version: 1,
  };
  fakeServer({
    "GET /api/projects/p1": PROJECT,
    "GET /api/projects/p1/epics": [epic],
    "GET /api/epics/ep1": epic,
    "GET /api/epic/ep1/links": { groups: [] },
  });
  renderApp("/projects/p1/epics/ep1");
  const outcome = await screen.findByRole("link", { name: "Caching halves latency" });
  expect(outcome.getAttribute("href")).toBe("/projects/p1/claims/c1");
  const ticket = screen.getByRole("link", { name: "RB-1 Build cache", hidden: true });
  expect(ticket.getAttribute("href")).toBe("/projects/p1/tickets/t1");
});
