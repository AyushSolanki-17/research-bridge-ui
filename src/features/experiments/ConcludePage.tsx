"use client";

import { PartOff } from "@/components/layout/PartOff";
import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useHypotheses } from "@/features/research";
import { type ConcludePage as ConcludePageData, ConcludeView } from "./ConcludeView";
import { useConcludeExperiment, useExperiment } from "./data/queries";

/** Page: write what an experiment showed. Never fills in the conclusion text. */
export function ConcludePage({
  projectId,
  experimentId,
}: {
  projectId: string;
  experimentId: string;
}) {
  const project = useProject(projectId);
  const experiment = useExperiment(experimentId);
  const hypotheses = useHypotheses(projectId);
  const conclude = useConcludeExperiment(projectId, experimentId);
  const joined = joinLoaded({ project, experiment, hypotheses });
  const base = `/projects/${projectId}`;

  if (project.status === "ready" && !project.value.parts.includes("research")) {
    return (
      <PartOff
        title="Experiments"
        description="Plan experiments, track runs and record conclusions."
        settingsHref={`${base}/settings`}
      />
    );
  }

  const hypothesis =
    joined.status === "ready" && joined.value.experiment.hypothesis_id
      ? joined.value.hypotheses.find((entry) => entry.id === joined.value.experiment.hypothesis_id)
      : undefined;

  const data =
    joined.status === "ready"
      ? {
          status: "ready" as const,
          value: {
            experiment: joined.value.experiment,
            ...(hypothesis
              ? { hypothesis: { text: hypothesis.text, state: hypothesis.state } }
              : {}),
            runs: [],
            results: [],
          } satisfies ConcludePageData,
        }
      : joined;

  const crumbs =
    project.status === "ready"
      ? [
          { label: project.value.name, href: base },
          { label: "Experiments", href: `${base}/experiments` },
          {
            label: experiment.status === "ready" ? experiment.value.title : "Experiment",
            href: `${base}/experiments/${experimentId}`,
          },
        ]
      : [{ label: "Experiments", href: `${base}/experiments` }];

  const answerHref = hypothesis
    ? `${base}/questions/${hypothesis.question_id}?experiment=${encodeURIComponent(experimentId)}`
    : undefined;

  return (
    <ConcludeView
      data={data}
      crumbs={crumbs}
      backHref={`${base}/experiments/${experimentId}`}
      next={{
        claimHref: `${base}/claims?experiment=${encodeURIComponent(experimentId)}`,
        ...(answerHref ? { answerHref } : {}),
        ideaHref: `${base}/questions`,
      }}
      onSave={async (conclusion) => {
        if (experiment.status !== "ready") return;
        await conclude.mutateAsync({
          outcome: conclusion.outcome,
          conclusion: conclusion.conclusion,
          ...(conclusion.hypothesis_state ? { hypothesis_state: conclusion.hypothesis_state } : {}),
          version: experiment.value.version,
        });
      }}
    />
  );
}
