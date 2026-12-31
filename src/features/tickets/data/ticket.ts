/** The types of tickets, as the server sends them, the words for them, and their order. */

import type { Project } from "@/features/projects/data/project";

export type TicketState = "todo" | "in_progress" | "review" | "done";
export type Side = "research" | "engineering" | "shared";
export type Priority = "high" | "normal" | "low";

/** Another ticket, with enough to show and open it. */
export type TicketLink = { id: string; key: string; title: string; state: TicketState };

export type Ticket = {
  id: string;
  project_id: string;
  key: string;
  title: string;
  description: string;
  side: Side;
  checks: string[];
  state: TicketState;
  state_since: string;
  priority: Priority;
  reason: string;
  needs: TicketLink[];
  parent: TicketLink | null;
  subtasks: TicketLink[];
  sprint: { id: string; title: string } | null;
  block: { note: string; since: string } | null;
  can_start: boolean;
  version: number;
};

type FieldValue = string | number | string[] | null;

export type HistoryLine = {
  at: string;
  person_id: string;
  text: string;
  changes: { field: string; before: FieldValue; after: FieldValue }[];
};

export type LinkedKind = "epic" | "notes" | "claims" | "runs" | "artifacts";

export type TicketRecord = {
  id: string;
  title: string;
  detail?: string | null;
  /** A note is read on its paper's page. */
  paper_id?: string;
};

/** What else belongs to a ticket. */
export type TicketLinked = Partial<Record<LinkedKind, TicketRecord[]>>;

export type TicketWithHistory = Ticket & {
  history: HistoryLine[];
  /** Left out by a server that does not send it yet. */
  linked?: TicketLinked;
};

/** What a person writes about a ticket. */
export type TicketDetails = Pick<
  Ticket,
  "title" | "description" | "side" | "checks" | "priority"
> & {
  /** Left out when research is off, so that a hidden reason is kept. */
  reason?: string;
  needs: string[];
  parent_id: string | null;
  sprint_id: string | null;
};

export const STATES: TicketState[] = ["todo", "in_progress", "review", "done"];

export const STATE_NAMES: Record<TicketState, string> = {
  todo: "To do",
  in_progress: "In progress",
  review: "Review",
  done: "Done",
};

export const SIDE_NAMES: Record<Side, string> = {
  research: "Research",
  engineering: "Engineering",
  shared: "Shared",
};

export const PRIORITY_NAMES: Record<Priority, string> = {
  high: "High priority",
  normal: "Normal priority",
  low: "Low priority",
};

/** The step before and after a state, for the buttons. The server decides whether it is allowed. */
export function neighbours(state: TicketState) {
  const step = STATES.indexOf(state);
  return { back: STATES[step - 1], next: STATES[step + 1] };
}

/** The sides that a ticket of this project can have. */
export function sidesOf(project: Project): Side[] {
  return [...project.parts, "shared"];
}

export function ticketAddress(ticket: Pick<Ticket, "id" | "project_id">): string {
  return `/projects/${ticket.project_id}/tickets/${ticket.id}`;
}

/** Puts one ticket in another place of the list, as the server will do. */
export function placeTicket(
  tickets: Ticket[],
  moved: Ticket,
  to: TicketState,
  before: string | null,
): Ticket[] {
  const others = tickets.filter((ticket) => ticket.id !== moved.id);
  const index = others.findIndex((ticket) => ticket.id === before);
  const place = index === -1 ? others.length : index;
  return others.toSpliced(place, 0, { ...moved, state: to });
}

/** Finds the tickets that a person named, such as "RB-1, RB-2". Throws for an unknown one. */
export function findByKeys(text: string, tickets: Ticket[]): string[] {
  const keys = text
    .toUpperCase()
    .split(/[\s,]+/)
    .filter(Boolean);
  return keys.map((key) => {
    const found = tickets.find((ticket) => ticket.key === key);
    if (!found) throw new Error(`There is no ticket ${key} in this project. Check the number.`);
    return found.id;
  });
}
