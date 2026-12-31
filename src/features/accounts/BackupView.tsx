import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { DataTable } from "@/components/data/DataTable";
import { Dialog } from "@/components/feedback/Dialog";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Choice, TextField } from "@/components/forms/Form";
import { ButtonRow } from "@/components/layout/Bars";
import { PageHeader, Section } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import { formatDayOf, formatMoment } from "@/core/dates";
import type { AutomaticBackup, BackupData, StoredBackup } from "./accounts";
import styles from "./accounts.module.css";

type BackupViewProps = {
  data: Loaded<BackupData>;
  /* Hidden until the app can do them. Today the commands below are the way. */
  onBackUp?: (() => void) | undefined;
  onRestore?: ((id: string, saveFirst: boolean) => void) | undefined;
  onChangeAutomatic?: ((automatic: AutomaticBackup) => void) | undefined;
};

/** When the last backup was made, the earlier ones, and how to make or put back one. */
export function BackupView({ data, ...actions }: BackupViewProps) {
  const isOnlyHere = data.status === "ready" && data.value.is_only_on_this_computer;
  return (
    <>
      <PageHeader
        title="Backup"
        summary={`${isOnlyHere ? "Your work is only on this computer. " : ""}A backup protects it.`}
      />
      <LoadedView data={data} label="Loading…">
        {(value) => <Backup data={value} {...actions} />}
      </LoadedView>
    </>
  );
}

type BackupProps = Omit<BackupViewProps, "data"> & { data: BackupData };

function Backup({ data, onBackUp, onRestore, onChangeAutomatic }: BackupProps) {
  const [restoring, setRestoring] = useState<StoredBackup>();
  return (
    <>
      <LastBackup backup={data.last_backup} onBackUp={onBackUp} />
      {data.backups && data.backups.length > 0 && (
        <Section title="Backups">
          <DataTable
            label="Backups"
            items={data.backups}
            keyOf={(backup) => backup.id}
            columns={[
              { heading: "When", cell: (backup) => formatMoment(backup.at) },
              { heading: "Size", cell: (backup) => backup.size },
              { heading: "Contains", cell: (backup) => backup.contains },
              {
                heading: "Restore",
                cell: (backup) =>
                  onRestore && (
                    <Button
                      size="small"
                      aria-label={`Restore the backup from ${formatMoment(backup.at)}`}
                      onClick={() => setRestoring(backup)}
                    >
                      Restore
                    </Button>
                  ),
              },
            ]}
          />
        </Section>
      )}
      {data.automatic && onChangeAutomatic && (
        <Automatic automatic={data.automatic} onChange={onChangeAutomatic} />
      )}
      <Section title="Make a backup">
        <p>Run this in the server’s folder. The server may keep running.</p>
        <CopyBox label="Back up" text="make backup" />
        <p className={styles.wrap}>
          It saves a file with the date in its name in <code>~/.research-bridge/backups</code>. Copy
          it to another disk too.
        </p>
      </Section>
      <Section title="Put a backup back">
        <p>Stop the server first. Work that is newer than the backup is replaced.</p>
        <CopyBox label="Restore" text="make restore file=<backup>" />
      </Section>
      {restoring && onRestore && (
        <Restore backup={restoring} onRestore={onRestore} onClose={() => setRestoring(undefined)} />
      )}
    </>
  );
}

type LastBackupProps = {
  backup: BackupData["last_backup"];
  onBackUp: (() => void) | undefined;
};

function daysSince(moment: string): string {
  const days = Math.max(0, Math.floor((Date.now() - Date.parse(moment)) / 86_400_000));
  if (days === 0) return "today";
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

function LastBackup({ backup, onBackUp }: LastBackupProps) {
  if (backup === undefined && !onBackUp) return null;
  return (
    <div className={styles.note}>
      {backup === null && <strong>There is no backup yet.</strong>}
      {backup && (
        <>
          <strong>Last backup: {daysSince(backup.at)}</strong>
          <span className={styles.wrap}>
            {formatMoment(backup.at)} · {backup.size} · <code>{backup.path}</code>
          </span>
        </>
      )}
      {onBackUp && (
        <Button variant="primary" onClick={onBackUp}>
          Back up now
        </Button>
      )}
    </div>
  );
}

type RestoreProps = {
  backup: StoredBackup;
  onRestore: (id: string, saveFirst: boolean) => void;
  onClose: () => void;
};

function Restore({ backup, onRestore, onClose }: RestoreProps) {
  const [saveFirst, setSaveFirst] = useState(true);
  return (
    <Dialog title={`Restore the backup from ${formatDayOf(backup.at)}?`} onClose={onClose}>
      <p>Work from after {formatMoment(backup.at)} will be replaced.</p>
      {backup.newer && <p>{backup.newer} are newer than this backup.</p>}
      <Choice
        type="checkbox"
        label="First save a copy of what I have now"
        checked={saveFirst}
        onChange={() => setSaveFirst(!saveFirst)}
      />
      <ButtonRow>
        <Button
          variant="danger"
          onClick={() => {
            onRestore(backup.id, saveFirst);
            onClose();
          }}
        >
          Restore
        </Button>
        <Button onClick={onClose}>Cancel</Button>
      </ButtonRow>
    </Dialog>
  );
}

type AutomaticProps = {
  automatic: AutomaticBackup;
  onChange: (automatic: AutomaticBackup) => void;
};

function Automatic({ automatic, onChange }: AutomaticProps) {
  return (
    <Section title="Automatic">
      <Choice
        type="checkbox"
        label="Back up every week"
        checked={automatic.is_weekly}
        onChange={() => onChange({ ...automatic, is_weekly: !automatic.is_weekly })}
      />
      <TextField
        label="Folder"
        defaultValue={automatic.folder}
        onBlur={(event) => {
          const folder = event.target.value.trim();
          if (folder && folder !== automatic.folder) onChange({ ...automatic, folder });
        }}
      />
      <Choice
        type="checkbox"
        label="Include PDFs"
        checked={automatic.includes_pdfs}
        onChange={() => onChange({ ...automatic, includes_pdfs: !automatic.includes_pdfs })}
      />
      <p className={styles.muted}>
        Keys are not included. You enter your AI keys again after a restore.
      </p>
    </Section>
  );
}
