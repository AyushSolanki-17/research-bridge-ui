"use client";

import Link from "next/link";
import { useCallback } from "react";
import { DataTable } from "@/components/data/DataTable";
import { ErrorMessage, Loading, Note } from "@/components/feedback/Messages";
import { PageHeader } from "@/components/layout/Page";
import { useLoaded } from "@/core/api/useLoaded";
import { fetchProject } from "@/features/projects/data/api";
import { fetchTickets } from "../data/api";
import { PRIORITY_NAMES, STATE_NAMES, ticketAddress } from "../data/ticket";
import { SideMark } from "../TicketFacts";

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
