"use client";

import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { PartOff } from "@/components/layout/PartOff";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import { useProject } from "@/features/projects";
import { useHypotheses, useQuestions } from "@/features/research";
import { useCreateExperiment, useExperiments } from "./data/queries";
import { ExperimentListView, type ExperimentRow } from "./ExperimentListView";
import { PlanExperimentDialog } from "./PlanExperimentDialog";

function buildRows(
  projectId: string,
  experiments: ExperimentRow["experiment"][],
  hypotheses: { id: string; question_id: string }[],
  questions: { id: string; text: string }[],
): ExperimentRow[] {
  const base = `/projects/${projectId}`;
  const hypothesisMap = new Map(hypotheses.map((item) => [item.id, item]));
  const questionMap = new Map(questions.map((item) => [item.id, item]));
  return experiments.map((experiment) => {
    const hypothesis = experiment.hypothesis_id
      ? hypothesisMap.get(experiment.hypothesis_id)
      : undefined;
    const question = hypothesis ? questionMap.get(hypothesis.question_id) : undefined;
    return {
      experiment,
      href: recordAddress(projectId, "experiment", experiment.id) ?? base,
      ...(question ? { question: { id: question.id, text: question.text } } : {}),
      runCount: 0,
    };
  });
}

/** Page: every experiment of a project, with a button to plan a new one. */
export function ExperimentsPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const experiments = useExperiments(projectId);
  const hypotheses = useHypotheses(projectId);
  const questions = useQuestions(projectId);
  const create = useCreateExperiment(projectId);
  const [isPlanning, setIsPlanning] = useState(false);
  const joined = joinLoaded({ project, experiments, hypotheses, questions });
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

  const data =
    joined.status === "ready"
      ? {
          status: "ready" as const,
          value: buildRows(
            projectId,
            joined.value.experiments,
            joined.value.hypotheses,
            joined.value.questions,
          ),
        }
      : joined;

  const crumbs = project.status === "ready" ? [{ label: project.value.name, href: base }] : [];

  return (
    <>
      <ExperimentListView data={data} planHref={`${base}/experiments`} crumbs={crumbs} />
      {joined.status === "ready" && (
        <Button variant="primary" onClick={() => setIsPlanning(true)}>
          Plan a new experiment
        </Button>
      )}
      {isPlanning && joined.status === "ready" && (
        <PlanExperimentDialog
          hypotheses={joined.value.hypotheses.map(({ id, text }) => ({ id, text }))}
          isPending={create.isPending}
          error={create.error instanceof Error ? create.error : null}
          onSave={(body) => create.mutate(body, { onSuccess: () => setIsPlanning(false) })}
          onClose={() => setIsPlanning(false)}
        />
      )}
    </>
  );
}
