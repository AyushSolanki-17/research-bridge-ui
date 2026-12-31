import Link from "next/link";
import { cx } from "@/components/cx";
import styles from "./Chain.module.css";

const STEP_NAMES = {
  question: "Question",
  decision: "Decision",
  ticket: "Ticket",
  agent_work: "Agent’s work",
  experiment: "Experiment",
  run: "Run",
  result: "Result",
  claim: "Claim",
  section: "Section",
};

export type StepKind = keyof typeof STEP_NAMES;

/** A step without a record is missing from the chain, and the strip says so. */
export type Step = { kind: StepKind; record?: { title: string; href: string } };

/** The strip from the question to the paper section. `current` is the step of the open screen. */
export function Chain({ steps, current }: { steps: Step[]; current?: StepKind }) {
  return (
    <nav className={styles.box} aria-label="Trace from question to paper">
      <ol className={styles.steps}>
        {steps.map(({ kind, record }) => (
          <li key={kind} className={cx(styles.step, kind === current && styles.current)}>
            <span className={styles.kind}>{STEP_NAMES[kind]}</span>
            {record ? (
              <Link
                href={record.href}
                className={styles.record}
                aria-current={kind === current ? "page" : undefined}
              >
                {record.title}
              </Link>
            ) : (
              <span className={styles.missing}>Not recorded</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
