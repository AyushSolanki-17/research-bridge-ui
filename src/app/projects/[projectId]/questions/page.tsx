import { QuestionsPage } from "@/features/research/QuestionsPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/questions">) {
  const { projectId } = await params;
  return <QuestionsPage key={projectId} projectId={projectId} />;
}
