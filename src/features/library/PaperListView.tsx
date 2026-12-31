"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { DataTable } from "@/components/data/DataTable";
import { Dialog } from "@/components/feedback/Dialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { type Crumb, PageHeader } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/useLoaded";
import { AddPaperForm } from "./AddPaperForm";
import { factsLine, licenceOf, type Paper, titleOf } from "./library";
import styles from "./library.module.css";

export type PaperRow = { paper: Paper; href: string; question?: { text: string; href: string } };

type PaperListViewProps = {
  data: Loaded<PaperRow[]>;
  crumbs?: Crumb[];
  onAdd: (doi: string) => void | Promise<void>;
};

/** The papers of a project. */
export function PaperListView({ data, crumbs = [], onAdd }: PaperListViewProps) {
  const [isAdding, setIsAdding] = useState(false);
  const count = data.status === "ready" ? data.value.length : undefined;
  return (
    <>
      <PageHeader
        title="Papers"
        crumbs={crumbs}
        summary={count === undefined ? undefined : `${count} ${count === 1 ? "paper" : "papers"}`}
        actions={
          count !== undefined && (
            <Button variant="primary" onClick={() => setIsAdding(true)}>
              <Icon name="plus" />
              Add a paper
            </Button>
          )
        }
      />
      <LoadedView data={data} label="Loading papers…">
        {(rows) =>
          rows.length === 0 ? (
            <EmptyState title="No papers yet">
              Add a paper by its DOI, then write notes on it.
            </EmptyState>
          ) : (
            <PaperTable rows={rows} />
          )
        }
      </LoadedView>
      {isAdding && (
        <Dialog title="Add a paper" onClose={() => setIsAdding(false)}>
          <AddPaperForm onAdd={onAdd} onDone={() => setIsAdding(false)} />
        </Dialog>
      )}
    </>
  );
}

function PaperTable({ rows }: { rows: PaperRow[] }) {
  return (
    <DataTable
      label="Papers"
      items={rows}
      keyOf={(row) => row.paper.id}
      columns={[
        {
          heading: "Paper",
          cell: ({ paper, href }) => (
            <span className={styles.paper}>
              <Link href={href}>{titleOf(paper)}</Link>
              <span className={styles.quiet}>{factsLine(paper)}</span>
            </span>
          ),
        },
        { heading: "Licence", cell: ({ paper }) => licenceOf(paper) },
        { heading: "Notes", cell: ({ paper }) => paper.note_count },
        {
          heading: "Question",
          cell: ({ question }) =>
            question ? (
              <Link href={question.href}>{question.text}</Link>
            ) : (
              <span className={styles.quiet}>None linked</span>
            ),
        },
      ]}
    />
  );
}
