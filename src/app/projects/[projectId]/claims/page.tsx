import { ClaimsPage } from "@/features/claims/ClaimsPage";

export default async function Page({ params }: PageProps<"/projects/[projectId]/claims">) {
  const { projectId } = await params;
  return <ClaimsPage key={projectId} projectId={projectId} />;
}
