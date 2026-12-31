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
