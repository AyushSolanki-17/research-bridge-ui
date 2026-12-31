import Link from "next/link";
import { formatDay } from "@/core/dates";
import type { Project } from "../data/project";
import styles from "../projects.module.css";

/** The key facts of a project, at a glance. */
export function ProjectTiles({ project }: { project: Project }) {
  const deadline = project.next_deadline;
  const done = project.milestones.filter((milestone) => milestone.done_at !== null).length;
  return (
    <div className={styles.tiles}>
      <p className={styles.tile}>
        Next deadline
        <strong>{deadline?.due_on ? formatDay(deadline.due_on) : "None"}</strong>
        {deadline ? deadline.name : "Add a milestone with a date."}
      </p>
      <p className={styles.tile}>
        Milestones done
        <strong>{done}</strong>
        of {project.milestones.length}
      </p>
      <p className={styles.tile}>
        Work
        <strong>
          <Link href={`/projects/${project.id}/board`}>Board</Link>
        </strong>
        Tickets and sprints
      </p>
    </div>
  );
}
