"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { InProject } from "@/components/layout/NotInProject";
import { PartOff } from "@/components/layout/PartOff";
import { AddLinkDialog } from "@/components/records/AddLinkDialog";
import { LinkedRecords } from "@/components/records/LinkedRecords";
import { traceStepsToChain } from "@/components/records/traceToChain";
import { toLinkGroups, useDeleteLink, useLinks, useTrace } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import { useProject } from "@/features/projects";
import { type DecisionPage as DecisionPageData, DecisionView } from "./DecisionView";
import { useDecision, useDecisions, useQuestions, useReplaceDecision } from "./data/queries";
import { type Linked, pathsOf } from "./research";

/** Page: one decision with its reason, refused options, history and trace. */
export function DecisionPage(props: { projectId: string; decisionId: string }) {
  const records = useDecisions(props.projectId);
  return (
    <InProject records={records} id={props.decisionId} what="decision">
      <DecisionScreen {...props} />
    </InProject>
  );
}

function DecisionScreen({ projectId, decisionId }: { projectId: string; decisionId: string }) {
  const router = useRouter();
  const project = useProject(projectId);
  const decision = useDecision(decisionId);
  const decisions = useDecisions(projectId);
  const questions = useQuestions(projectId);
  const links = useLinks("decision", decisionId);
  const trace = useTrace("decision", decisionId);
  const replace = useReplaceDecision(projectId, decisionId);
  const removeLink = useDeleteLink();
  const [isLinking, setIsLinking] = useState(false);
  const joined = joinLoaded({ project, decision, decisions, questions, links, trace });

  const base = `/projects/${projectId}`;
  if (project.status === "ready" && !project.value.parts.includes("research")) {
    return (
      <PartOff
        title="Decision"
        description="Track research questions, hypotheses and decisions for this project."
        settingsHref={`${base}/settings`}
      />
    );
  }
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
                href: recordAddress(projectId, group.kind, item.id) ?? `${base}/questions`,
                ...(item.state ? { detail: item.state } : {}),
              })),
          );
          return {
            status: "ready" as const,
            value: {
              decision: current,
              chain: traceStepsToChain(joined.value.trace.steps, (kind, id) =>
                recordAddress(projectId, kind, id),
              ),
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

  const linkGroups = links.status === "ready" ? toLinkGroups(projectId, links.value.groups) : [];

  return (
    <>
      <DecisionView
        data={data}
        paths={pathsOf(projectId)}
        crumbs={crumbs}
        onReplace={async (next) => {
          const created = await replace.mutateAsync(next);
          router.push(recordAddress(projectId, "decision", created.id));
        }}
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
          fromKind="decision"
          fromId={decisionId}
          onClose={() => setIsLinking(false)}
        />
      )}
    </>
  );
}
