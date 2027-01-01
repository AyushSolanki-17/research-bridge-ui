"use client";

import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Dialog } from "@/components/feedback/Dialog";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { type Crumb, PageHeader, Section, Split } from "@/components/layout/Page";
import { MadeBy } from "@/components/records/MadeBy";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/loaded";
import { formatDay } from "@/core/dates";
import {
  countsOf,
  type Manuscript,
  type Section as PaperSection,
  type SectionPlan,
  wordsFor,
} from "./manuscripts";
import styles from "./manuscripts.module.css";
import { SectionForm } from "./SectionForm";
import { type SectionLinks, SectionTable } from "./SectionTable";

export type PaperPlan = {
  manuscript: Manuscript;
  links: Record<string, SectionLinks>;
  questions: { id: string; text: string; href: string }[];
  /** Claims that need a step, each with the step. */
  needsLook: { id: string; claim: string; why: string; action: { label: string; href: string } }[];
  /** The claims that rest on one run. */
  oneRun: { id: string; text: string; href: string }[];
  /** Other things to do before sending. */
  beforeSending: { id: string; title: string; detail: string; href: string }[];
  dossierHref?: string;
};

type PaperPlanViewProps = {
  data: Loaded<PaperPlan>;
  crumbs?: Crumb[];
  onEditSection?: (sectionId: string, plan: SectionPlan) => void | Promise<void>;
};

/** What is left before a paper can be sent, in counts. */
export function PaperPlanView({ data, crumbs = [], onEditSection }: PaperPlanViewProps) {
  return (
    <LoadedView data={data} label="Loading the paper plan…">
      {(plan) => <ReadyPlan plan={plan} crumbs={crumbs} onEditSection={onEditSection} />}
    </LoadedView>
  );
}

type ReadyProps = {
  onEditSection?: ((sectionId: string, plan: SectionPlan) => void | Promise<void>) | undefined;
  plan: PaperPlan;
  crumbs: Crumb[];
};

function ReadyPlan({ plan, crumbs, onEditSection }: ReadyProps) {
  const [editing, setEditing] = useState<PaperSection>();
  const { manuscript, dossierHref } = plan;
  const due = manuscript.deadline ? `due ${formatDay(manuscript.deadline)}` : "no deadline";
  return (
    <>
      <PageHeader
        title={manuscript.title}
        crumbs={crumbs}
        summary={`${manuscript.venue || "No venue chosen"} · ${due}`}
        meta={<StateTag kind="manuscript" state={manuscript.state} />}
        actions={
          dossierHref && (
            <ButtonLink variant="primary" href={dossierHref}>
              Build a dossier
            </ButtonLink>
          )
        }
      />
      <p className={styles.counts}>
        {[...countsOf(manuscript), toReadAgain(plan)].map(({ count, words }) => (
          <span key={words}>
            <b>{count}</b> {words}
          </span>
        ))}
      </p>
      <Split aside={<Sides plan={plan} />}>
        {manuscript.sections.length === 0 ? (
          <Note>This paper has no sections yet.</Note>
        ) : (
          <SectionTable
            sections={manuscript.sections}
            authors={manuscript.authors}
            questions={plan.questions}
            links={plan.links}
            {...(onEditSection ? { onEdit: setEditing } : {})}
          />
        )}
      </Split>
      {editing && onEditSection && (
        <Dialog title={`Plan ${editing.name}`} onClose={() => setEditing(undefined)}>
          <SectionForm
            section={editing}
            authors={manuscript.authors}
            questions={plan.questions}
            onSave={(changes) => onEditSection(editing.id, changes)}
            onDone={() => setEditing(undefined)}
          />
        </Dialog>
      )}
    </>
  );
}

function toReadAgain({ manuscript }: PaperPlan) {
  const count = manuscript.sections.filter((section) => section.read_again).length;
  return { count, words: count === 1 ? "section to read again" : "sections to read again" };
}

function Sides({ plan }: { plan: PaperPlan }) {
  const authors = plan.manuscript.authors.toSorted((first, second) => first.order - second.order);
  return (
    <>
      <Section title="Needs a look">
        {plan.needsLook.length === 0 && <Note>Nothing needs a look.</Note>}
        <Rows>
          {plan.needsLook.map((item) => (
            <Row
              key={item.id}
              title={item.claim}
              detail={item.why}
              end={
                <ButtonLink size="small" href={item.action.href}>
                  {item.action.label}
                </ButtonLink>
              }
            />
          ))}
        </Rows>
      </Section>
      <Section title="Authors">
        {authors.length === 0 && <Note>No authors yet.</Note>}
        <Rows>
          {authors.map((author) => (
            <Row
              key={author.id}
              title={<MadeBy maker={{ by: "person", name: author.name }} />}
              detail={author.role}
            />
          ))}
        </Rows>
      </Section>
      <BeforeSending plan={plan} />
    </>
  );
}

function BeforeSending({ plan }: { plan: PaperPlan }) {
  const count = plan.oneRun.length;
  return (
    <Section title="Before sending">
      <Rows>
        <Row
          title="Rests on one run"
          detail={
            count === 0 ? (
              "No claim rests on one run."
            ) : (
              <>
                {count} {wordsFor("claims_on_one_run", count)}. Run each again:
                <ul>
                  {plan.oneRun.map((claim) => (
                    <li key={claim.id}>
                      <Link href={claim.href}>{claim.text}</Link>
                    </li>
                  ))}
                </ul>
              </>
            )
          }
        />
        {plan.beforeSending.map((item) => (
          <Row
            key={item.id}
            title={<Link href={item.href}>{item.title}</Link>}
            detail={item.detail}
          />
        ))}
      </Rows>
    </Section>
  );
}
