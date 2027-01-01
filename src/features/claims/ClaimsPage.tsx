"use client";

import { useSearchParams } from "next/navigation";
import { PartOff } from "@/components/layout/PartOff";
import { useCreateLink } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import { useProjectPapers } from "@/features/library";
import { useProject } from "@/features/projects";
import { useQuestions } from "@/features/research";
import { type ClaimList, ClaimListView, type ClaimRow } from "./ClaimListView";
import type { ClaimRecord } from "./data/claim";
import { useClaimSections, useClaims, useCreateClaim } from "./data/queries";

function sectionNamesByClaim(
  manuscripts: { sections: { id: string; name: string; claims: string[] }[] }[],
): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const manuscript of manuscripts) {
    for (const section of manuscript.sections) {
      for (const claimId of section.claims) {
        const current = map.get(claimId) ?? [];
        if (!current.includes(section.name)) current.push(section.name);
        map.set(claimId, current);
      }
    }
  }
  return map;
}

function toClaimRow(
  projectId: string,
  claim: ClaimRecord,
  sectionMap: Map<string, string[]>,
  paperTitles: Map<string, string>,
): ClaimRow {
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
    sections: sectionMap.get(claim.id) ?? [],
    papers: claim.proofs.flatMap((proof) => paperTitles.get(proof.target_id) ?? []),
  };
}

/** Page: every claim of a project with its server-computed flags and manuscript sections. */
export function ClaimsPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const claims = useClaims(projectId);
  const questions = useQuestions(projectId);
  const sections = useClaimSections(projectId);
  const papers = useProjectPapers(projectId);
  const create = useCreateClaim(projectId);
  const link = useCreateLink(projectId);
  const params = useSearchParams();
  const startQuestionId = params.get("question");
  const experimentId = params.get("experiment");
  const startWriting = Boolean(startQuestionId || experimentId || params.get("new"));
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

  const sectionMap =
    sections.status === "ready" ? sectionNamesByClaim(sections.value) : new Map<string, string[]>();
  const paperTitles = new Map(
    (papers.status === "ready" ? papers.value : []).map(
      (paper) => [paper.id, paper.title ?? paper.doi] as const,
    ),
  );
  const data =
    joined.status === "ready"
      ? {
          status: "ready" as const,
          value: {
            rows: joined.value.claims.map((claim) =>
              toClaimRow(projectId, claim, sectionMap, paperTitles),
            ),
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
