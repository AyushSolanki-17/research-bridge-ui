import { z } from "zod";
import { apiPath, request } from "@/core/api/request";
import {
  type EpicChoice,
  epicChoiceSchema,
  type Ticket,
  type TicketDetails,
  type TicketFilter,
  type TicketMove,
  type TicketWithHistory,
  ticketSchema,
  ticketWithHistorySchema,
} from "./ticket";

export function fetchTickets(
  projectId: string,
  { side, sprint, canStart }: TicketFilter,
  signal?: AbortSignal,
): Promise<Ticket[]> {
  const wanted = new URLSearchParams();
  if (side) wanted.set("side", side);
  if (sprint) wanted.set("sprint", sprint);
  if (canStart) wanted.set("can_start", "true");
  const query = wanted.size > 0 ? `?${wanted}` : "";
  return request(`${apiPath`/projects/${projectId}/tickets`}${query}`, {
    schema: z.array(ticketSchema),
    signal,
  });
}

export function fetchTicket(id: string, signal: AbortSignal): Promise<TicketWithHistory> {
  return request(apiPath`/tickets/${id}`, { schema: ticketWithHistorySchema, signal });
}

export function createTicket(projectId: string, details: TicketDetails): Promise<Ticket> {
  return request(apiPath`/projects/${projectId}/tickets`, {
    schema: ticketSchema,
    method: "POST",
    body: details,
  });
}

// Each change names the version that the person saw. The server refuses an old one.

export function changeTicket(id: string, version: number, details: TicketDetails): Promise<Ticket> {
  return request(apiPath`/tickets/${id}`, {
    schema: ticketSchema,
    method: "PATCH",
    body: { ...details, version },
  });
}

export function fetchEpicChoices(projectId: string, signal?: AbortSignal): Promise<EpicChoice[]> {
  return request(apiPath`/projects/${projectId}/epics`, {
    schema: z.array(epicChoiceSchema),
    signal,
  });
}

export function putTicketInEpic(ticket: Ticket, epicId: string | null): Promise<Ticket> {
  return request(apiPath`/tickets/${ticket.id}`, {
    schema: ticketSchema,
    method: "PATCH",
    body: { epic_id: epicId, version: ticket.version },
  });
}

export function moveTicket({ ticket, to, before }: TicketMove): Promise<Ticket> {
  return request(apiPath`/tickets/${ticket.id}/move`, {
    schema: ticketSchema,
    method: "POST",
    body: { to, before, version: ticket.version },
  });
}

export function blockTicket(ticket: Ticket, note: string): Promise<Ticket> {
  return request(apiPath`/tickets/${ticket.id}/block`, {
    schema: ticketSchema,
    method: "POST",
    body: { note, version: ticket.version },
  });
}

export function unblockTicket(ticket: Ticket): Promise<Ticket> {
  return request(apiPath`/tickets/${ticket.id}/block?version=${ticket.version}`, {
    schema: ticketSchema,
    method: "DELETE",
  });
}
