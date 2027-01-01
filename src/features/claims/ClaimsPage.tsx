"use client";

import { useSearchParams } from "next/navigation";
import { PartOff } from "@/components/layout/PartOff";
import { useCreateLink } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useQuestions } from "@/features/research";
import { type ClaimList, ClaimListView, type ClaimRow } from "./ClaimListView";
import { useClaims, useCreateClaim } from "./data/queries";

/** Page: every claim of a project with its server-computed flags. */
export function ClaimsPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const claims = useClaims(projectId);
  const questions = useQuestions(projectId);
  const create = useCreateClaim(projectId);
  const link = useCreateLink(projectId);
  const experimentId = useSearchParams().get("experiment");
  const joined = joinLoaded({ project, claims, questions });
  const base = `/projects/${projectId}`;

  const data =
    joined.status === "ready"
      ? (() => {
          const rows: ClaimRow[] = joined.value.claims.map((claim) => ({
            claim: {
              ...claim,
              proofs: claim.proofs.map((proof) => ({
                ...proof,
                source: {
                  kind: "paper" as const,
                  paper: proof.target_id,
                  page: proof.page ?? undefined,
                },
              })),
            },
            href: `${base}/claims/${claim.id}`,
            sections: [],
            papers: [],
          }));
          return {
            status: "ready" as const,
            value: {
              rows,
              questions: joined.value.questions.map(({ id, text }) => ({ id, text })),
            } satisfies ClaimList,
          };
        })()
      : joined;

  const crumbs = project.status === "ready" ? [{ label: project.value.name, href: base }] : [];

  if (project.status === "ready" && !project.value.parts.includes("research")) {
    return (
      <PartOff
        title="Claims"
        description="Record claims and link them to proof."
        settingsHref={`${base}/settings`}
      />
    );
  }

  return (
    <ClaimListView
      data={data}
      crumbs={crumbs}
      startWriting={Boolean(experimentId)}
      onAdd={async (claim) => {
        const created = await create.mutateAsync(claim);
        if (experimentId) {
          await link.mutateAsync({
            from_kind: "experiment",
            from_id: experimentId,
            to_kind: "claim",
            to_id: created.id,
          });
        }
      }}
    />
  );
}
