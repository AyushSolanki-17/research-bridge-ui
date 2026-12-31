/** Made-up sprints and dates, for the preview pages and tests. */

import type { Finishing, PlanSprint, SprintDetail, SprintTicket, TimelineData } from "./plan";

const HREF = "/preview/sprints/sprint";

function sprint(
  id: string,
  title: string,
  state: PlanSprint["state"],
  column: number,
  detail: string,
  needs: string[],
  frees: string[],
  ticket_count: number,
): PlanSprint {
  return { id, title, href: HREF, state, column, detail, needs, frees, ticket_count };
}

export const SAMPLE_FLOW: PlanSprint[] = [
  sprint("s1", "Working baseline", "done", 0, "4 tickets done", [], ["Window experiments"], 4),
  sprint(
    "s2",
    "Window experiments",
    "started",
    1,
    "1 of 6 tickets done",
    ["Working baseline"],
    ["Paper figures"],
    6,
  ),
  sprint("s3", "Public code", "ready", 1, "3 tickets · nobody yet", ["Working baseline"], [], 3),
  sprint(
    "s4",
    "Paper figures",
    "waiting",
    2,
    "Waits for Window experiments",
    ["Window experiments"],
    [],
    2,
  ),
];

function ticket(
  key: string,
  title: string,
  state: SprintTicket["state"],
  note: string | null,
  track: SprintTicket["track"] = "Engineering",
): SprintTicket {
  return { id: key, key, title, href: HREF, state, note, track };
}

export const SAMPLE_SPRINT: SprintDetail = {
  id: "s2",
  title: "Window experiments",
  goal: "Find the smallest window that keeps accuracy within one point.",
  state: "started",
  dates: "active",
  start: "2026-12-14",
  end: "2027-01-09",
  epic: { label: "Epic: Long documents", href: HREF },
  tickets: [
    ticket("LDM-11", "Load the LongForm dataset", "done", "Codex"),
    ticket("LDM-12", "Add windowed attention", "review", "Needs LDM-11"),
    ticket("LDM-13", "Compare window sizes", "done", "Needs LDM-12", "Research"),
    ticket("LDM-14", "Write the memory test", "blocked", "Blocked by an agent’s question"),
    ticket("LDM-15", "Tidy the config", "todo", "Can run at any time"),
    ticket("LDM-16", "Plot memory against length", "todo", "Needs LDM-13", "Research"),
  ],
  parts: [
    { name: "Model", branch: "windowed-attention" },
    { name: "Tests", branch: "memory-test" },
  ],
  pulls: [
    { repository: "ldm-code", label: "31", href: HREF, detail: "1 check failed", state: "open" },
    {
      repository: "ldm-paper",
      label: null,
      href: null,
      detail: "No pull request yet",
      state: null,
    },
  ],
  needs: ["Working baseline (Done)"],
  frees: ["Paper figures"],
  is_agent_working: false,
};

export const SAMPLE_FINISHING: Finishing = {
  sprint: {
    ...SAMPLE_SPRINT,
    tickets: SAMPLE_SPRINT.tickets.map((item) =>
      item.key === "LDM-12" ? { ...item, state: "done" } : item,
    ),
  },
  targets: [
    { id: "s3", title: "Public code" },
    { id: "s4", title: "Paper figures" },
  ],
  after: [
    { title: "“Paper figures” becomes ready", detail: "It was waiting only for this sprint" },
  ],
};

function dated(
  id: string,
  kind: "sprint" | "milestone" | "deadline",
  title: string,
  start: string | null,
  end: string,
  needs: string | null = null,
  state: TimelineData["items"][number]["state"] = null,
) {
  return { id, kind, title, href: kind === "sprint" ? HREF : null, start, end, needs, state };
}

export const SAMPLE_TIMELINE: TimelineData = {
  items: [
    dated("a", "sprint", "Working baseline", "2026-12-01", "2026-12-12", null, "done"),
    dated(
      "b",
      "sprint",
      "Window experiments",
      "2026-12-14",
      "2027-01-09",
      "Working baseline",
      "started",
    ),
    dated("c", "milestone", "Window size chosen", null, "2027-01-12"),
    dated("d", "sprint", "Public code", "2026-12-18", "2027-01-15", "Working baseline", "ready"),
    dated(
      "e",
      "sprint",
      "Paper figures",
      "2027-01-09",
      "2027-01-30",
      "Window experiments",
      "waiting",
    ),
    dated("f", "deadline", "Paper due", null, "2027-03-14", "Everything except Public code"),
  ],
  warning: "If “Window experiments” ends more than 9 days late, the figures and results overlap.",
};
