import { PaperPage } from "@/features/paper-search/paper/PaperPage";

export default async function Page({ params }: PageProps<"/papers/[paperId]">) {
  const { paperId } = await params;
  return <PaperPage key={paperId} paperId={paperId} />;
}
