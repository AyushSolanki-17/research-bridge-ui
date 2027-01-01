"use client";

import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { InProject } from "@/components/layout/NotInProject";
import { PartOff } from "@/components/layout/PartOff";
import { AddLinkDialog } from "@/components/records/AddLinkDialog";
import type { RecordGroup } from "@/components/records/LinkedRecords";
import { useLinks } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import { useProject } from "@/features/projects";
import { useHypotheses } from "@/features/research";
import { useExperiment, useExperiments, useStartExperiment } from "./data/queries";
import { type ExperimentPage as ExperimentPageData, ExperimentView } from "./ExperimentView";

/** Page: one experiment with its plan, start action, linked records and conclusion. */
export function ExperimentDetailPage(props: { projectId: string; experimentId: string }) {
  const records = useExperiments(props.projectId);
  return (
    <InProject records={records} id={props.experimentId} what="experiment">
      <ExperimentScreen {...props} />
    </InProject>
  );
}

function ExperimentScreen({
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
  const start = useStartExperiment(projectId, experimentId);
  const [isLinking, setIsLinking] = useState(false);
  const joined = joinLoaded({ project, experiment, hypotheses, links });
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
      ? (() => {
          const item = joined.value.experiment;
          const hypothesis = item.hypothesis_id
            ? joined.value.hypotheses.find((entry) => entry.id === item.hypothesis_id)
            : undefined;
          const linked: RecordGroup[] = joined.value.links.groups.map((group) => ({
            kind: group.kind,
            records: group.items.map((entry) => ({
              id: entry.id,
              linkId: entry.link_id,
              title: entry.title,
              href: recordAddress(projectId, group.kind, entry.id),
              ...(entry.state ? { detail: entry.state.replaceAll("_", " ") } : {}),
            })),
          }));
          const reasons = joined.value.links.groups
            .filter((group) => group.kind === "question" || group.kind === "decision")
            .flatMap((group) =>
              group.items.map((entry) => ({
                title: entry.title,
                href: recordAddress(projectId, group.kind, entry.id) ?? base,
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

  const crumbs = [
    ...(project.status === "ready" ? [{ label: project.value.name, href: base }] : []),
    { label: "Experiments", href: `${base}/experiments` },
  ];

  return (
    <>
      <ExperimentView
        data={data}
        crumbs={crumbs}
        runHref={() => recordAddress(projectId, "experiment", experimentId)}
        concludeHref={`${recordAddress(projectId, "experiment", experimentId)}/conclude`}
        recordRunHref={recordAddress(projectId, "experiment", experimentId)}
        onAddLink={() => setIsLinking(true)}
      />
      {joined.status === "ready" && joined.value.experiment.state === "planned" && (
        <div>
          <Button
            variant="primary"
            disabled={start.isPending}
            onClick={() => start.mutate(joined.value.experiment.version)}
          >
            {start.isPending ? "Starting…" : "Start experiment"}
          </Button>
          {start.error instanceof Error && <ErrorPanel error={start.error} />}
        </div>
      )}
      {isLinking && (
        <AddLinkDialog
          projectId={projectId}
          fromKind="experiment"
          fromId={experimentId}
          onClose={() => setIsLinking(false)}
        />
      )}
    </>
  );
}
