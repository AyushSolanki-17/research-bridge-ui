"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { InProject } from "@/components/layout/NotInProject";
import { PartOff } from "@/components/layout/PartOff";
import { AddLinkDialog } from "@/components/records/AddLinkDialog";
import { LinkedRecords } from "@/components/records/LinkedRecords";
import { toLinkGroups, useDeleteLink, useLinks } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import { useProject } from "@/features/projects";
import { useQuestions } from "@/features/research";
import {
  useCreatePaperNote,
  useDeleteProjectPaper,
  usePaperNotes,
  useProjectPaper,
  useProjectPapers,
  useUpdateProjectPaper,
} from "./data/queries";
import { type PaperPage, PaperView } from "./PaperView";

/** Page: one paper in a project with its notes and facts. */
export function PaperDetailPage(props: { projectId: string; paperId: string }) {
  const records = useProjectPapers(props.projectId);
  return (
    <InProject records={records} id={props.paperId} what="paper">
      <PaperScreen {...props} />
    </InProject>
  );
}

function PaperScreen({ projectId, paperId }: { projectId: string; paperId: string }) {
  const router = useRouter();
  const project = useProject(projectId);
  const paper = useProjectPaper(paperId);
  const notes = usePaperNotes(paperId);
  const questions = useQuestions(projectId);
  const addNote = useCreatePaperNote(projectId, paperId);
  const updatePaper = useUpdateProjectPaper(projectId, paperId);
  const removePaper = useDeleteProjectPaper(projectId, paperId);
  const links = useLinks("paper", paperId);
  const removeLink = useDeleteLink();
  const [isLinking, setIsLinking] = useState(false);
  const joined = joinLoaded({ project, paper, notes, questions });
  const base = `/projects/${projectId}`;

  if (project.status === "ready" && !project.value.parts.includes("research")) {
    return (
      <PartOff
        title="Papers"
        description="Collect papers by DOI and keep notes on them."
        settingsHref={`${base}/settings`}
      />
    );
  }

  const data =
    joined.status === "ready"
      ? {
          status: "ready" as const,
          value: {
            paper: joined.value.paper,
            href: recordAddress(projectId, "paper", paperId),
            notes: joined.value.notes.map((note) => ({ note, author: note.made_by })),
            questions: joined.value.questions.map((question) => ({
              id: question.id,
              text: question.text,
              href: recordAddress(projectId, "question", question.id) ?? base,
            })),
            tickets: [],
            canLinkNotes: false,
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

  const linkGroups = links.status === "ready" ? toLinkGroups(projectId, links.value.groups) : [];

  return (
    <>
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
      {joined.status === "ready" && (
        <LinkedRecords
          groups={linkGroups}
          onAdd={() => setIsLinking(true)}
          onRemove={(linkId) => removeLink.mutate(linkId)}
        />
      )}
      {isLinking && (
        <AddLinkDialog
          projectId={projectId}
          fromKind="paper"
          fromId={paperId}
          onClose={() => setIsLinking(false)}
        />
      )}
    </>
  );
}
