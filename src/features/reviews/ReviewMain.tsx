import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Section } from "@/components/layout/Page";
import { MadeBy } from "@/components/records/MadeBy";
import { ReportedByAgent } from "@/components/records/ReportedByAgent";
import { StateTag } from "@/components/records/StateTag";
import { formatMoment } from "@/core/dates";
import type { Attempt, Check, ReviewData, ReviewPlaces } from "./reviews";
import styles from "./reviews.module.css";

/** What was asked, beside what the agent says. What it did not do comes before its summary. */
export function Told({ review }: { review: ReviewData }) {
  const { attempt } = review;
  return (
    <div className={styles.pair}>
      <Section title="What was asked">
        <p className={styles.text}>{review.goal}</p>
        <h3>Done when</h3>
        <ul className={styles.bullets}>
          {review.done_when.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>
      <Section title="What the agent says">
        <NotDone items={attempt.not_done} />
        <p className={styles.text}>{attempt.summary}</p>
        {attempt.problems.length > 0 && (
          <>
            <h3>Problems</h3>
            <ul className={styles.bullets}>
              {attempt.problems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        )}
        <div className={styles.by}>
          <ReportedByAgent />
          <MadeBy
            maker={{ by: "agent", name: attempt.agent, model: attempt.model ?? "model not known" }}
          />
          {attempt.ended_at && <span>{formatMoment(attempt.ended_at)}</span>}
        </div>
      </Section>
    </div>
  );
}

export function NotDone({ items }: { items: string[] }) {
  return (
    <div className={styles.notDone}>
      <h3>Not done</h3>
      {items.length === 0 && <p>The agent reports nothing left out.</p>}
      {items.length > 0 && (
        <ul className={styles.bullets}>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Changes({ attempt, places }: { attempt: Attempt; places: ReviewPlaces }) {
  const all = places.code && (
    <ButtonLink href={places.code} size="small">
      See all changes
    </ButtonLink>
  );
  return (
    <Section title="Changes" actions={all}>
      {attempt.files.length === 0 && <Note>No changed files were reported.</Note>}
      {attempt.files.length > 0 && (
        <Rows>
          {attempt.files.map((file) => (
            <Row
              key={file.path}
              title={<code>{file.path}</code>}
              detail={file.note}
              end={`+${file.added} −${file.removed}`}
            />
          ))}
        </Rows>
      )}
    </Section>
  );
}

export function Commits({ commits }: { commits: Attempt["commits"] }) {
  return (
    <Section title="Commits">
      {commits.length === 0 && <Note>No commits were reported.</Note>}
      {commits.length > 0 && (
        <Rows>
          {commits.map((commit) => (
            <Row
              key={commit.sha}
              title={<Link href={commit.href}>{commit.message}</Link>}
              detail={<code>{commit.sha.slice(0, 7)}</code>}
            />
          ))}
        </Rows>
      )}
    </Section>
  );
}

function checkState(check: Check) {
  return <StateTag kind="test" state={check.result} />;
}

export function ChecksAndRuns({ attempt }: { attempt: Attempt }) {
  return (
    <div className={styles.pair}>
      <Section title="Checks">
        {attempt.checks.length === 0 && <Note>No checks were reported.</Note>}
        {attempt.checks.length > 0 && (
          <Rows>
            {attempt.checks.map((check) => (
              <Row
                key={check.name}
                title={check.name}
                detail={check.note}
                end={checkState(check)}
              />
            ))}
          </Rows>
        )}
        <p className={styles.small}>Accuracy comes from runs, not from checks.</p>
      </Section>
      <Section title="Runs">
        {attempt.runs.length === 0 && <Note>This work sent no runs.</Note>}
        {attempt.runs.length > 0 && (
          <Rows>
            {attempt.runs.map((run) => (
              <Row
                key={run.id}
                title={<Link href={run.href}>{run.name}</Link>}
                detail={run.detail}
                end={<StateTag kind="run" state={run.state} />}
              />
            ))}
          </Rows>
        )}
      </Section>
    </div>
  );
}
