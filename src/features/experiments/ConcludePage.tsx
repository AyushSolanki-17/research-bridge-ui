"use client";

import { InProject } from "@/components/layout/NotInProject";
import { PartOff } from "@/components/layout/PartOff";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import { useProject } from "@/features/projects";
import { useHypotheses } from "@/features/research";
import { type ConcludePage as ConcludePageData, ConcludeView } from "./ConcludeView";
import { useConcludeExperiment, useExperiment, useExperiments } from "./data/queries";

function concludeLinks(projectId: string, experimentId: string, questionId?: string) {
  const base = `/projects/${projectId}`;
  const claimHref = questionId
    ? `${base}/claims?question=${encodeURIComponent(questionId)}&experiment=${encodeURIComponent(experimentId)}`
    : `${base}/claims?experiment=${encodeURIComponent(experimentId)}`;
  const answerHref = questionId
    ? `${recordAddress(projectId, "question", questionId)}?experiment=${encodeURIComponent(experimentId)}`
    : undefined;
  return {
    claimHref,
    ...(answerHref ? { answerHref } : {}),
    ideaHref: `${base}/questions`,
  };
}

/** Page: write what an experiment showed. Never fills in the conclusion text. */
export function ConcludePage(props: { projectId: string; experimentId: string }) {
  const records = useExperiments(props.projectId);
  return (
    <InProject records={records} id={props.experimentId} what="experiment">
      <ConcludeScreen {...props} />
    </InProject>
  );
}

function ConcludeScreen({ projectId, experimentId }: { projectId: string; experimentId: string }) {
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

  const crumbs = [
    ...(project.status === "ready" ? [{ label: project.value.name, href: base }] : []),
    { label: "Experiments", href: `${base}/experiments` },
  ];

  return (
    <ConcludeView
      data={data}
      crumbs={crumbs}
      backHref={recordAddress(projectId, "experiment", experimentId)}
      next={concludeLinks(projectId, experimentId, hypothesis?.question_id)}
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
