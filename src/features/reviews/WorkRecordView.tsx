"use client";

import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { FilterMenu } from "@/components/actions/FilterMenu";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { PageHeader } from "@/components/layout/Page";
import { ReportedByAgent } from "@/components/records/ReportedByAgent";
import type { Loaded } from "@/core/api/useLoaded";
import { formatDay } from "@/core/dates";
import { ATTEMPT_WORDS, AttemptSection } from "./AttemptSection";
import type { Attempt, ReviewPlaces, WorkRecord } from "./reviews";
import styles from "./reviews.module.css";

type WorkRecordViewProps = {
  data: Loaded<WorkRecord>;
  places: ReviewPlaces;
  onExport: () => void;
};

/** Every attempt at a ticket, failed ones too, with links to what each one made. */
export function WorkRecordView({ data, places, onExport }: WorkRecordViewProps) {
  return (
    <LoadedView data={data} label="Loading the work record…">
      {(record) => (
        <>
          <PageHeader
            title="Work record"
            crumbs={[{ label: record.ticket.project }, { label: record.ticket.key }]}
            meta={<ReportedByAgent />}
            summary={`${record.ticket.key} · ${record.ticket.title}`}
            actions={
              <Button onClick={onExport}>
                <Icon name="download" size={15} />
                Export
              </Button>
            }
          />
          <Attempts attempts={record.attempts} places={places} />
        </>
      )}
    </LoadedView>
  );
}

type Filters = { agent: string; result: string; date: string };

const dayOf = (attempt: Attempt) => attempt.started_at.slice(0, 10);

function matches(attempt: Attempt, filters: Filters): boolean {
  if (filters.agent && attempt.agent !== filters.agent) return false;
  if (filters.result && attempt.state !== filters.result) return false;
  return !filters.date || dayOf(attempt) === filters.date;
}

function optionsOf(values: string[], label: (value: string) => string) {
  return [...new Set(values)].map((value) => ({ value, label: label(value) }));
}

function Attempts({ attempts, places }: { attempts: Attempt[]; places: ReviewPlaces }) {
  const [filters, setFilters] = useState<Filters>({ agent: "", result: "", date: "" });
  if (attempts.length === 0) {
    return (
      <EmptyState title="No agent has worked on this yet">
        When one takes the ticket, what it does is kept here.
      </EmptyState>
    );
  }
  // Newest first. A try keeps the number of its place in time.
  const inTime = [...attempts].sort((one, other) => one.started_at.localeCompare(other.started_at));
  const shown = inTime.filter((attempt) => matches(attempt, filters)).reverse();
  const choose = (part: Partial<Filters>) => setFilters({ ...filters, ...part });
  return (
    <>
      <div className={styles.filters}>
        <FilterMenu
          name="Agent"
          chosen={filters.agent || undefined}
          choices={optionsOf(
            attempts.map((item) => item.agent),
            (value) => value,
          )}
          onChoose={(agent) => choose({ agent: agent ?? "" })}
        />
        <FilterMenu
          name="Result"
          chosen={filters.result || undefined}
          choices={Object.entries(ATTEMPT_WORDS).map(([value, [label]]) => ({ value, label }))}
          onChoose={(result) => choose({ result: result ?? "" })}
        />
        <FilterMenu
          name="Date"
          chosen={filters.date || undefined}
          choices={optionsOf(attempts.map(dayOf), formatDay)}
          onChoose={(date) => choose({ date: date ?? "" })}
        />
        <span className={styles.total}>
          {attempts.length === 1 ? "1 try" : `${attempts.length} tries`}
        </span>
      </div>
      {shown.length === 0 && <p className={styles.line}>No try matches these filters.</p>}
      {shown.map((attempt) => (
        <AttemptSection
          key={attempt.id}
          attempt={attempt}
          number={inTime.indexOf(attempt) + 1}
          places={places}
        />
      ))}
      <p className={styles.line}>
        Failed tries stay here. Time, tokens and cost are missing unless the agent reports them.
      </p>
    </>
  );
}
