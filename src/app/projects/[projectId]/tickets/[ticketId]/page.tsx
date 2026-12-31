import { TicketView } from "@/features/tickets/ticket/TicketView";

export default async function Page({
  params,
}: PageProps<"/projects/[projectId]/tickets/[ticketId]">) {
  const { projectId, ticketId } = await params;
  return <TicketView key={ticketId} projectId={projectId} ticketId={ticketId} />;
}
