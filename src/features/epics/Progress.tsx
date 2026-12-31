import { doneOf, type EpicTicket } from "./epics";
import styles from "./epics.module.css";

/** How many tickets are done, as a bar and as words. */
export function Progress({ tickets }: { tickets: EpicTicket[] }) {
  const { done, all } = doneOf(tickets);
  return (
    <span className={styles.progress}>
      <progress max={all || 1} value={done} aria-hidden="true" />
      <span className={styles.quiet}>{all === 0 ? "No tickets" : `${done} of ${all} done`}</span>
    </span>
  );
}
