import { DecisionPage } from "@/features/research/DecisionPage";

export default async function Page({
  params,
}: PageProps<"/projects/[projectId]/decisions/[decisionId]">) {
  const { projectId, decisionId } = await params;
  return <DecisionPage key={decisionId} projectId={projectId} decisionId={decisionId} />;
}
