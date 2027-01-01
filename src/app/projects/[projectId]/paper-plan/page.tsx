import { PaperPlanPage } from "@/features/manuscripts/PaperPlanPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/paper-plan">) {
  const { projectId } = await params;
  return <PaperPlanPage key={projectId} projectId={projectId} />;
}
