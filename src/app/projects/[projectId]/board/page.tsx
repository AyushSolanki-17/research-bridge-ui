import { Suspense } from "react";
import { BoardView } from "@/features/tickets/board/BoardView";

export default async function Page({ params }: PageProps<"/projects/[projectId]/board">) {
  const { projectId } = await params;
  // The filter is read from the address, which only the browser knows.
  return (
    <Suspense>
      <BoardView key={projectId} projectId={projectId} />
    </Suspense>
  );
}
