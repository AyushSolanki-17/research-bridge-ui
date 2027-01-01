"use client";

import { PartOff } from "@/components/layout/PartOff";
import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useHypotheses, useQuestions } from "@/features/research";
import { useExperiments } from "./data/queries";
import { ExperimentListView, type ExperimentRow } from "./ExperimentListView";

/** Page: every experiment of a project. */
export function ExperimentsPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const experiments = useExperiments(projectId);
  const hypotheses = useHypotheses(projectId);
  const questions = useQuestions(projectId);
  const joined = joinLoaded({ project, experiments, hypotheses, questions });
  const base = `/projects/${projectId}`;

  const data =
    joined.status === "ready"
      ? (() => {
          const hypothesisMap = new Map(joined.value.hypotheses.map((item) => [item.id, item]));
          const questionMap = new Map(joined.value.questions.map((item) => [item.id, item]));
          const rows: ExperimentRow[] = joined.value.experiments.map((experiment) => {
            const hypothesis = experiment.hypothesis_id
              ? hypothesisMap.get(experiment.hypothesis_id)
              : undefined;
            const question = hypothesis ? questionMap.get(hypothesis.question_id) : undefined;
            return {
              experiment: {
                id: experiment.id,
                title: experiment.title,
                goal: experiment.goal,
                hypothesis_id: experiment.hypothesis_id,
                method: experiment.method,
                data: experiment.data,
                settings: experiment.settings,
                measures: experiment.measures,
                state: experiment.state,
                outcome: experiment.outcome,
                conclusion: experiment.conclusion,
                plan_version: experiment.plan_version,
                warnings: experiment.warnings,
                based_on: experiment.based_on,
                version: experiment.version,
              },
              href: `${base}/experiments/${experiment.id}`,
              ...(question ? { question: { id: question.id, text: question.text } } : {}),
              runCount: 0,
            };
          });
          return { status: "ready" as const, value: rows };
        })()
      : joined;

  const crumbs = project.status === "ready" ? [{ label: project.value.name, href: base }] : [];

  if (project.status === "ready" && !project.value.parts.includes("research")) {
    return (
      <PartOff
        title="Experiments"
        description="Plan experiments, track runs and record conclusions."
        settingsHref={`${base}/settings`}
      />
    );
  }

  return <ExperimentListView data={data} planHref={`${base}/experiments`} crumbs={crumbs} />;
}
