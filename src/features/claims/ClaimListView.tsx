"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { FilterMenu } from "@/components/actions/FilterMenu";
import { DataTable } from "@/components/data/DataTable";
import { Dialog } from "@/components/feedback/Dialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { FilterBar } from "@/components/layout/Bars";
import { type Crumb, PageHeader } from "@/components/layout/Page";
import { StateTag } from "@/components/records/StateTag";
import { STATE_LOOKS } from "@/components/records/states";
import type { Loaded } from "@/core/api/loaded";
import { ClaimForm, type NewClaim } from "./ClaimForm";
import type { Claim, Meaning } from "./claims";
import styles from "./claims.module.css";

export type ClaimRow = {
  claim: Claim;
  href: string;
  /** The paper plan's sections that hold the claim. */
  sections: string[];
  /** The papers behind it. */
  papers: string[];
};

export type ClaimList = { rows: ClaimRow[]; questions: { id: string; text: string }[] };

type ClaimListViewProps = {
  data: Loaded<ClaimList>;
  crumbs?: Crumb[];
  startWriting?: boolean;
  startQuestionId?: string | null;
  onAdd: (claim: NewClaim) => void | Promise<void>;
};

function claimsIn(count: number): string {
  return count === 1 ? "1 claim" : `${count} claims`;
}

function summaryOf(rows: ClaimRow[]): string {
  const flagged = rows.filter((row) => row.claim.flags.length > 0).length;
  return `${claimsIn(rows.length)} · ${flagged} ${flagged === 1 ? "needs" : "need"} a look`;
}

/** Every claim of a project, with its proof and its flags. */
export function ClaimListView({
  data,
  crumbs = [],
  startWriting = false,
  startQuestionId = null,
  onAdd,
}: ClaimListViewProps) {
  const [isWriting, setIsWriting] = useState(startWriting);
  const rows = data.status === "ready" ? data.value.rows : undefined;
  return (
    <>
      <PageHeader
        title="Claims"
        crumbs={crumbs}
        summary={rows && summaryOf(rows)}
        actions={
          rows && (
            <Button variant="primary" onClick={() => setIsWriting(true)}>
              <Icon name="plus" />
              Write a claim
            </Button>
          )
        }
      />
      <LoadedView data={data} label="Loading claims…">
        {(list) => (
          <>
            <FilteredClaims rows={list.rows} />
            {isWriting && (
              <Dialog title="Write a claim" onClose={() => setIsWriting(false)}>
                <ClaimForm
                  {...(startQuestionId
                    ? { start: { text: "", question_id: startQuestionId } }
                    : {})}
                  questions={list.questions}
                  onSave={onAdd}
                  onDone={() => setIsWriting(false)}
                />
              </Dialog>
            )}
          </>
        )}
      </LoadedView>
    </>
  );
}

type Filters = { flag?: string; section?: string; paper?: string };

function matches({ claim, sections, papers }: ClaimRow, filters: Filters): boolean {
  return (
    (!filters.flag || claim.flags.some((flag) => flag === filters.flag)) &&
    (!filters.section || sections.includes(filters.section)) &&
    (!filters.paper || papers.includes(filters.paper))
  );
}

function namesIn(rows: ClaimRow[], pick: (row: ClaimRow) => string[]) {
  return [...new Set(rows.flatMap(pick))].map((name) => ({ value: name, label: name }));
}

function FilteredClaims({ rows }: { rows: ClaimRow[] }) {
  const [filters, setFilters] = useState<Filters>({});
  if (rows.length === 0) {
    return (
      <EmptyState title="No claims yet">
        A claim is a sentence that your paper says is true. Write one, then link its proof.
      </EmptyState>
    );
  }
  const shown = rows.filter((row) => matches(row, filters));
  const set = (name: keyof Filters) => (value: string | undefined) =>
    setFilters({ ...filters, [name]: value });
  const flags = [...new Set(rows.flatMap((row) => row.claim.flags))];
  return (
    <>
      <FilterBar count={claimsIn(shown.length)}>
        <FilterMenu
          name="Flag"
          choices={flags.map((flag) => ({ value: flag, label: STATE_LOOKS.claimFlag[flag][0] }))}
          chosen={filters.flag}
          onChoose={set("flag")}
        />
        <FilterMenu
          name="Section"
          choices={namesIn(rows, (row) => row.sections)}
          chosen={filters.section}
          onChoose={set("section")}
        />
        <FilterMenu
          name="Paper"
          choices={namesIn(rows, (row) => row.papers)}
          chosen={filters.paper}
          onChoose={set("paper")}
        />
      </FilterBar>
      {shown.length === 0 ? (
        <Note>No claim matches these filters.</Note>
      ) : (
        <ClaimTable rows={shown} />
      )}
    </>
  );
}

const MEANINGS = Object.keys(STATE_LOOKS.proof) as Meaning[];

function ProofCounts({ claim }: { claim: Claim }) {
  if (claim.proofs.length === 0) return <span className={styles.quiet}>None yet</span>;
  return (
    <span className={styles.tags}>
      {MEANINGS.map((meaning) => {
        const count = claim.proofs.filter((proof) => proof.meaning === meaning).length;
        if (count === 0) return null;
        const label = `${STATE_LOOKS.proof[meaning][0]} ${count}`;
        return <StateTag key={meaning} kind="proof" state={meaning} label={label} />;
      })}
    </span>
  );
}

function ClaimTable({ rows }: { rows: ClaimRow[] }) {
  return (
    <DataTable
      label="Claims"
      items={rows}
      keyOf={(row) => row.claim.id}
      columns={[
        {
          heading: "Claim",
          cell: ({ claim, href }) => (
            <Link href={href} className={styles.claim}>
              {claim.text}
            </Link>
          ),
        },
        { heading: "Proof", cell: ({ claim }) => <ProofCounts claim={claim} /> },
        {
          heading: "Flags",
          cell: ({ claim }) =>
            claim.flags.length === 0 ? (
              <span className={styles.quiet}>None</span>
            ) : (
              <span className={styles.tags}>
                {claim.flags.map((flag) => (
                  <StateTag key={flag} kind="claimFlag" state={flag} />
                ))}
              </span>
            ),
        },
        {
          heading: "Section",
          cell: ({ sections }) =>
            sections.join(", ") || <span className={styles.quiet}>In no section</span>,
        },
      ]}
    />
  );
}
