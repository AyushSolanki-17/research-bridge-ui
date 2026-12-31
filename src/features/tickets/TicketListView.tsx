"use client";

import Link from "next/link";
import { useCallback } from "react";
import { DataTable } from "@/components/ui/DataTable";
import { ErrorMessage, Loading, Note } from "@/components/ui/Messages";
import { PageHeader } from "@/components/ui/Page";
import { fetchProject } from "@/features/projects/api";
import { useLoaded } from "@/lib/useLoaded";
import { fetchTickets } from "./api";
import { SideMark } from "./TicketFacts";
import { PRIORITY_NAMES, STATE_NAMES, ticketAddress } from "./ticket";

/** Every ticket of a project in one table. */
export function TicketListView({ projectId }: { projectId: string }) {
  const load = useCallback(
    async (signal: AbortSignal) => {
      const [project, tickets] = await Promise.all([
        fetchProject(projectId, signal),
        fetchTickets(projectId, {}, signal),
      ]);
      return { project, tickets };
    },
    [projectId],
  );
  const { state } = useLoaded(load);
  if (state.status === "loading") return <Loading>Loading the tickets…</Loading>;
  if (state.status === "failed") return <ErrorMessage error={state.error} />;
  const { project, tickets } = state.value;
  return (
    <>
      <PageHeader
        title="Tickets"
        crumbs={[
          { label: "Projects", href: "/projects" },
          { label: project.short_name, href: `/projects/${project.id}` },
        ]}
      />
      {tickets.length === 0 && <Note>No tickets yet. Add the first one on the board.</Note>}
      {tickets.length > 0 && (
        <DataTable
          label="All tickets"
          items={tickets}
          keyOf={(ticket) => ticket.id}
          columns={[
            { heading: "Number", cell: (ticket) => ticket.key },
            {
              heading: "Title",
              cell: (ticket) => <Link href={ticketAddress(ticket)}>{ticket.title}</Link>,
            },
            { heading: "State", cell: (ticket) => STATE_NAMES[ticket.state] },
            { heading: "Side", cell: (ticket) => <SideMark side={ticket.side} /> },
            { heading: "Priority", cell: (ticket) => PRIORITY_NAMES[ticket.priority] },
            { heading: "Sprint", cell: (ticket) => ticket.sprint?.title ?? "None" },
          ]}
        />
      )}
    </>
  );
}
