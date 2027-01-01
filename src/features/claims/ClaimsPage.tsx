"use client";

import { useSearchParams } from "next/navigation";
import { PartOff } from "@/components/layout/PartOff";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import { useProject } from "@/features/projects";
import { useQuestions } from "@/features/research";
import { type ClaimList, ClaimListView, type ClaimRow } from "./ClaimListView";
import type { ClaimRecord } from "./data/claim";
import { useClaims, useCreateClaim } from "./data/queries";

function toClaimRow(projectId: string, claim: ClaimRecord): ClaimRow {
  const base = `/projects/${projectId}`;
  return {
    claim: {
      ...claim,
      proofs: claim.proofs.map((proof) => ({
        ...proof,
        source:
          proof.kind === "run"
            ? {
                kind: "run" as const,
                run: proof.target_id,
                ...(proof.page ? { page: proof.page } : {}),
              }
            : {
                kind: "paper" as const,
                paper: proof.target_id,
                ...(proof.page ? { page: proof.page } : {}),
              },
      })),
    },
    href: recordAddress(projectId, "claim", claim.id) ?? base,
    sections: [],
    papers: [],
  };
}

/** Page: every claim of a project with its server-computed flags. */
export function ClaimsPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const claims = useClaims(projectId);
  const questions = useQuestions(projectId);
  const create = useCreateClaim(projectId);
  const params = useSearchParams();
  const startQuestionId = params.get("question");
  const startWriting = Boolean(startQuestionId || params.get("new"));
  const joined = joinLoaded({ project, claims, questions });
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
          value: {
            rows: joined.value.claims.map((claim) => toClaimRow(projectId, claim)),
            questions: joined.value.questions.map(({ id, text }) => ({ id, text })),
          } satisfies ClaimList,
        }
      : joined;

  const crumbs = project.status === "ready" ? [{ label: project.value.name, href: base }] : [];

  return (
    <ClaimListView
      data={data}
      crumbs={crumbs}
      startWriting={startWriting}
      startQuestionId={startQuestionId}
      onAdd={async (claim) => {
        await create.mutateAsync(claim);
      }}
    />
  );
}
