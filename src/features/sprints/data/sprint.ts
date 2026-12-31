/** The types of sprints, as the server sends them, and the words for them. */

export type SprintStatus = "ready" | "waiting" | "started" | "done";

export type Sprint = {
  id: string;
  title: string;
  goal: string;
  order: number;
  status: SprintStatus;
  /** Names of unfinished sprints and tickets that come first. */
  waiting_for: string[];
  /** IDs of the sprints before this one. These are the arrows of the diagram. */
  needs: string[];
  /** The time step. Sprints in one column can run together. */
  column: number;
  ticket_count: number;
  done_count: number;
};

export type SprintDetails = Pick<Sprint, "title" | "goal">;

/** Says in words whether a sprint can start. */
export function describeStatus(sprint: Sprint): string {
  const words: Record<SprintStatus, string> = {
    ready: "Can start now",
    waiting: `Waits for ${sprint.waiting_for.join(", ")}`,
    started: "Started",
    done: "Done",
  };
  return words[sprint.status];
}
