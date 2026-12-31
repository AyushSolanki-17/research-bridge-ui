"use client";

import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useTickets } from "../data/queries";
import { TicketListView } from "./TicketListView";

/** Page: every ticket of one project. */
export function TicketListPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const tickets = useTickets(projectId);
  return <TicketListView data={joinLoaded({ project, tickets })} />;
}
