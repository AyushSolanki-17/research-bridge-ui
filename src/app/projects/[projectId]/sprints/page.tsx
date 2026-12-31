import { SprintsView } from "@/features/sprints/list/SprintsView";

export default async function Page({ params }: PageProps<"/projects/[projectId]/sprints">) {
  const { projectId } = await params;
  return <SprintsView key={projectId} projectId={projectId} />;
}
