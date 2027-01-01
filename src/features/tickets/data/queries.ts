/** Every read and change of tickets, for the pages. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLoadedQuery } from "@/core/api/loaded";
import { ApiError } from "@/core/errors/ApiError";
import { projectKey } from "@/features/projects";
import {
  blockTicket,
  changeTicket,
  createTicket,
  fetchEpicChoices,
  fetchTicket,
  fetchTickets,
  moveTicket,
  putTicketInEpic,
  unblockTicket,
} from "./api";
import { placeTicket, type Ticket, type TicketFilter, type TicketMove } from "./ticket";
import { detailsOf, namesTickets, type TicketForm } from "./ticketForm";

const listsKey = (projectId: string) => [...projectKey(projectId), "ticket-lists"] as const;

export function useTickets(projectId: string, filter: TicketFilter = {}) {
  return useLoadedQuery({
    queryKey: [...listsKey(projectId), filter],
    queryFn: ({ signal }) => fetchTickets(projectId, filter, signal),
  });
}

export function useTicket(projectId: string, ticketId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "ticket", ticketId],
    queryFn: async ({ signal }) => {
      const ticket = await fetchTicket(ticketId, signal);
      // A changed address could show a ticket with another project's links and sprints.
      if (ticket.project_id !== projectId) {
        throw new ApiError(
          "notFound",
          "There is no such ticket in this project. Check the address.",
        );
      }
      return ticket;
    },
  });
}

/**
 * Loads all of the project again after a change. One ticket can free others, and a refusal can mean
 * that this screen is old.
 */
function useReloadProject(projectId: string) {
  const queries = useQueryClient();
  return () => queries.invalidateQueries({ queryKey: projectKey(projectId) });
}

type SavedTicket = {
  form: TicketForm;
  /** The ticket to change, as the person first saw it. Without one, a new ticket is added. */
  ticket?: Pick<Ticket, "id" | "version"> | undefined;
};

export function useSaveTicket(projectId: string) {
  return useMutation({
    mutationFn: async ({ form, ticket }: SavedTicket) => {
      const tickets = namesTickets(form) ? await fetchTickets(projectId, {}) : [];
      const details = detailsOf(form, tickets);
      return ticket
        ? changeTicket(ticket.id, ticket.version, details)
        : createTicket(projectId, details);
    },
    onSettled: useReloadProject(projectId),
  });
}

export function useEpicChoices(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "epic-choices"],
    queryFn: ({ signal }) => fetchEpicChoices(projectId, signal),
  });
}

export function usePutTicketInEpic(projectId: string) {
  return useMutation({
    mutationFn: ({ ticket, epicId }: { ticket: Ticket; epicId: string | null }) =>
      putTicketInEpic(ticket, epicId),
    onSettled: useReloadProject(projectId),
  });
}

/** Moves a card at once, and back if the server refuses. */
export function useMoveTicket(projectId: string) {
  const queries = useQueryClient();
  const reload = useReloadProject(projectId);
  const lists = { queryKey: listsKey(projectId) };
  return useMutation({
    mutationFn: moveTicket,
    onMutate: async (move: TicketMove) => {
      // An answer that is on its way would put the card back for a moment.
      await queries.cancelQueries(lists);
      const before = queries.getQueriesData<Ticket[]>(lists);
      queries.setQueriesData<Ticket[]>(lists, (tickets) => tickets && placeTicket(tickets, move));
      return { before };
    },
    onError: (_error, _move, shown) => {
      for (const [key, tickets] of shown?.before ?? []) queries.setQueryData(key, tickets);
    },
    onSettled: reload,
    meta: { errorTitle: "We could not move the ticket" },
  });
}

export function useBlockTicket(projectId: string) {
  return useMutation({
    mutationFn: ({ ticket, note }: { ticket: Ticket; note: string }) => blockTicket(ticket, note),
    onSettled: useReloadProject(projectId),
  });
}

export function useUnblockTicket(projectId: string) {
  return useMutation({
    mutationFn: unblockTicket,
    onSettled: useReloadProject(projectId),
    meta: { errorTitle: "We could not unblock the ticket" },
  });
}
