"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { PartOff } from "@/components/layout/PartOff";
import { AddLinkDialog } from "@/components/records/AddLinkDialog";
import { LinkedRecords } from "@/components/records/LinkedRecords";
import { toLinkGroups, useDeleteLink, useLinks } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import type { LinkGroup, LinkItem } from "@/core/recordLinks";
import { useProject } from "@/features/projects";
import {
  useCreateHypothesis,
  useDecisions,
  useHypotheses,
  useQuestion,
  useQuestionExperiments,
  useQuestions,
  useUpdateHypothesis,
  useUpdateQuestion,
} from "./data/queries";
import type {
  DecisionRecord,
  HypothesisRecord,
  QuestionExperiment,
  QuestionRecord,
} from "./data/research";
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

/** The linked experiments, and those that test one of the question's hypotheses. */
function experimentsOf(
  projectId: string,
  groups: LinkGroup[],
  own: HypothesisRecord[],
  experiments: QuestionExperiment[],
): Linked[] {
  const linked = linksOf(projectId, groups, "experiment");
  const testing = experiments
    .filter((item) => own.some((hypothesis) => hypothesis.id === item.hypothesis_id))
    .filter((item) => !linked.some((other) => other.id === item.id))
    .map((item) => ({
      id: item.id,
      title: item.title,
      href: recordAddress(projectId, "experiment", item.id),
      detail: item.state,
    }));
  return [...linked, ...testing];
}

function buildQuestionPage(
  projectId: string,
  questionId: string,
  question: QuestionRecord,
  hypotheses: HypothesisRecord[],
  decisions: DecisionRecord[],
  groups: LinkGroup[],
  experiments: QuestionExperiment[],
): QuestionPageData {
  const own = hypotheses.filter((item) => item.question_id === questionId);
  return {
    question,
    hypotheses: own,
    evidence: [],
    claims: linksOf(projectId, groups, "claim"),
    ideas: linksOf(projectId, groups, "idea"),
    papers: { linked: linksOf(projectId, groups, "paper") },
    experiments: experimentsOf(projectId, groups, own, experiments),
    tickets: linksOf(projectId, groups, "ticket"),
    decisions: decisions.filter((item) => item.question_id === questionId),
    notes: {},
  };
}

function useQuestionActions(projectId: string, questionId: string, version: number | undefined) {
  const update = useUpdateQuestion(projectId, questionId);
  const addHypothesis = useCreateHypothesis(projectId);
  const changeHypothesis = useUpdateHypothesis(projectId);
  return {
    onEdit: async (changes: Parameters<typeof update.mutateAsync>[0]) => {
      if (version !== undefined) await update.mutateAsync({ ...changes, version });
    },
    onAnswer: async (answer: string, behind: string[]) => {
      if (version !== undefined) {
        await update.mutateAsync({ state: "answered", answer, answer_behind: behind, version });
      }
    },
    onDrop: async (dropped_because: string) => {
      if (version !== undefined) {
        await update.mutateAsync({ state: "dropped", dropped_because, version });
      }
    },
    onAddHypothesis: async (h: { text: string }) => {
      await addHypothesis.mutateAsync({ question_id: questionId, text: h.text });
    },
    onChangeHypothesis: async (
      h: { id: string; version: number },
      changes: { text: string; state: "untested" | "supported" | "not_supported" | "unclear" },
    ) => {
      await changeHypothesis.mutateAsync({ id: h.id, body: { ...changes, version: h.version } });
    },
  };
}

/** Page: one research question with its hypotheses, decisions and linked records. */
export function QuestionPage({ projectId, questionId }: { projectId: string; questionId: string }) {
  const project = useProject(projectId);
  const question = useQuestion(questionId);
  const questions = useQuestions(projectId);
  const hypotheses = useHypotheses(projectId);
  const experiments = useQuestionExperiments(projectId);
  const decisions = useDecisions(projectId);
  const links = useLinks("question", questionId);
  const removeLink = useDeleteLink();
  const actions = useQuestionActions(
    projectId,
    questionId,
    question.status === "ready" ? question.value.version : undefined,
  );
  const experimentId = useSearchParams().get("experiment");
  const [isLinking, setIsLinking] = useState(false);
  const joined = joinLoaded({ project, question, hypotheses, decisions, links, experiments });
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
  if (questions.status === "ready" && !questions.value.some((item) => item.id === questionId)) {
    return (
      <EmptyState title="Research question not found in this project">
        This question does not belong to this project.
      </EmptyState>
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
            joined.value.experiments,
          ),
        }
      : joined;
  const crumbs = [
    ...(project.status === "ready" ? [{ label: project.value.name, href: base }] : []),
    { label: "Questions and decisions", href: `${base}/questions` },
  ];
  const linkGroups = links.status === "ready" ? toLinkGroups(projectId, links.value.groups) : [];

  return (
    <>
      <QuestionView
        data={data}
        paths={pathsOf(projectId)}
        crumbs={crumbs}
        startAnswering={Boolean(experimentId)}
        startBehind={experimentId ? [experimentId] : []}
        {...actions}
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
          fromKind="question"
          fromId={questionId}
          onClose={() => setIsLinking(false)}
        />
      )}
    </>
  );
}
