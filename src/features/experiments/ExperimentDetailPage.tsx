"use client";

import type { RecordGroup } from "@/components/records/LinkedRecords";
import { useLinks } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useHypotheses } from "@/features/research";
import { useExperiment } from "./data/queries";
import { type ExperimentPage as ExperimentPageData, ExperimentView } from "./ExperimentView";

function recordHref(projectId: string, kind: string, id: string): string {
  const base = `/projects/${projectId}`;
  if (kind === "question") return `${base}/questions/${id}`;
  if (kind === "decision") return `${base}/decisions/${id}`;
  if (kind === "paper") return `${base}/papers/${id}`;
  if (kind === "ticket") return `${base}/tickets/${id}`;
  if (kind === "experiment") return `${base}/experiments/${id}`;
  if (kind === "claim") return `${base}/claims/${id}`;
  if (kind === "section") return `${base}/paper-plan`;
  return base;
}

/** Page: one experiment with its plan, linked records and conclusion. */
export function ExperimentDetailPage({
  projectId,
  experimentId,
}: {
  projectId: string;
  experimentId: string;
}) {
  const project = useProject(projectId);
  const experiment = useExperiment(experimentId);
  const hypotheses = useHypotheses(projectId);
  const links = useLinks("experiment", experimentId);
  const joined = joinLoaded({ project, experiment, hypotheses, links });
  const base = `/projects/${projectId}`;

  const data =
    joined.status === "ready"
      ? (() => {
          const item = joined.value.experiment;
          const hypothesis = item.hypothesis_id
            ? joined.value.hypotheses.find((entry) => entry.id === item.hypothesis_id)
            : undefined;
          const linked: RecordGroup[] = joined.value.links.groups.map((group) => ({
            kind: group.kind,
            records: group.items.map((entry) => ({
              id: entry.id,
              title: entry.title,
              href: recordHref(projectId, group.kind, entry.id),
              ...(entry.state ? { detail: entry.state } : {}),
            })),
          }));
          const reasons = joined.value.links.groups
            .filter((group) => group.kind === "question" || group.kind === "decision")
            .flatMap((group) =>
              group.items.map((entry) => ({
                title: entry.title,
                href: recordHref(projectId, group.kind, entry.id),
              })),
            );
          return {
            status: "ready" as const,
            value: {
              experiment: item,
              ...(hypothesis
                ? { hypothesis: { text: hypothesis.text, state: hypothesis.state } }
                : {}),
              reasons,
              runs: [],
              runNotes: {},
              results: [],
              linked,
              versions: [],
            } satisfies ExperimentPageData,
          };
        })()
      : joined;

  const crumbs =
    project.status === "ready"
      ? [
          { label: project.value.name, href: base },
          { label: "Experiments", href: `${base}/experiments` },
        ]
      : [{ label: "Experiments", href: `${base}/experiments` }];

  return (
    <ExperimentView
      data={data}
      crumbs={crumbs}
      runHref={() => `${base}/experiments/${experimentId}`}
      concludeHref={`${base}/experiments/${experimentId}/conclude`}
      recordRunHref={`${base}/experiments/${experimentId}`}
    />
  );
}
