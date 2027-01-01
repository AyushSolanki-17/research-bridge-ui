/** Projects as the server sends them, and the words for them. */

import { z } from "zod";

const kindSchema = z.enum(["both", "engineering", "research"]);
const partSchema = z.enum(["engineering", "research"]);

const milestoneSchema = z.object({
  id: z.string(),
  name: z.string(),
  due_on: z.string().nullable(),
  done_at: z.string().nullable(),
  is_overdue: z.boolean(),
});

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  short_name: z.string(),
  goal: z.string(),
  kind: kindSchema,
  /** The parts that are turned on. Show only these. */
  parts: z.array(partSchema),
  state: z.enum(["active", "archived", "deleted"]).optional(),
  uses_epics: z.boolean().optional(),
  milestones: z.array(milestoneSchema),
  next_deadline: milestoneSchema.nullable(),
});

export type ProjectKind = z.infer<typeof kindSchema>;
export type Part = z.infer<typeof partSchema>;
export type Milestone = z.infer<typeof milestoneSchema>;
export type Project = z.infer<typeof projectSchema>;

/** The shape of the form. The server decides everything else, such as whether a name is free. */
export const projectFormSchema = z.object({
  name: z.string().trim().min(1, "Give the project a name.").max(200),
  goal: z.string().trim().min(1, "Write the goal you want to reach.").max(5000),
  kind: kindSchema,
});

export const newProjectFormSchema = projectFormSchema.extend({
  short_name: z.string().regex(/^[A-Za-z]{2,5}$/, "Use 2 to 5 letters."),
});

export const milestoneFormSchema = z.object({
  name: z.string().trim().min(1, "Give the milestone a name.").max(200),
  /** Empty without a date. */
  due_on: z.string(),
});

export type ProjectDetails = z.infer<typeof projectFormSchema>;
export type NewProject = z.infer<typeof newProjectFormSchema>;
export type MilestoneForm = z.infer<typeof milestoneFormSchema>;
export type MilestoneDetails = Pick<Milestone, "name" | "due_on">;

export const KIND_NAMES: Record<ProjectKind, string> = {
  both: "Research and engineering",
  engineering: "Engineering",
  research: "Research",
};

export type ProjectListState = "active" | "archived" | "deleted";

/** A project as the list shows it. */
export type ListedProject = Pick<Project, "id" | "name" | "short_name" | "goal" | "kind"> & {
  state: ProjectListState;
  next_deadline: Milestone | null;
  waiting_count: number;
  /** Why nothing moves, when the project has been quiet. */
  stalled_since?: string;
};

export type QuietProject = {
  id: string;
  name: string;
  days: number;
  last_open_item: string;
  href: string;
};

export type ProjectList = { projects: ListedProject[]; quiet: QuietProject | null };

/** What a new project is made of. */
export type ProjectDraft = NewProject & { milestones: MilestoneDetails[] };

/** What the chosen kind of project will show, as the person reads it. */
export function shownParts(kind: ProjectKind): string[] {
  const research = ["Questions, papers, evidence, claims, paper plan", "Experiments and runs"];
  const engineering = "Agents, repositories, pull requests, docs";
  return [
    "Overview, board, sprints, timeline",
    ...(kind === "engineering" ? [] : research),
    ...(kind === "research" ? [] : [engineering]),
  ];
}
