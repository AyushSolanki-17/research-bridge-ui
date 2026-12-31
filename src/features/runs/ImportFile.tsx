import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Note } from "@/components/feedback/Messages";
import { SelectField } from "@/components/forms/Form";
import { ButtonRow } from "@/components/layout/Bars";
import type { ImportColumnRole, ImportPreview, ImportRow } from "./record";
import styles from "./runs.module.css";

export type ImportProps = {
  preview?: ImportPreview | undefined;
  importError?: Error | undefined;
  /** Asks the server what the file holds. Nothing is saved. */
  onPreviewFile: (file: File) => void;
  onImport: (file: File, roles: Record<string, ImportColumnRole>) => void;
  /** Left out while runs cannot be brought from another tracker. Its buttons are then hidden. */
  onImportTracker?: ((tracker: Tracker) => void) | undefined;
};

export const TRACKERS = ["MLflow", "Weights and Biases", "Trackio"] as const;
export type Tracker = (typeof TRACKERS)[number];

/** Choose a file, see what is new, already here or wrong, and only then bring it in. */
export function ImportFile(props: ImportProps) {
  const { preview, importError, onPreviewFile, onImport, onImportTracker } = props;
  const [file, setFile] = useState<File>();
  const [roles, setRoles] = useState<Record<string, ImportColumnRole>>({});
  return (
    <div className={styles.form}>
      {onImportTracker && (
        <ButtonRow>
          {TRACKERS.map((tracker) => (
            <Button key={tracker} onClick={() => onImportTracker(tracker)}>
              {tracker}
            </Button>
          ))}
        </ButtonRow>
      )}
      <label className={styles.file}>
        File: a run file, CSV or JSON lines
        <input
          type="file"
          accept=".rbrun,.csv,.jsonl"
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            setFile(chosen);
            setRoles({});
            if (chosen) onPreviewFile(chosen);
          }}
        />
      </label>
      {importError && <ErrorPanel error={importError} />}
      {file && preview && (
        <Preview
          preview={preview}
          roles={roles}
          onRole={(column, role) => setRoles({ ...roles, [column]: role })}
          onImport={() => onImport(file, roles)}
        />
      )}
    </div>
  );
}

type PreviewProps = {
  preview: ImportPreview;
  roles: Record<string, ImportColumnRole>;
  onRole: (column: string, role: ImportColumnRole) => void;
  onImport: () => void;
};

function Preview({ preview, roles, onRole, onImport }: PreviewProps) {
  const { columns, problems } = preview;
  const isDecided = columns.every((column) => roles[column] !== undefined);
  return (
    <>
      {columns.length > 0 && (
        <fieldset className={styles.columns}>
          <legend>Which columns are settings and which are results?</legend>
          {columns.map((column) => (
            <SelectField
              key={column}
              label={column}
              value={roles[column] ?? ""}
              onChange={(event) => onRole(column, roleOf(event.target.value))}
            >
              <option value="" disabled>
                Choose
              </option>
              <option value="setting">Setting</option>
              <option value="result">Result</option>
              <option value="leave_out">Leave out</option>
            </SelectField>
          ))}
        </fieldset>
      )}
      <Group title="New" rows={preview.new} />
      <Group title="Already here" rows={preview.already_here} />
      <div className={styles.wrap}>
        <h3>Problems {problems.length}</h3>
        {problems.length === 0 ? (
          <Note>None.</Note>
        ) : (
          <ul className={styles.answers}>
            {problems.map((problem) => (
              <li key={`${problem.line} ${problem.message}`}>
                Line {problem.line}: {problem.message}
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className={styles.muted}>
        Numbers from a CSV or JSON file keep the mark “Typed by a person”.
      </p>
      <Button
        variant="primary"
        disabled={preview.new.length === 0 || !isDecided}
        onClick={onImport}
      >
        Bring in {preview.new.length} new
      </Button>
    </>
  );
}

function roleOf(value: string): ImportColumnRole {
  return value === "setting" || value === "result" ? value : "leave_out";
}

function Group({ title, rows }: { title: string; rows: ImportRow[] }) {
  return (
    <div className={styles.wrap}>
      <h3>
        {title} {rows.length}
      </h3>
      {rows.length === 0 ? (
        <Note>None.</Note>
      ) : (
        <ul className={styles.answers}>
          {rows.map((row) => (
            <li key={`${row.line} ${row.name}`}>
              {row.line === null ? "" : `Line ${row.line}: `}
              {row.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
