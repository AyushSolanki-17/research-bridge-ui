/** The types of projects, as the server sends them, and the words for them. */

export type ProjectKind = "both" | "engineering" | "research";
export type Part = "engineering" | "research";

export type Milestone = {
  id: string;
  name: string;
  due_on: string | null;
  done_at: string | null;
  is_overdue: boolean;
};

export type Project = {
  id: string;
  name: string;
  short_name: string;
  goal: string;
  kind: ProjectKind;
  /** The parts that are turned on. Show only these. */
  parts: Part[];
  milestones: Milestone[];
  next_deadline: Milestone | null;
};

export type ProjectDetails = Pick<Project, "name" | "goal" | "kind">;
export type NewProject = ProjectDetails & Pick<Project, "short_name">;
export type MilestoneDetails = Pick<Milestone, "name" | "due_on">;

export const KIND_NAMES: Record<ProjectKind, string> = {
  both: "Research and engineering",
  engineering: "Engineering",
  research: "Research",
};
