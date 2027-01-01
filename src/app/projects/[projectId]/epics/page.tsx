import { EpicsPage } from "@/features/epics/EpicsPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/epics">) {
  const { projectId } = await params;
  return <EpicsPage key={projectId} projectId={projectId} />;
}
