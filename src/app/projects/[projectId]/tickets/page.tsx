import { TicketListView } from "@/features/tickets/list/TicketListView";

export default async function Page({ params }: PageProps<"/projects/[projectId]/tickets">) {
  const { projectId } = await params;
  return <TicketListView key={projectId} projectId={projectId} />;
}
