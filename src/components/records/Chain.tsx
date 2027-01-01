import Link from "next/link";
import { cx } from "@/components/cx";
import { Icon } from "@/components/icons/Icon";
import styles from "./Chain.module.css";

const STEP_NAMES = {
  question: "Question",
  paper: "Paper",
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

export type ExtendedChainItem = {
  id: string;
  title: string;
  href?: string;
};

/** A step without a record is missing from the chain, and the strip says so. */
export type Step = {
  kind: StepKind;
  record?: { title: string; href: string };
  /** Extra items from the extended chain, such as another claim of the same question. */
  extended?: ExtendedChainItem[];
};

/** The strip from the question to the paper section. `current` is the step of the open screen. */
export function Chain({ steps, current }: { steps: Step[]; current?: StepKind }) {
  return (
    <nav className={styles.box} aria-label="Trace from question to paper">
      <ol className={styles.steps}>
        {steps.map(({ kind, record, extended }) => (
          <li key={kind} className={cx(styles.step, kind === current && styles.current)}>
            <span className={styles.kind}>{STEP_NAMES[kind]}</span>
            {record && (
              <Link
                href={record.href}
                className={styles.record}
                aria-current={kind === current ? "page" : undefined}
              >
                {record.title}
              </Link>
            )}
            {!record && (!extended || extended.length === 0) && (
              <span className={styles.missing}>Not recorded</span>
            )}
            {extended && extended.length > 0 && (
              <ul aria-label={`${STEP_NAMES[kind]} from the extended chain`}>
                {extended.map((item) => (
                  <li key={item.id}>
                    <Icon name="link" />{" "}
                    {item.href ? (
                      <Link href={item.href}>{item.title}</Link>
                    ) : (
                      <span>{item.title}</span>
                    )}{" "}
                    <span>(from the extended chain)</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
