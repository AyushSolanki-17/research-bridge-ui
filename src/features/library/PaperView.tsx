"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Button } from "@/components/actions/Button";
import { FilterMenu } from "@/components/actions/FilterMenu";
import { Tag } from "@/components/data/Tag";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note as Quiet } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { FilterBar } from "@/components/layout/Bars";
import { type Crumb, PageHeader, Section, Split } from "@/components/layout/Page";
import { MadeBy } from "@/components/records/MadeBy";
import { SourceChip } from "@/components/records/SourceChip";
import type { Loaded } from "@/core/api/loaded";
import { formatDay } from "@/core/dates";
import { type Note, notesIn, type Paper, titleOf } from "./library";
import styles from "./library.module.css";
import { type NewNote, NoteForm } from "./NoteForm";
import { PaperSides } from "./PaperSides";

export type NoteRow = {
  note: Note;
  author: string;
};

export type PaperPage = {
  paper: Paper;
  href: string;
  notes: NoteRow[];
  questions: { id: string; text: string; href: string }[];
  tickets: { id: string; key: string; href: string }[];
  /** When false, hides the "Link to" selector on the note form because the server does not store note links. */
  canLinkNotes?: boolean;
};

export type PaperActions = {
  onAddNote: (note: NewNote) => void | Promise<void>;
  onLinkQuestion: (questionId: string | null) => void | Promise<void>;
  /** Removes the paper together with its notes. */
  onRemove: () => void | Promise<void>;
};

type PaperViewProps = PaperActions & { data: Loaded<PaperPage>; crumbs?: Crumb[] };

/** One paper with the notes on it. */
export function PaperView({ data, ...rest }: PaperViewProps) {
  return (
    <LoadedView data={data} label="Loading the paper…">
      {(page) => <ReadyPaper page={page} {...rest} />}
    </LoadedView>
  );
}

type ReadyProps = Omit<PaperViewProps, "data"> & { page: PaperPage };

function ReadyPaper({ page, crumbs = [], onAddNote, onLinkQuestion, onRemove }: ReadyProps) {
  const [isRemoving, setIsRemoving] = useState(false);
  const form = useRef<HTMLDivElement>(null);
  return (
    <>
      <PageHeader
        title="Notes"
        crumbs={crumbs}
        summary={`${titleOf(page.paper)} · ${notesIn(page.notes.length)}`}
        actions={
          <>
            <Button onClick={() => setIsRemoving(true)}>Remove paper</Button>
            <Button
              variant="primary"
              onClick={() => form.current?.querySelector("textarea")?.focus()}
            >
              <Icon name="plus" />
              Write a note
            </Button>
          </>
        }
      />
      <Split
        aside={
          <>
            <div ref={form}>
              <Section title="New note">
                <NoteForm
                  targets={page.canLinkNotes === false ? [] : targetsOf(page)}
                  onSave={onAddNote}
                />
              </Section>
            </div>
            <PaperSides
              paper={page.paper}
              questions={page.questions}
              onLinkQuestion={onLinkQuestion}
            />
          </>
        }
      >
        <Notes page={page} />
      </Split>
      {isRemoving && (
        <RemoveDialog page={page} onRemove={onRemove} onClose={() => setIsRemoving(false)} />
      )}
    </>
  );
}

/** What a note can belong to, and where each one is. */
function targetsOf({ questions, tickets }: PaperPage) {
  return [
    ...questions.map(({ id, text, href }) => ({
      id,
      label: `Question: ${text}`,
      href,
      kind: "question" as const,
    })),
    ...tickets.map(({ id, key, href }) => ({ id, label: key, href, kind: "ticket" as const })),
  ];
}

function Notes({ page }: { page: PaperPage }) {
  const [linked, setLinked] = useState<string>();
  if (page.notes.length === 0) return <Quiet>No notes on this paper yet.</Quiet>;
  const targets = targetsOf(page);
  const linkOf = ({ note }: NoteRow) =>
    targets.find((target) => target.id === (note.ticket_id ?? note.question_id));
  const used = targets.filter((target) => page.notes.some((row) => linkOf(row)?.id === target.id));
  const shown = page.notes.filter((row) => !linked || linkOf(row)?.id === linked);
  return (
    <>
      <FilterBar count={notesIn(shown.length)}>
        <FilterMenu
          name="Linked to"
          choices={used.map(({ id, label }) => ({ value: id, label }))}
          chosen={linked}
          onChoose={setLinked}
        />
      </FilterBar>
      {shown.map((row) => {
        const { note, author } = row;
        const link = linkOf(row);
        return (
          <article key={note.id} className={styles.note}>
            <p>{note.text}</p>
            <div className={styles.marks}>
              {note.page && (
                <SourceChip
                  source={{
                    kind: "paper",
                    paper: page.paper.authors[0] ?? titleOf(page.paper),
                    page: note.page,
                    href: page.href,
                  }}
                />
              )}
              {link && (
                <Link href={link.href}>
                  <Tag tone="blue">{link.label}</Tag>
                </Link>
              )}
              <MadeBy maker={{ by: "person", name: author }} />
              <span>{formatDay(note.made_at.slice(0, 10))}</span>
            </div>
          </article>
        );
      })}
    </>
  );
}

type RemoveProps = { page: PaperPage; onRemove: PaperActions["onRemove"]; onClose: () => void };

function RemoveDialog({ page, onRemove, onClose }: RemoveProps) {
  const [error, setError] = useState<Error>();
  const count = page.notes.length;

  function remove() {
    setError(undefined);
    Promise.resolve()
      .then(() => onRemove())
      .then(
        () => {
          onClose();
        },
        (failure: unknown) => {
          setError(
            failure instanceof Error ? failure : new Error("We could not remove this paper."),
          );
        },
      );
  }

  return (
    <Dialog title="Remove this paper?" onClose={onClose}>
      <p>
        {count === 0
          ? "It has no notes. You can add it again by its DOI."
          : `${notesIn(count)} on it ${count === 1 ? "is" : "are"} removed with it.`}
      </p>
      {error && <ErrorPanel error={error} />}
      <Button variant="danger" onClick={remove}>
        {count === 0 ? "Remove paper" : `Remove paper and ${notesIn(count)}`}
      </Button>
    </Dialog>
  );
}
