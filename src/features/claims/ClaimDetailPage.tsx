"use client";

import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { InProject } from "@/components/layout/NotInProject";
import { PartOff } from "@/components/layout/PartOff";
import { AddLinkDialog } from "@/components/records/AddLinkDialog";
import { LinkedRecords } from "@/components/records/LinkedRecords";
import { traceStepsToChain } from "@/components/records/traceToChain";
import { toLinkGroups, useDeleteLink, useLinks, useTrace } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import type { TraceStep } from "@/core/recordLinks";
import { useProjectPapers } from "@/features/library";
import { useProject } from "@/features/projects";
import { type QuestionRecord, useQuestions } from "@/features/research";
import { AddProofDialog } from "./AddProofDialog";
import { type ClaimPage as ClaimPageData, ClaimView } from "./ClaimView";
import type { ClaimRecord } from "./data/claim";
import {
  useAddProof,
  useCheckProof,
  useClaim,
  useClaimSections,
  useClaims,
  useUpdateClaim,
} from "./data/queries";
import type { Targets } from "./ProofList";

function buildClaimPage(
  projectId: string,
  item: ClaimRecord,
  questions: QuestionRecord[],
  paperTitles: Map<string, string>,
  usedIn: { kind: "section"; id: string; title: string; state?: string | null }[],
  steps: TraceStep[],
): ClaimPageData {
  const base = `/projects/${projectId}`;
  const targets: Targets = Object.fromEntries(
    item.proofs.map((proof) => [
      proof.target_id,
      {
        title: paperTitles.get(proof.target_id) ?? proof.target_id,
        href: recordAddress(projectId, proof.kind, proof.target_id) ?? base,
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
          ...(proof.kind === "run"
            ? { run: proof.target_id }
            : { paper: paperTitles.get(proof.target_id) ?? proof.target_id }),
          ...(proof.page ? { page: proof.page } : {}),
        },
      })),
      used_in: usedIn.map((entry) => ({
        id: entry.id,
        title: entry.title,
        kind: "section" as const,
        detail: "Paper plan section",
        state:
          entry.state === "not_started" || entry.state === "draft" || entry.state === "ready"
            ? entry.state
            : null,
        href: recordAddress(projectId, "section", entry.id) ?? `${base}/paper-plan`,
      })),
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

function sectionsHoldingClaim(
  manuscripts: { sections: { id: string; name: string; claims: string[] }[] }[],
  claimId: string,
) {
  return manuscripts.flatMap((m) =>
    m.sections
      .filter((s) => s.claims.includes(claimId))
      .map((s) => ({
        kind: "section" as const,
        id: s.id,
        title: s.name,
        state: null as string | null,
      })),
  );
}

/** Page: one claim with its server flags, proofs, links and full trace chain. */
export function ClaimDetailPage(props: { projectId: string; claimId: string }) {
  const records = useClaims(props.projectId);
  return (
    <InProject records={records} id={props.claimId} what="claim">
      <ClaimScreen {...props} />
    </InProject>
  );
}

function ClaimScreen({ projectId, claimId }: { projectId: string; claimId: string }) {
  const project = useProject(projectId);
  const claim = useClaim(claimId);
  const questions = useQuestions(projectId);
  const papers = useProjectPapers(projectId);
  const claimSections = useClaimSections(projectId);
  const trace = useTrace("claim", claimId);
  const links = useLinks("claim", claimId);
  const removeLink = useDeleteLink();
  const update = useUpdateClaim(projectId, claimId);
  const check = useCheckProof(projectId, claimId);
  const addProof = useAddProof(projectId, claimId);
  const [isLinking, setIsLinking] = useState(false);
  const [isAddingProof, setIsAddingProof] = useState(false);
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

  const paperTitles = new Map(
    (papers.status === "ready" ? papers.value : []).map((p) => [p.id, p.title ?? p.doi]),
  );
  const usedIn =
    claimSections.status === "ready" ? sectionsHoldingClaim(claimSections.value, claimId) : [];
  const data =
    joined.status === "ready"
      ? {
          status: "ready" as const,
          value: buildClaimPage(
            projectId,
            joined.value.claim,
            joined.value.questions,
            paperTitles,
            usedIn,
            joined.value.trace.steps,
          ),
        }
      : joined;

  const crumbs = [
    ...(project.status === "ready" ? [{ label: project.value.name, href: base }] : []),
    { label: "Claims", href: `${base}/claims` },
  ];
  const linkGroups = links.status === "ready" ? toLinkGroups(projectId, links.value.groups) : [];

  return (
    <>
      <ClaimView
        data={data}
        crumbs={crumbs}
        onEdit={async (changes) => {
          if (claim.status === "ready")
            await update.mutateAsync({ ...changes, version: claim.value.version });
        }}
        onCheck={async (proofIds) => {
          for (const proofId of proofIds) await check.mutateAsync(proofId);
        }}
        onMarkOpposing={() => undefined}
        onLinkOpposing={() => undefined}
      />
      {joined.status === "ready" && (
        <>
          <Button variant="primary" onClick={() => setIsAddingProof(true)}>
            Add proof
          </Button>
          <LinkedRecords
            groups={linkGroups}
            onAdd={() => setIsLinking(true)}
            onRemove={(linkId) => removeLink.mutate(linkId)}
          />
        </>
      )}
      {isAddingProof && (
        <AddProofDialog
          papers={papers.status === "ready" ? papers.value : []}
          isPending={addProof.isPending}
          error={addProof.error instanceof Error ? addProof.error : null}
          onSave={(body) => addProof.mutate(body, { onSuccess: () => setIsAddingProof(false) })}
          onClose={() => setIsAddingProof(false)}
        />
      )}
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
