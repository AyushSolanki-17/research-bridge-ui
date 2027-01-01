import { QuestionsPage } from "@/features/research/QuestionsPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/decisions">) {
  const { projectId } = await params;
  return <QuestionsPage key={projectId} projectId={projectId} />;
}
