import { useCallback, useEffect, useRef, useState } from "react";
import { useAction } from "@/core/api/useAction";
import { useLoaded } from "@/core/api/useLoaded";
import { fetchProject } from "@/features/projects/data/api";
import { fetchSprints } from "@/features/sprints/data/api";
import { fetchTickets, moveTicket, type TicketFilter } from "../data/api";
import { placeTicket, STATE_NAMES, type Ticket, type TicketState } from "../data/ticket";

type Move = { ticket: Ticket; to: TicketState; before: string | null };

/** The ID of the link on a card, which takes the focus after a button moved the card. */
export const cardLinkId = (ticketId: string) => `ticket-${ticketId}`;

/** Loads a board and moves its tickets. A card moves at once, and back if the server refuses. */
export function useBoard(projectId: string, { side, sprint, canStart }: TicketFilter) {
  // Apart from the tickets, so that the filter stays on screen while its tickets load.
  const loadFrame = useCallback(
    async (signal: AbortSignal) => {
      const [project, sprints] = await Promise.all([
        fetchProject(projectId, signal),
        fetchSprints(projectId, signal),
      ]);
      return { project, sprints };
    },
    [projectId],
  );
  const loadTickets = useCallback(
    (signal?: AbortSignal) => {
      const filter = {
        ...(side && { side }),
        ...(sprint && { sprint }),
        ...(canStart && { canStart }),
      };
      return fetchTickets(projectId, filter, signal);
    },
    [projectId, side, sprint, canStart],
  );
  const { state: frame } = useLoaded(loadFrame);
  const { state, reload, replace } = useLoaded(loadTickets);
  const { isBusy, error, run } = useAction();
  const [pending, setPending] = useState<Move>();
  const [news, setNews] = useState("");
  const keepFocusOn = useRef<string>(undefined);

  // A card changes its column with `pending`, and its link is then a new element.
  useEffect(() => {
    if (keepFocusOn.current) {
      const link = document.getElementById(cardLinkId(keepFocusOn.current));
      // A card that no longer fits the filter is gone, so the keyboard starts at the top again.
      (link ?? document.querySelector("h1"))?.focus();
    }
    if (!pending) keepFocusOn.current = undefined;
  }, [pending]);

  async function move(change: Move, options?: { keepFocus: boolean }) {
    if (isBusy) return;
    if (options?.keepFocus) keepFocusOn.current = change.ticket.id;
    setNews("");
    setPending(change);
    const isMoved = await run(async () => {
      await moveTicket(change.ticket, change.to, change.before);
      // Finishing one ticket can free others, so all of them are read again.
      replace(await loadTickets());
    });
    setPending(undefined);
    if (isMoved) setNews(`${change.ticket.key} is in ${STATE_NAMES[change.to]}.`);
    else reload();
  }

  const loaded = state.status === "ready" ? state.value : [];
  const tickets = pending
    ? placeTicket(loaded, pending.ticket, pending.to, pending.before)
    : loaded;
  return { frame, state, tickets, isBusy, error, news, move, reload };
}
