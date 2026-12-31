/** One task while an agent works on it, and a question that stops it. */

import type { TrailLink } from "@/components/records/Trail";
import type { Usage } from "@/core/usage";
import type { Question, Task } from "./agents";

export type Progress = { id: string; text: string; at: string };

/** A change or a check that the app can see for itself, such as from GitHub. */
export type Seen = {
  id: string;
  title: string;
  href: string;
  detail: string;
  source: string;
};

export type TaskDetail = {
  task: Task;
  goal: string;
  done_when: string;
  repository: string | null;
  rules: string[];
  ticket_href: string;
  attachments: { id: string; label: string; href: string }[];
  queued_at: string;
  queued_by: string;
  taken_at: string | null;
  progress: Progress[];
  seen: Seen[];
  usage: Usage;
};

export type QuestionDetail = {
  question: Question;
  agent: string;
  model: string;
  ticket_key: string;
  why: TrailLink[];
  position: { index: number; total: number; next?: TrailLink };
  /** The answers that the agent suggests. */
  options: { id: string; label: string; detail: string }[];
  tried: { id: string; label: string; detail: string; result: "failed" | "not_used" }[];
  waits: {
    key: string;
    title: string;
    detail: string;
    href: string;
    state: "blocked" | "waiting";
  }[];
  last_seen_at: string | null;
};
