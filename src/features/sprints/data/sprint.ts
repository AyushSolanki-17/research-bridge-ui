/** Sprints as the server sends them, and the words for them. */

import { z } from "zod";

const statusSchema = z.enum(["ready", "waiting", "started", "done"]);

export const sprintSchema = z.object({
  id: z.string(),
  title: z.string(),
  goal: z.string(),
  order: z.number(),
  status: statusSchema,
  /** Names of unfinished sprints and tickets that come first. */
  waiting_for: z.array(z.string()),
  /** IDs of the sprints before this one. These are the arrows of the diagram. */
  needs: z.array(z.string()),
  /** The time step. Sprints in one column can run together. */
  column: z.number(),
  ticket_count: z.number(),
  done_count: z.number(),
});

export const sprintFormSchema = z.object({
  title: z.string().trim().min(1, "Give the sprint a title.").max(200),
  goal: z.string().max(5000),
});

export type SprintStatus = z.infer<typeof statusSchema>;
export type Sprint = z.infer<typeof sprintSchema>;
export type SprintDetails = z.infer<typeof sprintFormSchema>;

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
