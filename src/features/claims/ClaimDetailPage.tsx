"use client";

import { traceStepsToChain } from "@/components/records/traceToChain";
import { useTrace } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useQuestions } from "@/features/research";
import { type ClaimPage as ClaimPageData, ClaimView } from "./ClaimView";
import { useCheckProof, useClaim, useUpdateClaim } from "./data/queries";
import type { Targets } from "./ProofList";

function hrefFor(projectId: string, kind: string, id: string): string | undefined {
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

/** Page: one claim with its server flags, proofs and full trace chain. */
export function ClaimDetailPage({ projectId, claimId }: { projectId: string; claimId: string }) {
  const project = useProject(projectId);
  const claim = useClaim(claimId);
  const questions = useQuestions(projectId);
  const trace = useTrace("claim", claimId);
  const update = useUpdateClaim(projectId, claimId);
  const check = useCheckProof(projectId, claimId);
  const joined = joinLoaded({ project, claim, questions, trace });
  const base = `/projects/${projectId}`;

  const data =
    joined.status === "ready"
      ? (() => {
          const item = joined.value.claim;
          const targets: Targets = Object.fromEntries(
            item.proofs.map((proof) => [
              proof.target_id,
              {
                title: proof.target_id,
                href:
                  proof.kind === "run"
                    ? `${base}/experiments`
                    : `${base}/papers/${proof.target_id}`,
              },
            ]),
          );
          return {
            status: "ready" as const,
            value: {
              claim: {
                ...item,
                proofs: item.proofs.map((proof) => ({
                  ...proof,
                  source: {
                    kind: proof.kind === "run" ? ("run" as const) : ("paper" as const),
                    ...(proof.kind === "run"
                      ? { run: proof.target_id }
                      : { paper: proof.target_id }),
                    ...(proof.page ? { page: proof.page } : {}),
                  },
                })),
                used_in: [],
                history: [],
              },
              projectHref: base,
              chain: traceStepsToChain(joined.value.trace.steps, (kind, id) =>
                hrefFor(projectId, kind, id),
              ),
              targets,
              opposing: [],
              questions: joined.value.questions.map(({ id, text }) => ({ id, text })),
              planHref: `${base}/paper-plan`,
            } satisfies ClaimPageData,
          };
        })()
      : joined;

  const crumbs =
    project.status === "ready"
      ? [
          { label: project.value.name, href: base },
          { label: "Claims", href: `${base}/claims` },
        ]
      : [{ label: "Claims", href: `${base}/claims` }];

  return (
    <ClaimView
      data={data}
      crumbs={crumbs}
      onEdit={async (changes) => {
        if (claim.status !== "ready") return;
        await update.mutateAsync({ ...changes, version: claim.value.version });
      }}
      onCheck={async (proofIds) => {
        for (const proofId of proofIds) {
          await check.mutateAsync(proofId);
        }
      }}
      onMarkOpposing={() => undefined}
      onLinkOpposing={() => undefined}
    />
  );
}
