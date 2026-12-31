import { Suspense } from "react";
import { BoardPage } from "@/features/tickets/board/BoardPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/board">) {
  const { projectId } = await params;
  // The filter is read from the address, which only the browser knows.
  return (
    <Suspense>
      <BoardPage key={projectId} projectId={projectId} />
    </Suspense>
  );
}
