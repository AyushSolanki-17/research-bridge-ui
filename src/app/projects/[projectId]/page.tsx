import { ProjectView } from "@/features/projects/project/ProjectView";

export default async function Page({ params }: PageProps<"/projects/[projectId]">) {
  const { projectId } = await params;
  return <ProjectView key={projectId} projectId={projectId} />;
}
