import { CopyBox } from "@/components/ui/CopyBox";
import { LoadedView } from "@/components/ui/LoadedView";
import { PageHeader, Section } from "@/components/ui/Page";
import { formatMoment } from "@/lib/dates";
import type { Loaded } from "@/lib/useLoaded";
import type { BackupData } from "./accounts";
import styles from "./accounts.module.css";

/** When the last backup was made, and the command that makes one. The app starts no programs. */
export function BackupView({ data }: { data: Loaded<BackupData> }) {
  return (
    <>
      <PageHeader title="Backup" summary="A backup protects your work." />
      <LoadedView data={data} label="Loading…">
        {(value) => (
          <>
            <LastBackup backup={value.last_backup} />
            <Section title="Make a backup">
              <p>Run this in the server’s folder. The server may keep running.</p>
              <CopyBox label="Back up" text="make backup" />
              <p>
                It saves a file with the date in its name in <code>~/.research-bridge/backups</code>
                . Copy it to another disk too.
              </p>
            </Section>
            <Section title="Put a backup back">
              <p>Stop the server first. Work that is newer than the backup is replaced.</p>
              <CopyBox label="Restore" text="make restore file=<backup>" />
            </Section>
          </>
        )}
      </LoadedView>
    </>
  );
}

function LastBackup({ backup }: { backup: BackupData["last_backup"] }) {
  if (backup === undefined) return null;
  if (backup === null) {
    return (
      <div className={styles.note}>
        <strong>There is no backup yet.</strong>
      </div>
    );
  }
  return (
    <div className={styles.note}>
      <strong>Last backup: {formatMoment(backup.at)}</strong>
      <span className={styles.wrap}>
        {backup.size} · <code>{backup.path}</code>
      </span>
    </div>
  );
}
