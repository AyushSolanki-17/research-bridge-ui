/** What the planning screens show: the order of sprints, one sprint and the timeline. */

export type PlanSprint = {
  id: string;
  title: string;
  href: string;
  state: "ready" | "waiting" | "started" | "done";
  /** The time step. Sprints in one column can run together. */
  column: number;
  detail: string;
  needs: string[];
  frees: string[];
  ticket_count: number;
};

export type SprintTicket = {
  id: string;
  key: string;
  title: string;
  href: string;
  state: "todo" | "in_progress" | "review" | "done" | "blocked";
  note: string | null;
  track: "Engineering" | "Research";
};

export type SprintDetail = {
  id: string;
  title: string;
  goal: string;
  state: PlanSprint["state"];
  dates: "planned" | "active" | "finished";
  start: string | null;
  end: string | null;
  epic: { label: string; href: string } | null;
  tickets: SprintTicket[];
  parts: { name: string; branch: string }[];
  pulls: {
    repository: string;
    label: string | null;
    href: string | null;
    detail: string;
    state: "open" | "merged" | null;
  }[];
  needs: string[];
  frees: string[];
  /** True while an agent works on one of its tickets, so it cannot be finished. */
  is_agent_working: boolean;
};

export type Finishing = {
  sprint: SprintDetail;
  /** Other sprints that unfinished tickets can move to. */
  targets: { id: string; title: string }[];
  /** What finishing changes, besides what is always true. */
  after: { title: string; detail: string }[];
};

export type TimelineItem = {
  id: string;
  kind: "sprint" | "milestone" | "deadline";
  title: string;
  href: string | null;
  start: string | null;
  end: string | null;
  needs: string | null;
  /** How far a sprint is. Milestones and deadlines have none. */
  state: PlanSprint["state"] | null;
};

export type TimelineData = { items: TimelineItem[]; warning: string | null };

export const unfinished = (sprint: SprintDetail) =>
  sprint.tickets.filter((ticket) => ticket.state !== "done");

export function countsOf(tickets: SprintTicket[]) {
  const count = (states: SprintTicket["state"][]) =>
    tickets.filter((ticket) => states.includes(ticket.state)).length;
  return [
    { label: "done", count: count(["done"]) },
    { label: "in review", count: count(["review"]) },
    { label: "in progress", count: count(["in_progress", "blocked"]) },
    { label: "to do", count: count(["todo"]) },
  ];
}

/** Where a day stands between the first and the last day, from 0 to 100. */
export function placeOf(day: string, first: string, last: string): number {
  const span = Date.parse(last) - Date.parse(first);
  return span > 0 ? ((Date.parse(day) - Date.parse(first)) / span) * 100 : 0;
}
