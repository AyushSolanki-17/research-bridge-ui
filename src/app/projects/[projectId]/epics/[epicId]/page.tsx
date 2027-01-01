import { EpicDetailPage } from "@/features/epics/EpicDetailPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/epics/[epicId]">) {
  const { projectId, epicId } = await params;
  return <EpicDetailPage key={epicId} projectId={projectId} epicId={epicId} />;
}
