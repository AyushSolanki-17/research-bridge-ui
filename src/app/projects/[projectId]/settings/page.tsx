import { ProjectSettingsPage } from "@/features/settings/ProjectSettingsPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/settings">) {
  const { projectId } = await params;
  return <ProjectSettingsPage key={projectId} projectId={projectId} />;
}
