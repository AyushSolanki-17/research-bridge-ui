"use client";

import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { PageHeader } from "@/components/layout/Page";
import { PartOff } from "@/components/layout/PartOff";
import { joinLoaded } from "@/core/api/loaded";
import { type ClaimRecord, useClaims } from "@/features/claims";
import { useProject } from "@/features/projects";
import { type QuestionRecord, useQuestions } from "@/features/research";
import type { ManuscriptRecord } from "./data/manuscript";
import { useManuscripts, useUpdateSection } from "./data/queries";
import type { PaperPlan } from "./PaperPlanView";
import { PaperPlanView } from "./PaperPlanView";

function buildPlan(
  base: string,
  first: ManuscriptRecord,
  claims: ClaimRecord[],
  questions: QuestionRecord[],
): PaperPlan {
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
          href: `${base}/claims/${id}`,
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
      href: `${base}/questions/${question.id}`,
    })),
    needsLook: claims
      .filter((claim) => claim.flags.length > 0)
      .map((claim) => ({
        id: claim.id,
        claim: claim.text,
        why: claim.flags.join(", "),
        action: { label: "Open claim", href: `${base}/claims/${claim.id}` },
      })),
    oneRun: [],
    beforeSending: [],
  };
}

/** Page: the paper plan of a project, linking sections to claims and questions. */
export function PaperPlanPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const manuscripts = useManuscripts(projectId);
  const claims = useClaims(projectId);
  const questions = useQuestions(projectId);
  const joined = joinLoaded({ project, manuscripts, claims, questions });
  const base = `/projects/${projectId}`;

  const first = joined.status === "ready" ? joined.value.manuscripts[0] : undefined;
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
  if (joined.status === "ready" && !first) {
    return (
      <>
        <PageHeader title="Paper plan" crumbs={crumbs} />
        <EmptyState title="No paper plan yet">
          Create a paper plan to map sections to claims and check readiness.
        </EmptyState>
      </>
    );
  }
  if (joined.status !== "ready" || !first) {
    return (
      <LoadedView data={joined} label="Loading the paper plan…">
        {() => null}
      </LoadedView>
    );
  }

  return (
    <PaperPlanView
      data={{
        status: "ready",
        value: buildPlan(base, first, joined.value.claims, joined.value.questions),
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
  );
}
