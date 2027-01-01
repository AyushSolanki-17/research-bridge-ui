import { ExperimentsPage } from "@/features/experiments/ExperimentsPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/experiments">) {
  const { projectId } = await params;
  return <ExperimentsPage key={projectId} projectId={projectId} />;
}
