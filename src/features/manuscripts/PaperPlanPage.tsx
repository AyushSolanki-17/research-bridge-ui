"use client";

import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { PageHeader } from "@/components/layout/Page";
import { PartOff } from "@/components/layout/PartOff";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import { type ClaimRecord, useClaims } from "@/features/claims";
import { useProject } from "@/features/projects";
import { type QuestionRecord, useQuestions } from "@/features/research";
import type { ManuscriptRecord } from "./data/manuscript";
import {
  useAddSection,
  useCreateManuscript,
  useManuscripts,
  useUpdateSection,
} from "./data/queries";
import {
  AddClaimToSectionDialog,
  AddSectionDialog,
  CreatePaperPlanDialog,
} from "./PaperPlanDialogs";
import type { PaperPlan } from "./PaperPlanView";
import { PaperPlanView } from "./PaperPlanView";

const FLAG_LABELS: Record<string, string> = {
  no_proof: "No proof",
  result_changed: "Result changed",
  paper_retracted: "Paper retracted",
  code_not_committed: "Code not committed",
  only_one_run: "Only one run",
  reported_by_agent: "Reported by agent",
  speaks_against: "Speaks against",
};

function buildPlan(
  projectId: string,
  first: ManuscriptRecord,
  claims: ClaimRecord[],
  questions: QuestionRecord[],
): PaperPlan {
  const base = `/projects/${projectId}`;
  const claimMap = new Map(claims.map((claim) => [claim.id, claim]));
  const links: PaperPlan["links"] = Object.fromEntries(
    first.sections.map((section) => [
      section.id,
      {
        claimsHref: `${base}/claims`,
        checkHref: `${base}/claims`,
        claims: section.claims.map((id) => ({
          id,
          text: claimMap.get(id)?.text ?? id,
          href: recordAddress(projectId, "claim", id) ?? `${base}/claims`,
          flagged: (claimMap.get(id)?.flags.length ?? 0) > 0,
        })),
      },
    ]),
  );
  return {
    manuscript: {
      id: first.id,
      title: first.title,
      venue: first.venue,
      state: first.state,
      sections: first.sections.map((section) => ({
        id: section.id,
        name: section.name,
        order: section.order,
        state: section.state,
        writer_id: null,
        due: null,
        question_id: null,
        claims: section.claims,
        read_again: false,
        claims_without_proof: 0,
        sentences_without_source: 0,
      })),
      authors: first.authors,
      deadline: first.deadline,
      to_check: first.to_check.map((entry) => ({
        reason: entry.reason as PaperPlan["manuscript"]["to_check"][number]["reason"],
        count: entry.count,
      })),
      version: first.version,
    },
    links,
    questions: questions.map((question) => ({
      id: question.id,
      text: question.text,
      href: recordAddress(projectId, "question", question.id) ?? `${base}/questions`,
    })),
    needsLook: claims
      .filter((claim) => claim.flags.length > 0)
      .map((claim) => ({
        id: claim.id,
        claim: claim.text,
        why: claim.flags.map((flag) => FLAG_LABELS[flag] ?? flag).join(", "),
        action: {
          label: "Open claim",
          href: recordAddress(projectId, "claim", claim.id) ?? `${base}/claims`,
        },
      })),
    oneRun: [],
    beforeSending: [],
  };
}

function asError(value: unknown): Error | null {
  return value instanceof Error ? value : null;
}

/** Page: the paper plan of a project, with dialogs to create a plan, add sections and place claims. */
export function PaperPlanPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const manuscripts = useManuscripts(projectId);
  const claims = useClaims(projectId);
  const questions = useQuestions(projectId);
  const [dialog, setDialog] = useState<"create" | "section" | "claim">();
  const joined = joinLoaded({ project, manuscripts, claims, questions });
  const base = `/projects/${projectId}`;

  const first = joined.status === "ready" ? joined.value.manuscripts[0] : undefined;
  const createManuscript = useCreateManuscript(projectId);
  const addSection = useAddSection(projectId, first?.id ?? "");
  const updateSection = useUpdateSection(projectId, first?.id ?? "");
  const crumbs = project.status === "ready" ? [{ label: project.value.name, href: base }] : [];

  if (project.status === "ready" && !project.value.parts.includes("research")) {
    return (
      <PartOff
        title="Paper plan"
        description="Map manuscript sections to claims and check readiness."
        settingsHref={`${base}/settings`}
      />
    );
  }
  if (joined.status !== "ready") {
    return (
      <LoadedView data={joined} label="Loading the paper plan…">
        {() => null}
      </LoadedView>
    );
  }
  if (!first) {
    return (
      <>
        <PageHeader title="Paper plan" crumbs={crumbs} />
        <EmptyState
          title="No paper plan yet"
          action={
            <Button variant="primary" onClick={() => setDialog("create")}>
              Create a paper plan
            </Button>
          }
        >
          Create a paper plan to map sections to claims and check readiness.
        </EmptyState>
        {dialog === "create" && (
          <CreatePaperPlanDialog
            isPending={createManuscript.isPending}
            error={asError(createManuscript.error)}
            onSave={(body) =>
              createManuscript.mutate(body, { onSuccess: () => setDialog(undefined) })
            }
            onClose={() => setDialog(undefined)}
          />
        )}
      </>
    );
  }

  return (
    <>
      <PaperPlanView
        data={{
          status: "ready",
          value: buildPlan(projectId, first, joined.value.claims, joined.value.questions),
        }}
        crumbs={crumbs}
        onEditSection={async (sectionId) => {
          const existing = first.sections.find((item) => item.id === sectionId);
          if (!existing) return;
          await updateSection.mutateAsync({
            sectionId,
            body: { name: existing.name, state: existing.state, claims: existing.claims },
          });
        }}
      />
      <div>
        <Button onClick={() => setDialog("section")}>Add a section</Button>
        {first.sections.length > 0 && joined.value.claims.length > 0 && (
          <Button variant="primary" onClick={() => setDialog("claim")}>
            Add a claim to a section
          </Button>
        )}
      </div>
      {dialog === "section" && (
        <AddSectionDialog
          nextOrder={first.sections.length + 1}
          isPending={addSection.isPending}
          error={asError(addSection.error)}
          onSave={(body) => addSection.mutate(body, { onSuccess: () => setDialog(undefined) })}
          onClose={() => setDialog(undefined)}
        />
      )}
      {dialog === "claim" && (
        <AddClaimToSectionDialog
          sections={first.sections}
          claims={joined.value.claims}
          isPending={updateSection.isPending}
          error={asError(updateSection.error)}
          onSave={(args) => updateSection.mutate(args, { onSuccess: () => setDialog(undefined) })}
          onClose={() => setDialog(undefined)}
        />
      )}
    </>
  );
}
