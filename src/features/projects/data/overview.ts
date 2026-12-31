/** What the overview of one project shows. A part that the project does not have is left out. */

import type { Step } from "@/components/records/Chain";
import type { StateOf } from "@/components/records/StateTag";
import type { ProjectKind } from "./project";

export type Stat = { label: string; value: string; detail: string };

export type Item = {
  id: string;
  title: string;
  href: string;
  detail?: string;
  state?: StateOf;
};

export type Waiting = Item & { side: "research" | "engineering"; action: string };

export type SprintSummary = {
  title: string;
  href: string;
  state: "ready" | "waiting" | "started" | "done";
  detail: string;
  counts: { done: number; in_review: number; in_progress: number; todo: number };
};

export type AgentSummary = {
  id: string;
  name: string;
  model: string;
  state: "working" | "waiting" | "idle";
};

export type ProjectOverview = {
  name: string;
  goal: string;
  kind: ProjectKind;
  uses_epics: boolean;
  question: { title: string; href: string; state: "open" | "answered" | "dropped" } | null;
  chain: Step[];
  stats: Stat[];
  waiting: Waiting[];
  decisions: Item[];
  /** Engineering. */
  sprint: SprintSummary | null;
  epics: Item[];
  agents: AgentSummary[];
  code: Item[];
  /** Research. */
  questions: Item[];
  papers: Item[];
  experiments: Item[];
  claims: Item[];
  paper_plan: Item[];
};
