"use client";

import { PartOff } from "@/components/layout/PartOff";
import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import {
  useCreateDecision,
  useCreateQuestion,
  useDecisions,
  useHypotheses,
  useQuestions,
} from "./data/queries";
import { QuestionsView, type ResearchList } from "./QuestionsView";
import { pathsOf } from "./research";

/** Page: every research question, hypothesis and decision of one project. */
export function QuestionsPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const questions = useQuestions(projectId);
  const hypotheses = useHypotheses(projectId);
  const decisions = useDecisions(projectId);
  const addQuestion = useCreateQuestion(projectId);
  const addDecision = useCreateDecision(projectId);
  const joined = joinLoaded({ project, questions, hypotheses, decisions });

  const data =
    joined.status === "ready"
      ? {
          status: "ready" as const,
          value: {
            questions: joined.value.questions,
            hypotheses: joined.value.hypotheses,
            decisions: joined.value.decisions,
            notes: {},
          } satisfies ResearchList,
        }
      : joined;

  const base = `/projects/${projectId}`;
  if (project.status === "ready" && !project.value.parts.includes("research")) {
    return (
      <PartOff
        title="Questions and decisions"
        description="Track research questions, hypotheses and decisions for this project."
        settingsHref={`${base}/settings`}
      />
    );
  }
  const crumbs = project.status === "ready" ? [{ label: project.value.name, href: base }] : [];

  return (
    <QuestionsView
      data={data}
      paths={pathsOf(projectId)}
      crumbs={crumbs}
      onAddQuestion={async (question) => {
        await addQuestion.mutateAsync(question);
      }}
      onAddDecision={async (decision) => {
        await addDecision.mutateAsync(decision);
      }}
    />
  );
}
