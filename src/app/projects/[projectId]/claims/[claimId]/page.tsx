import { ClaimDetailPage } from "@/features/claims/ClaimDetailPage";

export default async function Page({
  params,
}: PageProps<"/projects/[projectId]/claims/[claimId]">) {
  const { projectId, claimId } = await params;
  return <ClaimDetailPage key={claimId} projectId={projectId} claimId={claimId} />;
}
