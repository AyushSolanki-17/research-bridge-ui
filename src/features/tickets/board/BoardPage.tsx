"use client";

import { useNotices } from "@/components/feedback/noticeList";
import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useSprints } from "@/features/sprints";
import { useMoveTicket, useSaveTicket, useTickets } from "../data/queries";
import { STATE_NAMES, type TicketMove } from "../data/ticket";
import { BoardView } from "./BoardView";
import { useBoardFilter } from "./useBoardFilter";

/** Page: the board of one project, with its filter in the address. */
export function BoardPage({ projectId }: { projectId: string }) {
  const [filter, setFilter] = useBoardFilter();
  const project = useProject(projectId);
  const sprints = useSprints(projectId);
  const tickets = useTickets(projectId, filter);
  const move = useMoveTicket(projectId);
  const save = useSaveTicket(projectId);
  const notices = useNotices();

  function moveCard(change: TicketMove) {
    if (move.isPending) return;
    const isMoved = () => notices.succeed(`${change.ticket.key} is in ${STATE_NAMES[change.to]}.`);
    move.mutate(change, { onSuccess: isMoved });
  }

  return (
    <BoardView
      // Apart from the tickets, so that the filter stays on screen while its tickets load.
      frame={joinLoaded({ project, sprints })}
      tickets={tickets}
      filter={filter}
      isMoving={move.isPending}
      onFilter={setFilter}
      onMove={moveCard}
      onSave={(form) => save.mutateAsync({ form })}
    />
  );
}
