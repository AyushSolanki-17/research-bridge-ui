"use client";

import { useRouter } from "next/navigation";
import type { Step, StepKind } from "@/components/records/Chain";
import { useLinks, useTrace } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import type { TraceStep } from "@/core/recordLinks";
import { useProject } from "@/features/projects";
import { type DecisionPage as DecisionPageData, DecisionView } from "./DecisionView";
import { useDecision, useDecisions, useQuestions, useReplaceDecision } from "./data/queries";
import { type Linked, pathsOf } from "./research";

const VALID_STEPS: ReadonlySet<string> = new Set<StepKind>([
  "question",
  "decision",
  "ticket",
  "agent_work",
  "experiment",
  "run",
  "result",
  "claim",
  "section",
]);

function stepHref(projectId: string, kind: string, id: string): string | undefined {
  const base = `/projects/${projectId}`;
  if (kind === "question") return `${base}/questions/${id}`;
  if (kind === "decision") return `${base}/decisions/${id}`;
  if (kind === "paper") return `${base}/papers/${id}`;
  if (kind === "ticket") return `${base}/tickets/${id}`;
  if (kind === "experiment") return `${base}/experiments/${id}`;
  if (kind === "claim") return `${base}/claims/${id}`;
  if (kind === "section") return `${base}/paper-plan`;
  return undefined;
}

function toChain(projectId: string, steps: TraceStep[]): Step[] {
  return steps
    .filter((step) => VALID_STEPS.has(step.step))
    .map((step) => {
      const kind = step.step as StepKind;
      const first = step.items[0];
      const href = first ? stepHref(projectId, first.kind, first.id) : undefined;
      return first && href ? { kind, record: { title: first.title, href } } : { kind };
    });
}

/** Page: one decision with its reason, refused options, history and trace. */
export function DecisionPage({ projectId, decisionId }: { projectId: string; decisionId: string }) {
  const router = useRouter();
  const project = useProject(projectId);
  const decision = useDecision(decisionId);
  const decisions = useDecisions(projectId);
  const questions = useQuestions(projectId);
  const links = useLinks("decision", decisionId);
  const trace = useTrace("decision", decisionId);
  const replace = useReplaceDecision(projectId, decisionId);
  const joined = joinLoaded({ project, decision, decisions, questions, links, trace });

  const base = `/projects/${projectId}`;
  const data =
    joined.status === "ready"
      ? (() => {
          const current = joined.value.decision;
          const byId = new Map(joined.value.decisions.map((item) => [item.id, item]));
          const replaces = current.replaces ? byId.get(current.replaces) : undefined;
          const replacedBy = current.replaced_by ? byId.get(current.replaced_by) : undefined;
          const cameFrom: Linked[] = joined.value.links.groups.flatMap((group) =>
            group.items
              .filter((item) => item.direction === "out")
              .map((item) => ({
                id: item.id,
                title: item.title,
                href: stepHref(projectId, group.kind, item.id) ?? `${base}/questions`,
                ...(item.state ? { detail: item.state } : {}),
              })),
          );
          return {
            status: "ready" as const,
            value: {
              decision: current,
              chain: toChain(projectId, joined.value.trace.steps),
              behind: [],
              cameFrom,
              ...(replaces ? { replaces } : {}),
              ...(replacedBy ? { replacedBy } : {}),
              questions: joined.value.questions.map(({ id, text }) => ({ id, text })),
            } satisfies DecisionPageData,
          };
        })()
      : joined;

  const crumbs =
    project.status === "ready"
      ? [
          { label: project.value.name, href: base },
          { label: "Questions and decisions", href: `${base}/questions` },
        ]
      : [{ label: "Questions and decisions", href: `${base}/questions` }];

  return (
    <DecisionView
      data={data}
      paths={pathsOf(projectId)}
      crumbs={crumbs}
      onReplace={async (next) => {
        const created = await replace.mutateAsync(next);
        router.push(`${base}/decisions/${created.id}`);
      }}
    />
  );
}
