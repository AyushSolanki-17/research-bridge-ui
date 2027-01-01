import { ExperimentDetailPage } from "@/features/experiments/ExperimentDetailPage";

export default async function Page({
  params,
}: PageProps<"/projects/[projectId]/experiments/[experimentId]">) {
  const { projectId, experimentId } = await params;
  return (
    <ExperimentDetailPage key={experimentId} projectId={projectId} experimentId={experimentId} />
  );
}
