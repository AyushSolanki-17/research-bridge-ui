"use client";

import { useRouter } from "next/navigation";
import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useQuestions } from "@/features/research";
import {
  useCreatePaperNote,
  useDeleteProjectPaper,
  usePaperNotes,
  useProjectPaper,
  useUpdateProjectPaper,
} from "./data/queries";
import { type PaperPage, PaperView } from "./PaperView";

/** Page: one paper in a project with its notes and facts. */
export function PaperDetailPage({ projectId, paperId }: { projectId: string; paperId: string }) {
  const router = useRouter();
  const project = useProject(projectId);
  const paper = useProjectPaper(paperId);
  const notes = usePaperNotes(paperId);
  const questions = useQuestions(projectId);
  const addNote = useCreatePaperNote(projectId, paperId);
  const updatePaper = useUpdateProjectPaper(projectId, paperId);
  const removePaper = useDeleteProjectPaper(projectId, paperId);
  const joined = joinLoaded({ project, paper, notes, questions });
  const base = `/projects/${projectId}`;

  const data =
    joined.status === "ready"
      ? {
          status: "ready" as const,
          value: {
            paper: joined.value.paper,
            href: `${base}/papers/${paperId}`,
            notes: joined.value.notes.map((note) => ({ note, author: note.made_by })),
            questions: joined.value.questions.map((question) => ({
              id: question.id,
              text: question.text,
              href: `${base}/questions/${question.id}`,
            })),
            tickets: [],
          } satisfies PaperPage,
        }
      : joined;

  const crumbs =
    project.status === "ready"
      ? [
          { label: project.value.name, href: base },
          { label: "Papers", href: `${base}/papers` },
        ]
      : [{ label: "Papers", href: `${base}/papers` }];

  return (
    <PaperView
      data={data}
      crumbs={crumbs}
      onAddNote={async (note) => {
        await addNote.mutateAsync({ text: note.text, page: note.page });
      }}
      onLinkQuestion={async (questionId) => {
        if (paper.status !== "ready") return;
        await updatePaper.mutateAsync({
          question_id: questionId,
          version: paper.value.version,
        });
      }}
      onRemove={async () => {
        const hasNotes = notes.status === "ready" && notes.value.length > 0;
        await removePaper.mutateAsync(hasNotes);
        router.push(`${base}/papers`);
      }}
    />
  );
}
