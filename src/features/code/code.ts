/** The code of a project as the server last heard it from GitHub. */

export type CheckState = "passed" | "failed" | "running" | "not_known";

export type PullRequest = {
  id: string;
  number: number;
  title: string;
  href: string;
  branch: string;
  into: string;
  ticket: { key: string; href: string; state: "todo" | "in_progress" | "review" | "done" } | null;
  checks: { state: CheckState; passed: number; failed: number };
  code_state: "draft" | "open" | "merged" | "closed";
};

export type Commit = {
  sha: string;
  message: string;
  href: string;
  repository: string;
  runs: { id: string; name: string; href: string }[];
};

export type Repository = {
  id: string;
  name: string;
  detail: string;
  access: "read" | "write";
};

export type CodeData = {
  pulls: PullRequest[];
  repositories: Repository[];
  commits: Commit[];
  /** When GitHub last answered. Null when it never did. */
  answered_at: string | null;
  /** True when the last question got no answer, so the page shows old news. */
  is_stale: boolean;
};

export const CODE_STATE_WORDS: Record<PullRequest["code_state"], string> = {
  draft: "Draft",
  open: "Open",
  merged: "Merged",
  closed: "Closed",
};

/** The checks of a pull request in words. "Not known" is never counted as passed. */
export function checkWords({ state, passed, failed }: PullRequest["checks"]): string {
  if (state === "failed") return `Failed: ${failed} of ${passed + failed}`;
  if (state === "passed") return `Passed: ${passed}`;
  return state === "running" ? "Running" : "Not known";
}

/** How long ago GitHub answered, in words. */
export function answerAge(answeredAt: string | null, now: Date): string {
  if (!answeredAt) return "GitHub has not answered yet";
  const minutes = Math.max(0, Math.round((now.getTime() - Date.parse(answeredAt)) / 60_000));
  if (minutes < 60) return `Updated ${minutes} min ago from GitHub`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `Updated ${hours} hours ago from GitHub`;
  return `Updated ${Math.round(hours / 24)} days ago from GitHub`;
}
