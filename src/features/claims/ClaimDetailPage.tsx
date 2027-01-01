"use client";

import { useState } from "react";
import { PartOff } from "@/components/layout/PartOff";
import { AddLinkDialog } from "@/components/records/AddLinkDialog";
import { traceStepsToChain } from "@/components/records/traceToChain";
import { useTrace } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import type { TraceStep } from "@/core/recordLinks";
import { useProject } from "@/features/projects";
import { type QuestionRecord, useQuestions } from "@/features/research";
import { type ClaimPage as ClaimPageData, ClaimView } from "./ClaimView";
import type { ClaimRecord } from "./data/claim";
import { useCheckProof, useClaim, useUpdateClaim } from "./data/queries";
import type { Targets } from "./ProofList";

function buildClaimPage(
  projectId: string,
  item: ClaimRecord,
  questions: QuestionRecord[],
  steps: TraceStep[],
): ClaimPageData {
  const base = `/projects/${projectId}`;
  const targets: Targets = Object.fromEntries(
    item.proofs.map((proof) => [
      proof.target_id,
      {
        title: proof.target_id,
        href: proof.kind === "run" ? `${base}/experiments` : `${base}/papers/${proof.target_id}`,
      },
    ]),
  );
  return {
    claim: {
      ...item,
      proofs: item.proofs.map((proof) => ({
        ...proof,
        source: {
          kind: proof.kind === "run" ? ("run" as const) : ("paper" as const),
          ...(proof.kind === "run" ? { run: proof.target_id } : { paper: proof.target_id }),
          ...(proof.page ? { page: proof.page } : {}),
        },
      })),
      used_in: [],
      history: [],
    },
    projectHref: base,
    chain: traceStepsToChain(steps, (kind, id) => recordAddress(projectId, kind, id)),
    targets,
    opposing: [],
    questions: questions.map(({ id, text }) => ({ id, text })),
    planHref: `${base}/paper-plan`,
  };
}

/** Page: one claim with its server flags, proofs and full trace chain. */
export function ClaimDetailPage({ projectId, claimId }: { projectId: string; claimId: string }) {
  const project = useProject(projectId);
  const claim = useClaim(claimId);
  const questions = useQuestions(projectId);
  const trace = useTrace("claim", claimId);
  const update = useUpdateClaim(projectId, claimId);
  const check = useCheckProof(projectId, claimId);
  const [isLinking, setIsLinking] = useState(false);
  const joined = joinLoaded({ project, claim, questions, trace });
  const base = `/projects/${projectId}`;

  if (project.status === "ready" && !project.value.parts.includes("research")) {
    return (
      <PartOff
        title="Claims"
        description="Record claims and link them to proof."
        settingsHref={`${base}/settings`}
      />
    );
  }

  const data =
    joined.status === "ready"
      ? {
          status: "ready" as const,
          value: buildClaimPage(
            projectId,
            joined.value.claim,
            joined.value.questions,
            joined.value.trace.steps,
          ),
        }
      : joined;

  const crumbs =
    project.status === "ready"
      ? [
          { label: project.value.name, href: base },
          { label: "Claims", href: `${base}/claims` },
        ]
      : [{ label: "Claims", href: `${base}/claims` }];

  return (
    <>
      <ClaimView
        data={data}
        crumbs={crumbs}
        onEdit={async (changes) => {
          if (claim.status === "ready") {
            await update.mutateAsync({ ...changes, version: claim.value.version });
          }
        }}
        onCheck={async (proofIds) => {
          for (const proofId of proofIds) {
            await check.mutateAsync(proofId);
          }
        }}
        onMarkOpposing={() => undefined}
        onLinkOpposing={() => undefined}
        onAddLink={() => setIsLinking(true)}
      />
      {isLinking && (
        <AddLinkDialog
          projectId={projectId}
          fromKind="claim"
          fromId={claimId}
          onClose={() => setIsLinking(false)}
        />
      )}
    </>
  );
}
