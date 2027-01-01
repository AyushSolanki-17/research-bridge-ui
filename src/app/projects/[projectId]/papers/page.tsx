import { PapersPage } from "@/features/library/PapersPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/papers">) {
  const { projectId } = await params;
  return <PapersPage key={projectId} projectId={projectId} />;
}
