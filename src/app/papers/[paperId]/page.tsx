import { PaperView } from "@/features/papers/PaperView";

export default async function Page({ params }: PageProps<"/papers/[paperId]">) {
  const { paperId } = await params;
  return <PaperView key={paperId} paperId={paperId} />;
}
