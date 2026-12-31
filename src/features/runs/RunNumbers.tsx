import { VisuallyHidden } from "@/components/VisuallyHidden";
import { formatMoment } from "@/core/dates";
import { SourceTag } from "./RunStatus";
import { duration, previousValue, type Run, type RunResult, withUnit } from "./runs";
import styles from "./runs.module.css";

/** How sure one number is, in words the person can check. */
function certainty(result: RunResult, documents: number | undefined): string {
  const { range, run_count: runs } = result;
  const count = `${runs} ${runs === 1 ? "run" : "runs"}`;
  const basis = documents ? `${documents} test documents, ${count}` : count;
  if (!range) return basis;
  if (range.kind === "runs") return `${basis}. Between ${range.low} and ${range.high}`;
  const points = Math.round((range.high - range.low) / 2);
  return `${basis}. Can be off by about ${points} points`;
}

/** The results of a run as large numbers, each with its source in words below. */
export function RunNumbers({ run }: { run: Run }) {
  return (
    <>
      <div className={styles.cards}>
        {run.results.map((result) => {
          const before = previousValue(result);
          return (
            <div key={result.id} className={styles.card}>
              <span className={styles.muted}>{result.name}</span>
              <span className={styles.big}>
                {withUnit(result.value, result.unit)}
                {before !== undefined && (
                  <del className={styles.old}>
                    <VisuallyHidden>Before: </VisuallyHidden>
                    {withUnit(before, result.unit)}
                  </del>
                )}
              </span>
              <span className={styles.muted}>{certainty(result, run.recount?.documents)}</span>
              {result.baseline && (
                <span className={styles.muted}>
                  {result.baseline.label}: {withUnit(result.baseline.value, result.unit)}
                </span>
              )}
            </div>
          );
        })}
        <div className={styles.card}>
          <span className={styles.muted}>Time</span>
          <span className={styles.big}>
            {duration(run.started_at, run.ended_at) || "Not finished"}
          </span>
          <span className={styles.muted}>Started {formatMoment(run.started_at)}</span>
        </div>
      </div>
      {run.results.length > 0 && (
        <div className={styles.sources}>
          {run.results.map((result) => (
            <SourceTag key={result.id} source={result.source} subject={result.name} />
          ))}
        </div>
      )}
    </>
  );
}
