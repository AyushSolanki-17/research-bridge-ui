import { SprintsView } from "@/features/sprints/SprintsView";

export default async function Page({ params }: PageProps<"/projects/[projectId]/sprints">) {
  const { projectId } = await params;
  return <SprintsView key={projectId} projectId={projectId} />;
}
