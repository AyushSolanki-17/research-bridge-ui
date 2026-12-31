import { Note } from "@/components/feedback/Messages";
import { type Result, showNumber } from "./experiments";
import styles from "./experiments.module.css";

export type LabelledResult = { label: string; result: Result };

/** How sure a number is: its range and the number of runs behind it, in words. */
function sureness(result: Result): string {
  const runs = result.run_count === 1 ? "Only one run" : `${result.run_count} runs`;
  if (!result.range) return `${runs}, no range`;
  const { low, high } = result.range;
  const kind = result.run_count === 1 ? "95% interval" : "range";
  return `${runs}, ${kind} ${low} to ${high}`;
}

export function Results({ results }: { results: LabelledResult[] }) {
  if (results.length === 0) return <Note>No results yet.</Note>;
  return (
    <ul className={styles.results}>
      {results.map(({ label, result }) => (
        <li key={result.id}>
          <span>{label}</span>
          <strong>{showNumber(result.value, result.unit)}</strong>
          <span className={styles.quiet}>{sureness(result)}</span>
        </li>
      ))}
    </ul>
  );
}
