import Link from "next/link";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { DataTable } from "@/components/data/DataTable";
import { Dialog } from "@/components/feedback/Dialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { SelectField } from "@/components/forms/Form";
import { FilterBar } from "@/components/layout/Bars";
import { PageHeader } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import { formatDayOf } from "@/core/dates";
import { fileKind, fileSize, type StoredFile } from "./runs";
import styles from "./runs.module.css";

type RunFilesViewProps = {
  data: Loaded<StoredFile[]>;
  onOpen: (file: StoredFile) => void;
  onDeleteCopies: () => void;
};

/** Every file that runs sent, with its size, fingerprint and place. */
export function RunFilesView({ data, onOpen, onDeleteCopies }: RunFilesViewProps) {
  const [isAsking, setIsAsking] = useState(false);
  const hasFiles = data.status === "ready" && data.value.length > 0;
  return (
    <>
      <PageHeader
        title="Files and results"
        summary="What your scripts sent. Models stay where you trained them"
        actions={hasFiles && <Button onClick={() => setIsAsking(true)}>Delete our copies</Button>}
      />
      <LoadedView data={data} label="Loading the files…">
        {(files) => <Files files={files} onOpen={onOpen} />}
      </LoadedView>
      {isAsking && (
        <Dialog title="Delete our copies?" onClose={() => setIsAsking(false)}>
          <p>
            The contents that the server keeps are deleted and cannot be brought back. Names,
            fingerprints and scores stay. Files on your own computers are not touched.
          </p>
          <Button
            variant="danger"
            onClick={() => {
              setIsAsking(false);
              onDeleteCopies();
            }}
          >
            Delete the copies
          </Button>
        </Dialog>
      )}
    </>
  );
}

const ALL = "all";

type Filter = { run: string; kind: string; place: string };

const FILTERS = [
  { name: "run", label: "Run", textOf: (file: StoredFile) => `Run ${file.run_number}` },
  { name: "kind", label: "Kind", textOf: (file: StoredFile) => fileKind(file.name) },
  { name: "place", label: "Place", textOf: (file: StoredFile) => file.place },
] as const;

type FilesProps = { files: StoredFile[]; onOpen: (file: StoredFile) => void };

function Files({ files, onOpen }: FilesProps) {
  const [filter, setFilter] = useState<Filter>({ run: ALL, kind: ALL, place: ALL });
  if (files.length === 0) {
    return <EmptyState title="No files yet">Files that a run sends appear here.</EmptyState>;
  }
  const shown = files.filter((file) =>
    FILTERS.every(({ name, textOf }) => filter[name] === ALL || filter[name] === textOf(file)),
  );
  const total = shown.reduce((sum, file) => sum + file.size, 0);
  return (
    <>
      <FilterBar
        count={
          <>
            {shown.length} {shown.length === 1 ? "file" : "files"}, {fileSize(total)}
          </>
        }
      >
        {FILTERS.map(({ name, label, textOf }) => (
          <SelectField
            key={name}
            label={label}
            value={filter[name]}
            onChange={(event) => setFilter({ ...filter, [name]: event.target.value })}
          >
            <option value={ALL}>All</option>
            {[...new Set(files.map(textOf))].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </SelectField>
        ))}
      </FilterBar>
      <DataTable
        label="Files"
        items={shown}
        keyOf={(file) => `${file.run_number}-${file.name}`}
        columns={[
          { heading: "File", cell: (file) => <code className={styles.wrap}>{file.name}</code> },
          {
            heading: "Run",
            cell: (file) => <Link href={file.run_href}>Run {file.run_number}</Link>,
          },
          { heading: "Size", cell: (file) => fileSize(file.size) },
          {
            heading: "Fingerprint",
            cell: (file) => (
              <code>
                sha256 {file.sha256.slice(0, 4)}…{file.sha256.slice(-4)}
              </code>
            ),
          },
          { heading: "Place", cell: (file) => file.place },
          {
            heading: "Open",
            cell: (file) => (
              <Button size="small" aria-label={`Open ${file.name}`} onClick={() => onOpen(file)}>
                Open
              </Button>
            ),
          },
        ]}
      />
      {shown.map(
        (file) =>
          file.changed && (
            <div key={`${file.run_number}-${file.name}`} className={styles.note}>
              <span className={styles.noteTitle}>One file changed after its run</span>
              <span>
                <code>{file.name}</code> from Run {file.run_number} has a new fingerprint since{" "}
                {formatDayOf(file.changed.at)}. {file.changed.reason}
              </span>
              <ButtonLink href={file.changed.history_href} size="small">
                See history
              </ButtonLink>
            </div>
          ),
      )}
    </>
  );
}
