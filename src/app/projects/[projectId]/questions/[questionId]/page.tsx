import { QuestionPage } from "@/features/research/QuestionPage";

export default async function Page({
  params,
}: PageProps<"/projects/[projectId]/questions/[questionId]">) {
  const { projectId, questionId } = await params;
  return <QuestionPage key={questionId} projectId={projectId} questionId={questionId} />;
}
