import Link from "next/link";
import { DataTable } from "@/components/data/DataTable";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { PageHeader } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import type { Project } from "@/features/projects";
import { PRIORITY_NAMES, STATE_NAMES, type Ticket, ticketAddress } from "../data/ticket";
import { SideMark } from "../TicketFacts";

type TicketList = { project: Project; tickets: Ticket[] };

/** View: every ticket of a project in one table. */
export function TicketListView({ data }: { data: Loaded<TicketList> }) {
  return (
    <LoadedView
      data={data}
      label="Loading the tickets…"
      errorTitle="We could not load the tickets"
      wayOut={{ label: "Open your projects", href: "/projects" }}
    >
      {(list) => <ReadyList {...list} />}
    </LoadedView>
  );
}

function ReadyList({ project, tickets }: TicketList) {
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
