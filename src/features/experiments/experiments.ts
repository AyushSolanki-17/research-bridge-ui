/** Experiments, their runs and what they showed. */

import type { STATE_LOOKS } from "@/components/records/states";

export type ExperimentState = keyof typeof STATE_LOOKS.experiment;
export type Outcome = keyof typeof STATE_LOOKS.outcome;
export type RunState = keyof typeof STATE_LOOKS.run;
export type HypothesisState = keyof typeof STATE_LOOKS.hypothesis;

export type DataSource = { name: string; version: string; place: string };
export type Measure = { name: string; unit: string; better: string };

export type Experiment = {
  id: string;
  title: string;
  goal: string;
  hypothesis_id: string | null;
  method: string;
  data: DataSource[];
  settings: string;
  measures: Measure[];
  state: ExperimentState;
  outcome: Outcome | null;
  conclusion: string | null;
  /** IDs of the runs that the conclusion rests on. */
  based_on: string[];
  plan_version: number;
  warnings: string[];
  version: number;
};

/** A number of a run. `range` is the lowest and highest, or a 95% interval for one run. */
export type Result = {
  id: string;
  name: string;
  value: number;
  unit: string;
  versions: { value: number; reason: string; at: string }[];
  range: { low: number; high: number } | null;
  run_count: number;
};

export type Run = {
  id: string;
  number: number;
  state: RunState;
  commit: string | null;
  has_uncommitted_changes: boolean;
  seed: number | null;
  settings: Record<string, string | number>;
  results: Result[];
  last_signal_at: string | null;
};

export type Conclusion = {
  outcome: Outcome;
  conclusion: string;
  /** Left out when the hypothesis keeps its state. */
  hypothesis_state?: HypothesisState;
  /** The runs that the person rests the conclusion on. */
  based_on: string[];
};

export function nameOfRun(run: Run): string {
  const settings = Object.entries(run.settings).map(([name, value]) => `${name} ${value}`);
  return [`Run ${run.number}`, ...settings].join(" · ");
}

export function showNumber(value: number, unit: string): string {
  return unit ? `${value} ${unit}` : String(value);
}

/** The numbers of a run in one line, with the old number where one was corrected. */
export function numbersOf(run: Run): string {
  return run.results
    .map((result) => {
      const before = result.versions.at(-1);
      const was = before ? `, was ${before.value}` : "";
      return `${result.name} ${showNumber(result.value, result.unit)}${was}`;
    })
    .join(" · ");
}

export function isCorrected(run: Run): boolean {
  return run.results.some((result) => result.versions.length > 0);
}

/** A finished run with its code and seed recorded, so that it can be repeated. */
export function isRepeatable(run: Run): boolean {
  return (
    run.state === "finished" &&
    run.commit !== null &&
    !run.has_uncommitted_changes &&
    run.seed !== null
  );
}
