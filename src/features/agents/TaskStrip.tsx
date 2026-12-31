import { cx } from "@/components/ui/cx";
import { formatMoment } from "@/lib/dates";
import { ago, type TaskState } from "./agents";
import type { TaskDetail } from "./task";
import styles from "./task.module.css";

/** Which of the five steps a state stands at. */
const STEP_OF: Record<TaskState, number> = {
  queued: 0,
  sent_back: 0,
  taken: 2,
  asking: 2,
  no_news: 2,
  in_review: 3,
  approved: 4,
};

/** The life of a task, from the queue to Done. */
export function TaskStrip({ detail, now }: { detail: TaskDetail; now: Date }) {
  const { task, taken_at } = detail;
  const current = STEP_OF[task.state];
  const steps = [
    ["Queued", `${formatMoment(detail.queued_at)}, by ${detail.queued_by}`],
    ["Taken", taken_at ? `${formatMoment(taken_at)}, ${task.agent}` : "Not yet"],
    ["In progress", task.last_seen_at ? `Last word ${ago(task.last_seen_at, now)}` : "Not yet"],
    ["In review", current >= 3 ? "Waits for you" : "Not yet"],
    ["Approved", current === 4 ? "Done" : "Not yet. Only a person can do this"],
  ];
  return (
    <ol className={styles.strip} aria-label="Steps of this task">
      {steps.map(([name, note], index) => (
        <li
          key={name}
          className={cx(index === current && styles.current)}
          aria-current={index === current ? "step" : undefined}
        >
          <small>{name}</small>
          <span>{note}</span>
        </li>
      ))}
    </ol>
  );
}
