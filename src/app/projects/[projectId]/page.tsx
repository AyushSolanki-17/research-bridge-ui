import { ProjectPage } from "@/features/projects/project/ProjectPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]">) {
  const { projectId } = await params;
  return <ProjectPage key={projectId} projectId={projectId} />;
}
