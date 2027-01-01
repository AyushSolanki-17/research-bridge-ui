"use client";

import { PartOff } from "@/components/layout/PartOff";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import { useProject } from "@/features/projects";
import { useQuestions } from "@/features/research";
import { useAddProjectPaper, useProjectPapers } from "./data/queries";
import { PaperListView, type PaperRow } from "./PaperListView";

/** Page: the papers of one project. */
export function PapersPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const papers = useProjectPapers(projectId);
  const questions = useQuestions(projectId);
  const add = useAddProjectPaper(projectId);
  const joined = joinLoaded({ project, papers, questions });
  const base = `/projects/${projectId}`;

  const data =
    joined.status === "ready"
      ? (() => {
          const questionMap = new Map(joined.value.questions.map((item) => [item.id, item]));
          const rows: PaperRow[] = joined.value.papers.map((paper) => {
            const linked = paper.question_id ? questionMap.get(paper.question_id) : undefined;
            return {
              paper,
              href: recordAddress(projectId, "paper", paper.id) ?? base,
              ...(linked
                ? {
                    question: {
                      text: linked.text,
                      href: recordAddress(projectId, "question", linked.id) ?? base,
                    },
                  }
                : {}),
            };
          });
          return { status: "ready" as const, value: rows };
        })()
      : joined;

  const crumbs = project.status === "ready" ? [{ label: project.value.name, href: base }] : [];

  if (project.status === "ready" && !project.value.parts.includes("research")) {
    return (
      <PartOff
        title="Papers"
        description="Collect papers by DOI and keep notes on them."
        settingsHref={`${base}/settings`}
      />
    );
  }

  return (
    <PaperListView
      data={data}
      crumbs={crumbs}
      onAdd={async (doi) => {
        await add.mutateAsync({ doi });
      }}
    />
  );
}
