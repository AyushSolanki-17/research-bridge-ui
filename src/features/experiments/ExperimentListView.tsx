"use client";

import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { LoadedView } from "@/components/ui/LoadedView";
import { Menu } from "@/components/ui/Menu";
import { Note } from "@/components/ui/Messages";
import { type Crumb, PageHeader } from "@/components/ui/Page";
import { StateTag } from "@/components/ui/StateTag";
import { STATE_LOOKS } from "@/components/ui/states";
import type { Loaded } from "@/lib/useLoaded";
import type { Experiment } from "./experiments";
import styles from "./experiments.module.css";

export type ExperimentRow = {
  experiment: Experiment;
  href: string;
  /** The research question that the experiment's hypothesis belongs to. */
  question?: { id: string; text: string };
  runCount: number;
  lastRun?: { label: string; href: string };
};

type ExperimentListProps = {
  data: Loaded<ExperimentRow[]>;
  planHref: string;
  proposalsHref?: string;
  crumbs?: Crumb[];
};

/** Every experiment of a project. Failed ones stay, and look like the others. */
export function ExperimentListView(props: ExperimentListProps) {
  const { data, planHref, proposalsHref, crumbs = [] } = props;
  return (
    <>
      <PageHeader
        title="Experiments"
        crumbs={crumbs}
        actions={
          <>
            {proposalsHref && <ButtonLink href={proposalsHref}>See proposals</ButtonLink>}
            <ButtonLink variant="primary" href={planHref}>
              <Icon name="plus" />
              Plan an experiment
            </ButtonLink>
          </>
        }
      />
      <LoadedView data={data} label="Loading experiments…">
        {(rows) => <FilteredTable rows={rows} />}
      </LoadedView>
    </>
  );
}

type Filters = { state?: string; outcome?: string; question?: string };

function matches(row: ExperimentRow, filters: Filters): boolean {
  const { experiment, question } = row;
  return (
    (!filters.state || experiment.state === filters.state) &&
    (!filters.outcome || experiment.outcome === filters.outcome) &&
    (!filters.question || question?.id === filters.question)
  );
}

type FilterProps = {
  name: string;
  choices: { value: string; label: string }[];
  chosen: string | undefined;
  onChoose: (value: string | undefined) => void;
};

function Filter({ name, choices, chosen, onChoose }: FilterProps) {
  const current = choices.find((choice) => choice.value === chosen);
  return (
    <Menu
      label={current ? `${name}: ${current.label}` : name}
      name={`Filter by ${name.toLowerCase()}${current ? `, now ${current.label}` : ""}`}
      items={[
        { label: "All", onChoose: () => onChoose(undefined) },
        ...choices.map(({ value, label }) => ({ label, onChoose: () => onChoose(value) })),
      ]}
    />
  );
}

function choicesOf(looks: Record<string, readonly [string, ...unknown[]]>) {
  return Object.entries(looks).map(([value, [label]]) => ({ value, label }));
}

function questionsOf(rows: ExperimentRow[]) {
  const questions = new Map<string, string>();
  for (const row of rows) {
    if (row.question) questions.set(row.question.id, row.question.text);
  }
  return [...questions].map(([value, label]) => ({ value, label }));
}

function runsIn(count: number): string {
  if (count === 0) return "No runs";
  return count === 1 ? "1 run" : `${count} runs`;
}

function FilteredTable({ rows }: { rows: ExperimentRow[] }) {
  const [filters, setFilters] = useState<Filters>({});
  if (rows.length === 0) {
    return (
      <EmptyState title="No experiments yet">
        Plan one to test a hypothesis. Its result stays here, whether it works or not.
      </EmptyState>
    );
  }
  const shown = rows.filter((row) => matches(row, filters));
  const set = (name: keyof Filters) => (value: string | undefined) =>
    setFilters({ ...filters, [name]: value });
  return (
    <>
      <div className={styles.filters}>
        <Filter
          name="State"
          choices={choicesOf(STATE_LOOKS.experiment)}
          chosen={filters.state}
          onChoose={set("state")}
        />
        <Filter
          name="Outcome"
          choices={choicesOf(STATE_LOOKS.outcome)}
          chosen={filters.outcome}
          onChoose={set("outcome")}
        />
        <Filter
          name="Question"
          choices={questionsOf(rows)}
          chosen={filters.question}
          onChoose={set("question")}
        />
        <span className={styles.count} role="status">
          {shown.length === 1 ? "1 experiment" : `${shown.length} experiments`}
        </span>
      </div>
      {shown.length === 0 ? (
        <Note>No experiment matches these filters.</Note>
      ) : (
        <ExperimentTable rows={shown} />
      )}
      <p className={styles.foot}>Failed experiments stay in the list. They are results too.</p>
    </>
  );
}

function ExperimentTable({ rows }: { rows: ExperimentRow[] }) {
  return (
    <DataTable
      label="Experiments"
      items={rows}
      keyOf={(row) => row.experiment.id}
      columns={[
        {
          heading: "Experiment",
          cell: ({ experiment, href, runCount }) => (
            <span className={styles.name}>
              <Link href={href}>{experiment.title}</Link>
              <span className={styles.quiet}>{runsIn(runCount)}</span>
            </span>
          ),
        },
        {
          heading: "Question",
          cell: ({ question }) =>
            question?.text ?? <span className={styles.quiet}>No question linked</span>,
        },
        {
          heading: "State",
          cell: ({ experiment }) => <StateTag kind="experiment" state={experiment.state} />,
        },
        {
          heading: "Outcome",
          cell: ({ experiment }) =>
            experiment.outcome ? (
              <StateTag kind="outcome" state={experiment.outcome} />
            ) : (
              <span className={styles.quiet}>Not yet</span>
            ),
        },
        {
          heading: "Last run",
          cell: ({ lastRun }) =>
            lastRun ? <Link href={lastRun.href}>{lastRun.label}</Link> : "Never",
        },
      ]}
    />
  );
}
