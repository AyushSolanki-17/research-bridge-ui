/** Made-up epics for the preview pages and tests. */

import type { TicketState } from "@/features/tickets/data/ticket";
import type { EpicList } from "./EpicListView";
import type { EpicPage } from "./EpicView";
import type { Epic, EpicTicket, SprintGroup } from "./epics";

function stateAt(index: number, done: number): TicketState {
  if (index < done) return "done";
  return index === done ? "in_progress" : "todo";
}

/** `count` tickets from `first` on, of which the first `done` are done. */
function tickets(first: number, count: number, done: number): EpicTicket[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `t${first + index}`,
    key: `LDM-${first + index}`,
    title: "Test one more window size",
    state: stateAt(index, done),
  }));
}

const sprint = (id: string, title: string, list: EpicTicket[]): SprintGroup => ({
  sprint_id: id,
  sprint_title: title,
  tickets: list,
});

const epic = (id: string, title: string, more: Partial<Epic> = {}): Epic => ({
  id,
  number: `LDM-${id.toUpperCase()}`,
  title,
  goal: "Read documents of 32,000 words with half the memory, and lose at most one point.",
  done_when: "The code works with windows. Three sizes are tested, 3 runs each.",
  stop_when: "No size stays within one point after 3 runs each. That is a result too.",
  state: "in_progress",
  stopped_reason: null,
  question_id: null,
  decision_id: null,
  tickets_by_sprint: [],
  outcomes: {},
  version: 1,
  ...more,
});

const WINDOWED = epic("e1", "Windowed attention", {
  question_id: "q1",
  decision_id: "d0",
  tickets_by_sprint: [
    sprint("s1", "Working baseline", tickets(9, 4, 4)),
    sprint("s2", "Window experiments", tickets(13, 6, 1)),
  ],
  outcomes: {
    claim: [{ id: "c1", title: "Halves memory with a loss of about two points", state: "draft" }],
    decision: [{ id: "d1", title: "Make the window size a setting", state: "proposed" }],
  },
});

const REASONS = {
  questions: [
    {
      id: "q1",
      title: "Does windowed attention keep accuracy?",
      href: "/projects/ldm/questions/q1",
    },
  ],
  decisions: [{ id: "d0", title: "Use the LongForm dataset", href: "/projects/ldm/decisions/d0" }],
};

export const SAMPLE_EPICS: EpicList = {
  ...REASONS,
  usesEpics: true,
  settingsHref: "/projects/ldm/settings",
  unplaced: { count: 2, href: "/projects/ldm/board" },
  rows: [
    { epic: WINDOWED, href: "/projects/ldm/epics/e1" },
    {
      epic: epic("e2", "Public release", {
        state: "not_started",
        tickets_by_sprint: [sprint("s3", "Public code", tickets(30, 4, 0))],
      }),
      href: "/projects/ldm/epics/e2",
    },
    {
      epic: epic("e3", "The paper", { state: "stopped", stopped_reason: "The venue closed." }),
      href: "/projects/ldm/epics/e3",
    },
  ],
};

export const SAMPLE_EPIC: EpicPage = {
  epic: WINDOWED,
  ...REASONS,
  boardHref: "/projects/ldm/board",
  addTicketHref: "/projects/ldm/board",
  ticketHrefs: "/projects/ldm/tickets",
  sprintHrefs: "/projects/ldm/board?sprint=",
  outcomeHrefs: { c1: "/projects/ldm/claims/c1", d1: "/projects/ldm/decisions/d1" },
};

export const BIG_EPIC: EpicPage = {
  ...SAMPLE_EPIC,
  epic: {
    ...WINDOWED,
    tickets_by_sprint: [sprint("s2", "Window experiments", tickets(1, 60, 12))],
  },
};

export const EMPTY_EPIC: EpicPage = {
  ...SAMPLE_EPIC,
  epic: epic("e4", "A new goal", { state: "not_started", goal: "", done_when: "", stop_when: "" }),
};

export const SAMPLE_CRUMBS = [
  { label: "Projects", href: "/projects" },
  { label: "LDM", href: "/projects/ldm" },
  { label: "Epics", href: "/projects/ldm/epics" },
];
