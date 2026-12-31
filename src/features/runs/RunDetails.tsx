import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/actions/Button";
import { KeyFacts, Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Section } from "@/components/layout/Page";
import { formatMoment } from "@/core/dates";
import {
  fileSize,
  isSafeHttpUrl,
  type RecordRef,
  type Run,
  type RunEvent,
  shortHash,
} from "./runs";
import styles from "./runs.module.css";

/** What the script sent, one line for each event. */
export function ScriptLog({ events }: { events: RunEvent[] }) {
  return (
    <Section title="What the script sent">
      {events.length === 0 ? (
        <Note>Nothing has arrived from a script.</Note>
      ) : (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling box needs the keyboard.
        <pre className={styles.log} tabIndex={0}>
          {events.map((event) => (
            <div key={event.number}>
              <span className={styles.time}>{new Date(event.at).toLocaleTimeString()}</span>{" "}
              <strong>{event.kind}</strong> {event.text}
            </div>
          ))}
        </pre>
      )}
    </Section>
  );
}

function recordLink(record: RecordRef | null): ReactNode {
  if (!record) return "Not recorded";
  return <Link href={record.href}>{record.title}</Link>;
}

function commitValue(run: Run): ReactNode {
  if (!run.commit) return "Not recorded";
  const sha = <code>{shortHash(run.commit.sha)}</code>;
  const link =
    run.commit.url && isSafeHttpUrl(run.commit.url) ? (
      <a href={run.commit.url} rel="noreferrer">
        {sha} in GitHub
      </a>
    ) : (
      sha
    );
  if (!run.has_uncommitted_changes) return link;
  return (
    <>
      {link}. Not committed: {run.changed_files.join(", ") || "some changes"}
    </>
  );
}

function agentWork(run: Run): ReactNode {
  const sender = run.sent_by;
  if (sender.by !== "agent") return `No agent. Sent by ${sender.by} ${sender.name}`;
  const name = `Agent ${sender.name} · ${sender.model}`;
  if (!sender.work) return `${name}. Its work is not recorded`;
  return (
    <>
      <Link href={sender.work.href}>{sender.work.title}</Link> by {name}
    </>
  );
}

/** Everything that someone needs to get the same numbers, and where each thing leads. */
export function ToRepeatIt({ run }: { run: Run }) {
  const settings = Object.entries(run.settings)
    .map(([name, value]) => `${name}=${value}`)
    .join(" ");
  return (
    <Section title="To repeat it">
      <div className={styles.wrap}>
        <KeyFacts
          facts={[
            { name: "Ticket", value: recordLink(run.ticket) },
            { name: "Experiment", value: recordLink(run.experiment) },
            { name: "Commit", value: commitValue(run) },
            { name: "Agent’s work", value: agentWork(run) },
            { name: "Seed", value: run.seed ?? "Not recorded" },
            { name: "Settings", value: settings ? <code>{settings}</code> : "Not recorded" },
            { name: "Environment", value: run.environment ?? "Not recorded" },
            { name: "Computer", value: run.computer ?? "Not recorded" },
            { name: "Cost", value: run.cost ?? "Not known" },
            { name: "Last signal", value: formatMoment(run.last_signal_at) },
          ]}
        />
      </div>
    </Section>
  );
}

/** The files the run sent. Only their names and fingerprints may be here, not their contents. */
export function RunFiles({ run, filesHref }: { run: Run; filesHref: string }) {
  return (
    <Section title="Files" count={run.files.length}>
      {run.files.length === 0 ? (
        <Note>No files were sent.</Note>
      ) : (
        <div className={styles.wrap}>
          <Rows>
            {run.files.map((file) => (
              <Row
                key={file.name}
                title={<code>{file.name}</code>}
                detail={`${fileSize(file.size)} · ${file.place}`}
                end={
                  <ButtonLink href={filesHref} size="small" aria-label={`Open ${file.name}`}>
                    Open
                  </ButtonLink>
                }
              />
            ))}
          </Rows>
        </div>
      )}
    </Section>
  );
}
