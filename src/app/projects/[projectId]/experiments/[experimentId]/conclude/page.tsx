import { ConcludePage } from "@/features/experiments/ConcludePage";

export default async function Page({
  params,
}: PageProps<"/projects/[projectId]/experiments/[experimentId]/conclude">) {
  const { projectId, experimentId } = await params;
  return <ConcludePage key={experimentId} projectId={projectId} experimentId={experimentId} />;
}
