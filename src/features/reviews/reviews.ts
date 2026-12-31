/** The record of an agent's work on a ticket, and the person's decision about it. */

import type { TrailLink } from "@/components/records/Trail";
import type { Usage } from "@/core/usage";

export type CheckResult = "passed" | "failed" | "not_run";

export type Check = { name: string; result: CheckResult; note: string | null };

export type Run = { id: string; name: string; href: string; detail: string; state: RunState };

export type RunState = "running" | "finished" | "failed" | "not_valid" | "no_news";

export type ChangedFile = { path: string; note: string | null; added: number; removed: number };

export type Attempt = {
  id: string;
  agent: string;
  model: string | null;
  computer: string | null;
  started_at: string;
  ended_at: string | null;
  branch: string;
  commits: { sha: string; message: string; href: string }[];
  checks: Check[];
  summary: string;
  problems: string[];
  not_done: string[];
  runs: Run[];
  artifacts: { id: string; title: string; href: string }[];
  pull_requests: { number: number; title: string; href: string }[];
  files: ChangedFile[];
  /** How the attempt stands. */
  state: "running" | "review" | "approved" | "sent_back" | "stopped";
  usage: Usage;
};

export type Ticket = { key: string; title: string; project: string };

export type WorkRecord = { ticket: Ticket; attempts: Attempt[] };

export type ReviewData = {
  ticket: Ticket;
  /** Sent back with the decision, so that an old page cannot decide. */
  version: number;
  goal: string;
  done_when: string[];
  attempt: Attempt;
  earlier_attempts: number;
  /** What the server warns about. It never blocks the person. */
  warnings: { id: string; text: string; href: string | null }[];
  why: TrailLink[];
  position: { index: number; total: number; next?: TrailLink };
  docs: "updated" | "not_updated" | "not_needed";
  /** A decision record that the agent suggests. */
  suggestion: { title: string; href: string } | null;
};

export type Decision = { decision: "approve" | "send_back"; comment: string; version: number };

export type ReviewPlaces = {
  queue: string;
  review: string;
  record: string;
  sprint?: string;
  newTask?: string;
  code?: string;
  /** Each step an agent took. */
  steps?: string;
};

/** The checks of an attempt in one sentence. */
export function checksHeadline(checks: Check[]): { text: string; isClean: boolean } {
  const total = checks.length;
  if (total === 0) return { text: "No checks were reported", isClean: false };
  const failed = checks.filter((check) => check.result === "failed").length;
  if (failed > 0) return { text: `${failed} of ${total} checks failed`, isClean: false };
  const missing = checks.filter((check) => check.result === "not_run").length;
  if (missing > 0) return { text: `${missing} of ${total} checks were not run`, isClean: false };
  const text = total === 1 ? "The 1 check passed" : `All ${total} checks passed`;
  return { text, isClean: true };
}

/** The added and removed lines of all files together. */
export function changedWords(files: ChangedFile[]): string {
  if (files.length === 0) return "No files reported";
  const added = files.reduce((total, file) => total + file.added, 0);
  const removed = files.reduce((total, file) => total + file.removed, 0);
  return `${files.length} ${files.length === 1 ? "file" : "files"}, +${added} −${removed}`;
}
