import { SprintsPage } from "@/features/sprints/list/SprintsPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/sprints">) {
  const { projectId } = await params;
  return <SprintsPage key={projectId} projectId={projectId} />;
}
