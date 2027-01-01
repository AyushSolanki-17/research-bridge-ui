"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PartOff } from "@/components/layout/PartOff";
import { AddLinkDialog } from "@/components/records/AddLinkDialog";
import { LinkedRecords } from "@/components/records/LinkedRecords";
import { toLinkGroups, useLinks } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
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
import type { DecisionRecord, HypothesisRecord, QuestionRecord } from "./data/research";
import { type QuestionPage as QuestionPageData, QuestionView } from "./QuestionView";
import { type Linked, pathsOf } from "./research";

function linksOf(projectId: string, groups: LinkGroup[], kind: string): Linked[] {
  const group = groups.find((item) => item.kind === kind);
  if (!group) return [];
  const base = `/projects/${projectId}`;
  return group.items.map((item: LinkItem) => ({
    id: item.id,
    title: item.title,
    href: recordAddress(projectId, kind, item.id) ?? base,
    ...(item.state ? { detail: item.state } : {}),
  }));
}

function buildQuestionPage(
  projectId: string,
  questionId: string,
  question: QuestionRecord,
  hypotheses: HypothesisRecord[],
  decisions: DecisionRecord[],
  groups: LinkGroup[],
): QuestionPageData {
  return {
    question,
    hypotheses: hypotheses.filter((item) => item.question_id === questionId),
    evidence: [],
    claims: linksOf(projectId, groups, "claim"),
    ideas: linksOf(projectId, groups, "idea"),
    papers: { linked: linksOf(projectId, groups, "paper") },
    experiments: linksOf(projectId, groups, "experiment").map((item) => ({
      ...item,
      state: { kind: "experiment" as const, state: "planned" as const },
    })),
    tickets: linksOf(projectId, groups, "ticket").map((item) => ({
      ...item,
      state: { kind: "ticket" as const, state: "todo" as const },
    })),
    decisions: decisions.filter((item) => item.question_id === questionId),
    notes: {},
  };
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
  const experimentId = useSearchParams().get("experiment");
  const [isLinking, setIsLinking] = useState(false);
  const joined = joinLoaded({ project, question, hypotheses, decisions, links });
  const base = `/projects/${projectId}`;

  if (project.status === "ready" && !project.value.parts.includes("research")) {
    return (
      <PartOff
        title="Research question"
        description="Track research questions, hypotheses and decisions for this project."
        settingsHref={`${base}/settings`}
      />
    );
  }

  const data =
    joined.status === "ready"
      ? {
          status: "ready" as const,
          value: buildQuestionPage(
            projectId,
            questionId,
            joined.value.question,
            joined.value.hypotheses,
            joined.value.decisions,
            joined.value.links.groups,
          ),
        }
      : joined;

  const crumbs =
    project.status === "ready"
      ? [
          { label: project.value.name, href: base },
          { label: "Questions and decisions", href: `${base}/questions` },
        ]
      : [{ label: "Questions and decisions", href: `${base}/questions` }];

  const linkGroups = links.status === "ready" ? toLinkGroups(projectId, links.value.groups) : [];

  return (
    <>
      <QuestionView
        data={data}
        paths={pathsOf(projectId)}
        crumbs={crumbs}
        startAnswering={Boolean(experimentId)}
        onEdit={async (changes) => {
          if (question.status === "ready") {
            await update.mutateAsync({ ...changes, version: question.value.version });
          }
        }}
        onAnswer={async (answer) => {
          if (question.status === "ready") {
            await update.mutateAsync({
              state: "answered",
              answer,
              version: question.value.version,
            });
          }
        }}
        onDrop={async (dropped_because) => {
          if (question.status === "ready") {
            await update.mutateAsync({
              state: "dropped",
              dropped_because,
              version: question.value.version,
            });
          }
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
      {joined.status === "ready" && (
        <LinkedRecords groups={linkGroups} onAdd={() => setIsLinking(true)} />
      )}
      {isLinking && (
        <AddLinkDialog
          projectId={projectId}
          fromKind="question"
          fromId={questionId}
          onClose={() => setIsLinking(false)}
        />
      )}
    </>
  );
}
