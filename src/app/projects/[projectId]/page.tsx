import { ProjectView } from "@/features/projects/ProjectView";

export default async function Page({ params }: PageProps<"/projects/[projectId]">) {
  const { projectId } = await params;
  return <ProjectView key={projectId} projectId={projectId} />;
}
