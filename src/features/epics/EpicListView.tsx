"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { DataTable } from "@/components/data/DataTable";
import { Row, Rows } from "@/components/data/Rows";
import { Dialog } from "@/components/feedback/Dialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { type Crumb, PageHeader, Section, Split } from "@/components/layout/Page";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/useLoaded";
import { EpicForm, type NewEpic } from "./EpicForm";
import { type Epic, type Reasons, reasonsOf, ticketsOf } from "./epics";
import styles from "./epics.module.css";
import { Progress } from "./Progress";

export type EpicRow = { epic: Epic; href: string };

export type EpicList = Reasons & {
  usesEpics: boolean;
  settingsHref: string;
  rows: EpicRow[];
  /** Tickets that belong to no epic, and where to see them. */
  unplaced?: { count: number; href: string };
};

type EpicListViewProps = {
  data: Loaded<EpicList>;
  crumbs?: Crumb[];
  onAdd: (epic: NewEpic) => void | Promise<void>;
};

/** The big goals of a project. */
export function EpicListView({ data, crumbs = [], onAdd }: EpicListViewProps) {
  const [isAdding, setIsAdding] = useState(false);
  const isOn = data.status === "ready" && data.value.usesEpics;
  return (
    <>
      <PageHeader
        title="Epics"
        crumbs={crumbs}
        summary="Big goals. Each one groups tickets, and can run over several sprints."
        actions={
          isOn && (
            <Button variant="primary" onClick={() => setIsAdding(true)}>
              <Icon name="plus" />
              New epic
            </Button>
          )
        }
      />
      <LoadedView data={data} label="Loading epics…">
        {(list) => (list.usesEpics ? <Epics list={list} /> : <TurnedOff list={list} />)}
      </LoadedView>
      {isAdding && data.status === "ready" && (
        <Dialog title="New epic" onClose={() => setIsAdding(false)}>
          <EpicForm
            questions={data.value.questions}
            decisions={data.value.decisions}
            onSave={onAdd}
            onDone={() => setIsAdding(false)}
          />
        </Dialog>
      )}
    </>
  );
}

function TurnedOff({ list }: { list: EpicList }) {
  return (
    <EmptyState
      title="Epics are turned off"
      action={<ButtonLink href={list.settingsHref}>Project settings</ButtonLink>}
    >
      This project does not group tickets into epics. Epics made before are kept, and come back when
      you turn them on.
    </EmptyState>
  );
}

const LEVELS = [
  { title: "Epic", detail: "What we want, and why. Weeks or months" },
  { title: "Sprint", detail: "What we do next. A short time" },
  { title: "Ticket", detail: "One piece of work, in one epic and one sprint" },
];

function Explanation({ settingsHref }: { settingsHref: string }) {
  return (
    <Section title="Epic, sprint, ticket">
      <Rows>
        {LEVELS.map((level) => (
          <Row key={level.title} {...level} />
        ))}
      </Rows>
      <p className={styles.quiet}>
        Do not need epics? Turn them off in <Link href={settingsHref}>project settings</Link>.
      </p>
    </Section>
  );
}

function Epics({ list }: { list: EpicList }) {
  const { rows, unplaced } = list;
  return (
    <>
      {rows.length === 0 ? (
        <EmptyState title="No epics yet">
          Make one for a goal that takes more than one sprint.
        </EmptyState>
      ) : (
        <EpicTable list={list} />
      )}
      <Split aside={<Explanation settingsHref={list.settingsHref} />}>
        {unplaced && unplaced.count > 0 && (
          <div className={styles.below}>
            <p>
              {unplaced.count === 1 ? "1 ticket is" : `${unplaced.count} tickets are`} in no epic.
              That is fine for small work.
            </p>
            <ButtonLink size="small" href={unplaced.href}>
              See them
            </ButtonLink>
          </div>
        )}
      </Split>
    </>
  );
}

function EpicTable({ list }: { list: EpicList }) {
  return (
    <DataTable
      label="Epics"
      items={list.rows}
      keyOf={(row) => row.epic.id}
      columns={[
        {
          heading: "Epic",
          cell: ({ epic, href }) => (
            <span className={styles.name}>
              <Link href={href}>{epic.title}</Link>
              <span className={styles.quiet}>{epic.number}</span>
            </span>
          ),
        },
        {
          heading: "Why",
          cell: ({ epic }) => {
            const [why] = reasonsOf(epic, list);
            return why ? (
              <Link href={why.href}>{why.title}</Link>
            ) : (
              <span className={styles.quiet}>Not linked</span>
            );
          },
        },
        {
          heading: "Sprints",
          cell: ({ epic }) =>
            epic.tickets_by_sprint
              .filter((group) => group.sprint_id)
              .map((group) => group.sprint_title)
              .join(", ") || <span className={styles.quiet}>None yet</span>,
        },
        { heading: "Tickets", cell: ({ epic }) => <Progress tickets={ticketsOf(epic)} /> },
        { heading: "State", cell: ({ epic }) => <StateTag kind="epic" state={epic.state} /> },
      ]}
    />
  );
}
