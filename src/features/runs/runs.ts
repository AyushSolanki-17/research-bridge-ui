/** Runs as the server describes them, and plain functions about them. */

import type { Step } from "@/components/records/Chain";

export type RunState = "running" | "finished" | "failed" | "no_news" | "not_valid";

export type NumberSource =
  "counted_again" | "sent_by_script" | "reported_by_agent" | "typed_by_person";

export type RunWarning =
  "no_commit" | "code_not_committed" | "no_seed" | "only_one_run" | "no_news";

export type ResultVersion = { value: number; source: NumberSource; reason: string; at: string };

export type RunResult = {
  id: string;
  name: string;
  value: number;
  unit: string;
  source: NumberSource;
  /** Every value the result has had, the oldest first. */
  versions: ResultVersion[];
  /** The lowest and highest of several runs, or how far one run can be off. */
  range: { low: number; high: number; kind: "runs" | "wilson" } | null;
  run_count: number;
  /** The same result of the run that the others are measured against. */
  baseline?: { label: string; value: number } | null;
};

export type RunFile = {
  name: string;
  size: number;
  sha256: string;
  /** Where the content is, in words the server chose. */
  place: string;
};

export type RecordRef = { id: string; title: string; href: string };

export type Sender =
  | { by: "person"; name: string }
  | { by: "script"; name: string }
  | { by: "agent"; name: string; model: string; work: RecordRef | null };

/** What the script sent against what the server counted from its answers. */
export type Recount = {
  name: string;
  sent: number;
  counted: number;
  answers: number;
  documents: number;
  repeated: number;
  missing: number;
};

export type Run = {
  id: string;
  number: number;
  state: RunState;
  ticket: RecordRef | null;
  experiment: RecordRef | null;
  commit: { sha: string; url: string | null } | null;
  has_uncommitted_changes: boolean;
  changed_files: string[];
  seed: number | null;
  /** The settings file or a short line of settings. */
  settings: Record<string, string | number | boolean>;
  environment: string | null;
  computer: string | null;
  cost: string | null;
  started_at: string;
  ended_at: string | null;
  last_signal_at: string;
  results: RunResult[];
  files: RunFile[];
  warnings: RunWarning[];
  sent_by: Sender;
  recount: Recount | null;
};

/** One line of what the script sent, as `GET /runs/{id}/events` returns it. */
export type RunEvent = {
  number: number;
  kind: "start" | "data" | "step" | "answers" | "finished" | "failed";
  at: string;
  text: string;
};

export type ClaimUse = RecordRef & {
  meaning: "supports" | "partly_supports" | "speaks_against";
  has_changed: boolean;
};

/** A document with several answers, as `GET /runs/{id}/answers?only=repeated` lists it. */
export type RepeatedAnswer = { document: string; answers: string[] };

export type RunPageData = {
  run: Run;
  events: RunEvent[];
  repeated: RepeatedAnswer[];
  claims: ClaimUse[];
  reports: RecordRef[];
  /** The way from the question to the paper, when the server gives it. */
  chain?: Step[];
  /** The comparison table that holds this run. */
  comparison?: (RecordRef & { rows: number }) | null;
};

export const SOURCE_WORDS: Record<NumberSource, string> = {
  counted_again: "counted again by us",
  sent_by_script: "sent by the script",
  reported_by_agent: "reported by an agent",
  typed_by_person: "typed by a person",
};

export const WARNING_WORDS: Record<RunWarning, string> = {
  no_commit: "No commit was recorded.",
  code_not_committed: "The code was not committed.",
  no_seed: "No seed was recorded.",
  only_one_run: "There is only one run with these settings.",
  no_news: "Nothing has arrived for more than 10 minutes.",
};

/** Whether nobody can repeat the run, because its code or its seed is missing. */
export function isNotRepeatable(run: Run): boolean {
  return run.commit === null || run.has_uncommitted_changes || run.seed === null;
}

/** Whether a person or a recount replaced a value of a finished run. */
export function isCorrected(run: Run): boolean {
  return run.state === "finished" && run.results.some((result) => result.versions.length > 1);
}

/** The value a result had before its latest version, if it had one. */
export function previousValue(result: RunResult): number | undefined {
  return result.versions.length > 1 ? result.versions.at(-2)?.value : undefined;
}

/** A number as written, with its unit. */
export function withUnit(value: number, unit: string): string {
  return unit ? `${value.toLocaleString()} ${unit}` : value.toLocaleString();
}

/** How long a run took, such as "1 h 48 min". Nothing while it has no end. */
export function duration(start: string, end: string | null): string {
  if (!end) return "";
  const minutes = Math.round((Date.parse(end) - Date.parse(start)) / 60_000);
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} h ${minutes % 60} min` : `${minutes} min`;
}

export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** The short form of a commit or fingerprint. */
export function shortHash(hash: string): string {
  return hash.slice(0, 7);
}

/** The runs that can be compared, and what `GET /projects/{id}/runs/compare` says about them. */
export type CompareData = {
  /** What the runs belong to, such as the title of an experiment. */
  title: string;
  runs: Run[];
  chosen: string[];
  differing_settings: string[];
  /** The run that the others are measured against, such as "Full attention". */
  baseline?: { run_id: string; label: string } | null;
  /** How far to trust the differences, in words the server chose. */
  accuracy_note?: string | null;
};

export type StoredFile = RunFile & {
  run_number: number;
  run_href: string;
  /** Set when the file got a new fingerprint after its run. */
  changed?: { at: string; reason: string; history_href: string } | null;
};

/** Whether the run shows the correction form, which also holds the "Not valid" button. */
export function hasOpenRecount(run: Run): boolean {
  const recount = run.recount;
  if (run.state !== "finished" || !recount || recount.sent === recount.counted) return false;
  const result = run.results.find((item) => item.name === recount.name);
  return result !== undefined && result.value !== recount.counted;
}

/** Whether a link from the server uses http or https. */
export function isSafeHttpUrl(url: string): boolean {
  if (!URL.canParse(url)) return false;
  const protocol = new URL(url).protocol;
  return protocol === "http:" || protocol === "https:";
}

/** The ending of a file name, such as "jsonl". */
export function fileKind(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1) : "no ending";
}
