import Link from "next/link";
import { cx } from "@/components/cx";
import styles from "./StepPath.module.css";

export type PathStep = { label: string; href?: string };

type StepPathProps = {
  /** What the steps are for, such as "Hand out work". */
  label: string;
  steps: PathStep[];
  /** The step that this screen is, counted from 0. Earlier steps show as passed. */
  current: number;
};

/** The numbered strip above a screen that is one step of a longer way. */
export function StepPath({ label, steps, current }: StepPathProps) {
  return (
    <nav className={styles.path} aria-label={`${label}: step ${current + 1} of ${steps.length}`}>
      <span>{label}</span>
      <ol>
        {steps.map((step, index) => (
          <li key={step.label} className={cx(index < current && styles.passed)}>
            {index === current && <b aria-current="step">{step.label}</b>}
            {index !== current && step.href && <Link href={step.href}>{step.label}</Link>}
            {index !== current && !step.href && step.label}
          </li>
        ))}
      </ol>
    </nav>
  );
}
