import Link from "next/link";
import styles from "./runs.module.css";

const STEPS = [
  { id: "decision", label: "Decision" },
  { id: "plan", label: "Plan" },
  { id: "run", label: "Run" },
  { id: "result", label: "Result" },
  { id: "conclude", label: "Conclude" },
  { id: "claim", label: "Claim" },
  { id: "paper", label: "Paper" },
] as const;

export type ClaimStep = (typeof STEPS)[number]["id"];
export type ClaimStepLinks = Partial<Record<ClaimStep, string>>;

/** The way from a decision to the paper, with the step of this screen marked. */
export function ClaimSteps({ current, links }: { current: ClaimStep; links: ClaimStepLinks }) {
  return (
    <nav className={styles.steps} aria-label="Prove a claim">
      <span className={styles.muted}>Prove a claim</span>
      <ol>
        {STEPS.map((step) => {
          const href = links[step.id];
          const isHere = step.id === current;
          return (
            <li key={step.id} aria-current={isHere ? "step" : undefined}>
              {href && !isHere ? <Link href={href}>{step.label}</Link> : step.label}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
