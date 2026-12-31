"use client";

import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useSprints } from "@/features/sprints";
import {
  useBlockTicket,
  useMoveTicket,
  useSaveTicket,
  useTicket,
  useUnblockTicket,
} from "../data/queries";
import { TicketView } from "./TicketView";

type TicketPageProps = { projectId: string; ticketId: string };

/** Page: one ticket and everything that can be done with it. */
export function TicketPage({ projectId, ticketId }: TicketPageProps) {
  const ticket = useTicket(projectId, ticketId);
  const project = useProject(projectId);
  const sprints = useSprints(projectId);
  const save = useSaveTicket(projectId);
  const move = useMoveTicket(projectId);
  const block = useBlockTicket(projectId);
  const unblock = useUnblockTicket(projectId);
  return (
    <TicketView
      data={joinLoaded({ ticket, project, sprints })}
      boardHref={`/projects/${encodeURIComponent(projectId)}/board`}
      isBusy={move.isPending || block.isPending || unblock.isPending}
      onSave={(form, edited) => save.mutateAsync({ form, ticket: edited })}
      onMove={(moved, to) => move.mutate({ ticket: moved, to, before: null })}
      onBlock={(blocked, note) => block.mutateAsync({ ticket: blocked, note })}
      onUnblock={(blocked) => unblock.mutate(blocked)}
    />
  );
}
