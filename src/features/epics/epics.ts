/** Epics: big goals that group tickets over several sprints, as the server sends them. */

import type { STATE_LOOKS } from "@/components/records/states";
import type { TicketState } from "@/features/tickets/data/ticket";

export type EpicTicket = { id: string; key: string; title: string; state: TicketState };

export type SprintGroup = {
  sprint_id: string | null;
  sprint_title: string;
  tickets: EpicTicket[];
};

export type Outcome = { id: string; title: string; state: string | null };

export type Epic = {
  id: string;
  number: string;
  title: string;
  goal: string;
  done_when: string;
  stop_when: string;
  question_id: string | null;
  decision_id: string | null;
  state: keyof typeof STATE_LOOKS.epic;
  stopped_reason: string | null;
  tickets_by_sprint: SprintGroup[];
  /** By kind: claim, decision or artifact. A kind with nothing is left out. */
  outcomes: Record<string, Outcome[]>;
  version: number;
};

/** A question or decision that an epic can exist for. */
export type Reason = { id: string; title: string; href: string };

export type Reasons = { questions: Reason[]; decisions: Reason[] };

export function reasonsOf(epic: Epic, { questions, decisions }: Reasons): Reason[] {
  return [
    ...questions.filter((item) => item.id === epic.question_id),
    ...decisions.filter((item) => item.id === epic.decision_id),
  ];
}

export function doneOf(tickets: EpicTicket[]) {
  return { done: tickets.filter((ticket) => ticket.state === "done").length, all: tickets.length };
}

export function ticketsOf(epic: Epic): EpicTicket[] {
  return epic.tickets_by_sprint.flatMap((group) => group.tickets);
}

/** How far the tickets of one sprint are, in the words of a sprint. */
export function sprintState(tickets: EpicTicket[]): "waiting" | "started" | "done" {
  if (tickets.length > 0 && tickets.every((ticket) => ticket.state === "done")) return "done";
  return tickets.some((ticket) => ticket.state !== "todo") ? "started" : "waiting";
}
