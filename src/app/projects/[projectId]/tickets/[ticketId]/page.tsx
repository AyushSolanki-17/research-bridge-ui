import { TicketPage } from "@/features/tickets/ticket/TicketPage";

export default async function Page({
  params,
}: PageProps<"/projects/[projectId]/tickets/[ticketId]">) {
  const { projectId, ticketId } = await params;
  return <TicketPage key={ticketId} projectId={projectId} ticketId={ticketId} />;
}
