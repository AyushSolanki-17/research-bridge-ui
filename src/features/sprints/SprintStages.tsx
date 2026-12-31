import Link from "next/link";
import { Tag, type Tone } from "@/components/ui/Tag";
import { describeStatus, type Sprint, type SprintStatus } from "./sprint";
import styles from "./sprints.module.css";
import { stageName, stagesOf } from "./stages";

export const STATUS_TONES: Record<SprintStatus, Tone> = {
  ready: "green",
  waiting: "plain",
  started: "blue",
  done: "green",
};

type SprintStagesProps = { projectId: string; sprints: Sprint[] };

/** Sprints from left to right. The list below it says the same in words. */
export function SprintStages({ projectId, sprints }: SprintStagesProps) {
  return (
    <section className={styles.stages} aria-label="Order of the sprints">
      {stagesOf(sprints).map((stage, index) => (
        <div key={stage.column} className={styles.stage}>
          <p className={styles.stageName}>{stageName(index, stage.sprints.length)}</p>
          {stage.sprints.map((sprint) => (
            <Link
              key={sprint.id}
              className={styles.node}
              href={`/projects/${projectId}/board?sprint=${sprint.id}`}
            >
              <strong>{sprint.title}</strong>
              <Tag tone={STATUS_TONES[sprint.status]}>{describeStatus(sprint)}</Tag>
              <span className={styles.quiet}>
                {sprint.done_count} of {sprint.ticket_count} tickets done
              </span>
            </Link>
          ))}
        </div>
      ))}
    </section>
  );
}
