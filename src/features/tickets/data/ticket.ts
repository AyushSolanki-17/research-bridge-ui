/** Tickets as the server sends them, the words for them, and their order. */

import { z } from "zod";
import { wrongField } from "@/core/errors/ApiError";
import { recordAddress } from "@/core/recordAddress";
import type { Project } from "@/features/projects";

const stateSchema = z.enum(["todo", "in_progress", "review", "done"]);
export const sideSchema = z.enum(["research", "engineering", "shared"]);
export const prioritySchema = z.enum(["high", "normal", "low"]);

/** Another ticket, with enough to show and open it. */
const linkSchema = z.object({
  id: z.string(),
  key: z.string(),
  title: z.string(),
  state: stateSchema,
});

export const ticketSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  key: z.string(),
  title: z.string(),
  description: z.string(),
  side: sideSchema,
  checks: z.array(z.string()),
  state: stateSchema,
  state_since: z.string(),
  priority: prioritySchema,
  reason: z.string(),
  needs: z.array(linkSchema),
  parent: linkSchema.nullable(),
  subtasks: z.array(linkSchema),
  sprint: z.object({ id: z.string(), title: z.string() }).nullable(),
  epic_id: z.string().nullish(),
  block: z.object({ note: z.string(), since: z.string() }).nullable(),
  can_start: z.boolean(),
  /** Grows with each change. A change names the version that the person saw. */
  version: z.number(),
});

const fieldValueSchema = z.union([z.string(), z.number(), z.array(z.string()), z.null()]);

const historyLineSchema = z.object({
  at: z.string(),
  text: z.string(),
  changes: z.array(
    z.object({ field: z.string(), before: fieldValueSchema, after: fieldValueSchema }),
  ),
});

const recordSchema = z.object({
  id: z.string(),
  title: z.string(),
  detail: z.string().nullish(),
  /** A note is read on its paper's page. */
  paper_id: z.string().optional(),
});

/** An epic, as far as a ticket needs it: what it can be put into. */
export const epicChoiceSchema = z.object({ id: z.string(), title: z.string() });
export type EpicChoice = z.infer<typeof epicChoiceSchema>;

const linkedKindSchema = z.enum(["epic", "notes", "claims", "runs", "artifacts"]);

export const ticketWithHistorySchema = ticketSchema.extend({
  history: z.array(historyLineSchema),
  /** What else belongs to the ticket. Left out by a server that does not send it yet. */
  linked: z.partialRecord(linkedKindSchema, z.array(recordSchema)).optional(),
});

export type TicketState = z.infer<typeof stateSchema>;
export type Side = z.infer<typeof sideSchema>;
export type Priority = z.infer<typeof prioritySchema>;
export type TicketLink = z.infer<typeof linkSchema>;
export type Ticket = z.infer<typeof ticketSchema>;
export type HistoryLine = z.infer<typeof historyLineSchema>;
export type LinkedKind = z.infer<typeof linkedKindSchema>;
export type TicketRecord = z.infer<typeof recordSchema>;
export type TicketWithHistory = z.infer<typeof ticketWithHistorySchema>;
export type TicketLinked = NonNullable<TicketWithHistory["linked"]>;

export type TicketFilter = { side?: Side; sprint?: string; canStart?: boolean };

/** One step on the board. `before` is the ticket that comes after it, or null for the end. */
export type TicketMove = { ticket: Ticket; to: TicketState; before: string | null };

/** What the server needs to save a ticket. */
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

export const STATES = stateSchema.options;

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
  return recordAddress(ticket.project_id, "ticket", ticket.id);
}

/** Puts a ticket in its new place, as the server will do. A list without it stays the same. */
export function placeTicket(tickets: Ticket[], { ticket, to, before }: TicketMove): Ticket[] {
  const others = tickets.filter((other) => other.id !== ticket.id);
  if (others.length === tickets.length) return tickets;
  const index = others.findIndex((other) => other.id === before);
  const place = index === -1 ? others.length : index;
  return others.toSpliced(place, 0, { ...ticket, state: to });
}

/** Finds the tickets that a person named, such as "RB-1, RB-2". Throws at that field for an unknown one. */
export function findByKeys(field: string, text: string, tickets: Ticket[]): string[] {
  const idByKey = new Map(tickets.map((ticket) => [ticket.key, ticket.id]));
  const keys = text
    .toUpperCase()
    .split(/[\s,]+/)
    .filter(Boolean);
  return keys.map((key) => {
    const id = idByKey.get(key);
    if (!id)
      throw wrongField(field, `There is no ticket ${key} in this project. Check the number.`);
    return id;
  });
}
