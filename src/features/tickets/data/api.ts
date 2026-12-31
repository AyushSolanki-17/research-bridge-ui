import { request } from "@/core/api/request";
import type { Side, Ticket, TicketDetails, TicketState, TicketWithHistory } from "./ticket";

export type TicketFilter = { side?: Side; sprint?: string; canStart?: boolean };

export function fetchTickets(
  projectId: string,
  { side, sprint, canStart }: TicketFilter = {},
  signal?: AbortSignal,
): Promise<Ticket[]> {
  const wanted = new URLSearchParams();
  if (side) wanted.set("side", side);
  if (sprint) wanted.set("sprint", sprint);
  if (canStart) wanted.set("can_start", "true");
  const query = wanted.size > 0 ? `?${wanted}` : "";
  const path = `/projects/${encodeURIComponent(projectId)}/tickets${query}`;
  return request(path, signal ? { signal } : {});
}

export function fetchTicket(id: string, signal?: AbortSignal): Promise<TicketWithHistory> {
  return request(`/tickets/${encodeURIComponent(id)}`, signal ? { signal } : {});
}

export function createTicket(projectId: string, details: TicketDetails): Promise<Ticket> {
  return request(`/projects/${projectId}/tickets`, { method: "POST", body: details });
}

// Each change names the version that the person saw. The server refuses an old one.

export function changeTicket(id: string, version: number, details: TicketDetails): Promise<Ticket> {
  return request(`/tickets/${id}`, { method: "PATCH", body: { ...details, version } });
}

export function moveTicket(
  ticket: Ticket,
  to: TicketState,
  before: string | null = null,
): Promise<Ticket> {
  const body = { to, before, version: ticket.version };
  return request(`/tickets/${ticket.id}/move`, { method: "POST", body });
}

export function blockTicket(ticket: Ticket, note: string): Promise<Ticket> {
  const body = { note, version: ticket.version };
  return request(`/tickets/${ticket.id}/block`, { method: "POST", body });
}

export function unblockTicket(ticket: Ticket): Promise<Ticket> {
  return request(`/tickets/${ticket.id}/block?version=${ticket.version}`, { method: "DELETE" });
}
