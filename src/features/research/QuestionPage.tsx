"use client";

import { useLinks } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import type { LinkGroup, LinkItem } from "@/core/recordLinks";
import { useProject } from "@/features/projects";
import {
  useCreateHypothesis,
  useDecisions,
  useHypotheses,
  useQuestion,
  useUpdateHypothesis,
  useUpdateQuestion,
} from "./data/queries";
import { type QuestionPage as QuestionPageData, QuestionView } from "./QuestionView";
import { type Linked, pathsOf } from "./research";

function linksOf(groups: LinkGroup[], kind: string, hrefOf: (id: string) => string): Linked[] {
  const group = groups.find((item) => item.kind === kind);
  if (!group) return [];
  return group.items.map((item: LinkItem) => ({
    id: item.id,
    title: item.title,
    href: hrefOf(item.id),
    ...(item.state ? { detail: item.state } : {}),
  }));
}

/** Page: one research question with its hypotheses, decisions and linked records. */
export function QuestionPage({ projectId, questionId }: { projectId: string; questionId: string }) {
  const project = useProject(projectId);
  const question = useQuestion(questionId);
  const hypotheses = useHypotheses(projectId);
  const decisions = useDecisions(projectId);
  const links = useLinks("question", questionId);
  const update = useUpdateQuestion(projectId, questionId);
  const addHypothesis = useCreateHypothesis(projectId);
  const changeHypothesis = useUpdateHypothesis(projectId);
  const joined = joinLoaded({ project, question, hypotheses, decisions, links });

  const base = `/projects/${projectId}`;
  const data =
    joined.status === "ready"
      ? {
          status: "ready" as const,
          value: {
            question: joined.value.question,
            hypotheses: joined.value.hypotheses.filter((item) => item.question_id === questionId),
            evidence: [],
            claims: linksOf(joined.value.links.groups, "claim", (id) => `${base}/claims/${id}`),
            ideas: linksOf(joined.value.links.groups, "idea", (id) => `${base}/ideas/${id}`),
            papers: {
              linked: linksOf(joined.value.links.groups, "paper", (id) => `${base}/papers/${id}`),
            },
            experiments: [],
            tickets: [],
            decisions: joined.value.decisions.filter((item) => item.question_id === questionId),
            notes: {},
          } satisfies QuestionPageData,
        }
      : joined;

  const crumbs =
    project.status === "ready"
      ? [
          { label: project.value.name, href: base },
          { label: "Questions and decisions", href: `${base}/questions` },
        ]
      : [{ label: "Questions and decisions", href: `${base}/questions` }];

  return (
    <QuestionView
      data={data}
      paths={pathsOf(projectId)}
      crumbs={crumbs}
      onEdit={async (changes) => {
        if (question.status !== "ready") return;
        await update.mutateAsync({ ...changes, version: question.value.version });
      }}
      onAnswer={async (answer) => {
        if (question.status !== "ready") return;
        await update.mutateAsync({
          state: "answered",
          answer,
          version: question.value.version,
        });
      }}
      onDrop={async (dropped_because) => {
        if (question.status !== "ready") return;
        await update.mutateAsync({
          state: "dropped",
          dropped_because,
          version: question.value.version,
        });
      }}
      onAddHypothesis={async (hypothesis) => {
        await addHypothesis.mutateAsync({ question_id: questionId, text: hypothesis.text });
      }}
      onChangeHypothesis={async (hypothesis, changes) => {
        await changeHypothesis.mutateAsync({
          id: hypothesis.id,
          body: { text: changes.text, state: changes.state, version: hypothesis.version },
        });
      }}
    />
  );
}
