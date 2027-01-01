import { PaperDetailPage } from "@/features/library/PaperDetailPage";

export default async function Page({
  params,
}: PageProps<"/projects/[projectId]/papers/[paperId]">) {
  const { projectId, paperId } = await params;
  return <PaperDetailPage key={paperId} projectId={projectId} paperId={paperId} />;
}
