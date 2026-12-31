import { TicketListPage } from "@/features/tickets/list/TicketListPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/tickets">) {
  const { projectId } = await params;
  return <TicketListPage key={projectId} projectId={projectId} />;
}
