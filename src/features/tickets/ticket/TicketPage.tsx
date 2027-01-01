"use client";

import { useState } from "react";
import { AddLinkDialog } from "@/components/records/AddLinkDialog";
import { LinkedRecords } from "@/components/records/LinkedRecords";
import { toLinkGroups, useDeleteLink, useLinks } from "@/components/records/useLinks";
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

/** Page: one ticket, everything that can be done with it, and its linked records. */
export function TicketPage({ projectId, ticketId }: TicketPageProps) {
  const ticket = useTicket(projectId, ticketId);
  const project = useProject(projectId);
  const sprints = useSprints(projectId);
  const links = useLinks("ticket", ticketId);
  const removeLink = useDeleteLink();
  const [isLinking, setIsLinking] = useState(false);
  const save = useSaveTicket(projectId);
  const move = useMoveTicket(projectId);
  const block = useBlockTicket(projectId);
  const unblock = useUnblockTicket(projectId);
  const linkGroups = links.status === "ready" ? toLinkGroups(projectId, links.value.groups) : [];
  return (
    <>
      <TicketView
        data={joinLoaded({ ticket, project, sprints })}
        boardHref={`/projects/${encodeURIComponent(projectId)}/board`}
        isBusy={move.isPending || block.isPending || unblock.isPending}
        onSave={(form, edited) => save.mutateAsync({ form, ticket: edited })}
        onMove={(moved, to) => move.mutate({ ticket: moved, to, before: null })}
        onBlock={(blocked, note) => block.mutateAsync({ ticket: blocked, note })}
        onUnblock={(blocked) => unblock.mutate(blocked)}
      />
      {ticket.status === "ready" && (
        <LinkedRecords
          groups={linkGroups}
          onAdd={() => setIsLinking(true)}
          onRemove={(linkId) => removeLink.mutate(linkId)}
        />
      )}
      {isLinking && (
        <AddLinkDialog
          projectId={projectId}
          fromKind="ticket"
          fromId={ticketId}
          onClose={() => setIsLinking(false)}
        />
      )}
    </>
  );
}
