"use client";

import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { DataTable } from "@/components/data/DataTable";
import { Row, Rows } from "@/components/data/Rows";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { type Crumb, PageHeader, Section, Split } from "@/components/layout/Page";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/loaded";
import {
  doneOf,
  type Epic,
  type Reasons,
  reasonsOf,
  type SprintGroup,
  sprintState,
  ticketsOf,
} from "./epics";
import styles from "./epics.module.css";

export type EpicPage = Reasons & {
  epic: Epic;
  boardHref: string;
  addTicketHref: string;
  /** Turns a ticket's or sprint's ID into its address. */
  ticketHrefs: string;
  sprintHrefs: string;
  outcomeHrefs: Record<string, string>;
};

type EpicViewProps = { data: Loaded<EpicPage>; crumbs?: Crumb[] };

/** One epic: its goal, its tickets by sprint, what came out and when to stop. */
export function EpicView({ data, crumbs = [] }: EpicViewProps) {
  return (
    <LoadedView data={data} label="Loading the epic…">
      {(page) => <ReadyEpic page={page} crumbs={crumbs} />}
    </LoadedView>
  );
}

function ReadyEpic({ page, crumbs }: { page: EpicPage; crumbs: Crumb[] }) {
  const { epic } = page;
  const why = reasonsOf(epic, page);
  const { done, all } = doneOf(ticketsOf(epic));
  return (
    <>
      <PageHeader
        title={epic.title}
        crumbs={crumbs}
        summary={`${epic.number} · ${all === 0 ? "No tickets yet" : `${done} of ${all} tickets done`}`}
        meta={<StateTag kind="epic" state={epic.state} />}
        actions={
          <>
            <ButtonLink href={page.addTicketHref}>Add a ticket</ButtonLink>
            <ButtonLink variant="primary" href={page.boardHref}>
              Open the board
            </ButtonLink>
          </>
        }
      />
      {why.length > 0 && (
        <div className={styles.why}>
          <strong>Why this exists</strong>
          {why.map((reason) => (
            <Link key={reason.href} href={reason.href}>
              {reason.title}
            </Link>
          ))}
        </div>
      )}
      <Split aside={<Limits epic={epic} />}>
        <Section title="Goal">
          <p className={styles.text}>{epic.goal || "No goal written yet."}</p>
        </Section>
        <Section title="Tickets by sprint">
          {all === 0 ? <Note>No tickets yet.</Note> : <Sprints page={page} />}
        </Section>
        <Outcomes page={page} />
      </Split>
    </>
  );
}

function Limits({ epic }: { epic: Epic }) {
  return (
    <>
      {epic.state === "stopped" && (
        <Section title="Why it stopped">
          <p className={styles.text}>{epic.stopped_reason ?? "No reason written."}</p>
        </Section>
      )}
      <Section title="Done when">
        <p className={styles.text}>{epic.done_when || "Not written yet."}</p>
      </Section>
      <Section title="Stop when">
        <p className={styles.text}>{epic.stop_when || "Not written yet."}</p>
      </Section>
    </>
  );
}

function TicketList({ group, hrefs }: { group: SprintGroup; hrefs: string }) {
  const [first, ...rest] = group.tickets;
  if (!first) return "None";
  return (
    <details className={styles.tickets}>
      <summary>{rest.length === 0 ? first.key : `${first.key} and ${rest.length} more`}</summary>
      <ul>
        {group.tickets.map((ticket) => (
          <li key={ticket.id}>
            <Link href={`${hrefs}/${ticket.id}`}>
              {ticket.key} {ticket.title}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

function Sprints({ page }: { page: EpicPage }) {
  return (
    <DataTable
      label="Tickets by sprint"
      items={page.epic.tickets_by_sprint}
      keyOf={(group) => group.sprint_id ?? "none"}
      columns={[
        {
          heading: "Sprint",
          cell: (group) =>
            group.sprint_id ? (
              <Link href={`${page.sprintHrefs}${group.sprint_id}`}>{group.sprint_title}</Link>
            ) : (
              "In no sprint"
            ),
        },
        {
          heading: "Tickets",
          cell: (group) => <TicketList group={group} hrefs={page.ticketHrefs} />,
        },
        {
          heading: "Done",
          cell: (group) => {
            const { done, all } = doneOf(group.tickets);
            return `${done} of ${all}`;
          },
        },
        {
          heading: "State",
          cell: (group) => <StateTag kind="sprint" state={sprintState(group.tickets)} />,
        },
      ]}
    />
  );
}

const KINDS: Record<string, string> = {
  claim: "Claim",
  decision: "Decision record",
  artifact: "Artifact",
};

/** An outcome without a screen is text, not a link to nowhere. */
function Outcome({ title, href }: { title: string; href: string | undefined }) {
  return href ? <Link href={href}>{title}</Link> : title;
}

function Outcomes({ page }: { page: EpicPage }) {
  const items = Object.entries(page.epic.outcomes).flatMap(([kind, outcomes]) =>
    outcomes.map((outcome) => ({ ...outcome, kind })),
  );
  return (
    <Section title="What came out so far">
      {items.length === 0 && <Note>Nothing yet.</Note>}
      <Rows>
        {items.map((item) => (
          <Row
            key={item.id}
            title={<Outcome title={item.title} href={page.outcomeHrefs[item.id]} />}
            detail={[KINDS[item.kind] ?? item.kind, item.state].filter(Boolean).join(", ")}
          />
        ))}
      </Rows>
    </Section>
  );
}
