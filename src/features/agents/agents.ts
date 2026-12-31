/** Agents that the person starts, the tasks they take, and what they did. */

import type { PathStep } from "@/components/layout/StepPath";

export type TaskState =
  "queued" | "taken" | "asking" | "in_review" | "approved" | "sent_back" | "no_news";

export type Question = {
  id: string;
  text: string;
  asked_at: string;
  /** True when the agent asks to be allowed something, not for an opinion. */
  is_permission?: boolean;
};

export type Task = {
  id: string;
  ticket: { key: string; title: string; project: string };
  state: TaskState;
  /** Who has it. While queued, who it was asked for, or nobody. */
  agent: string | null;
  model: string | null;
  computer: string | null;
  last_word: string | null;
  last_seen_at: string | null;
  /** When it joined the queue, if the server says so. */
  queued_at?: string;
  /** The questions that still wait for an answer. */
  questions: Question[];
  attempts: number;
};

/** A ticket changed a file that the text of another ticket names. */
export type Conflict = { id: string; changed_by: string; file: string; named_by: string };

export const PERMISSIONS = [
  { id: "read_work", label: "Read tickets and linked artifacts", short: "Read" },
  {
    id: "read_papers",
    label: "Read papers and evidence",
    hint: "Only where the licence allows AI",
  },
  { id: "take_tasks", label: "Take tasks from the queue", short: "take tasks" },
  {
    id: "join_brainstorms",
    label: "Join brainstorms",
    hint: "Adds ideas and objections. Cannot vote",
  },
  { id: "report", label: "Report progress and ask questions", short: "report" },
  {
    id: "save_artifacts",
    label: "Attach results and save artifacts, as suggestions",
    hint: "You accept them before they count",
  },
] as const;

export type Permission = (typeof PERMISSIONS)[number]["id"];

export const NEVER_ALLOWED = [
  "Mark work Done",
  "Accept evidence or claims",
  "Delete anything",
  "Change its own permissions",
];

export type Connection = {
  id: string;
  agent: string;
  computer: string;
  projects: string[];
  permissions: Permission[];
  /** When the token ends, or nothing when the person signed in. */
  ends_at: string | null;
  last_used_at: string | null;
  /** Its tasks that have gone quiet. */
  no_news_tasks: number;
};

export type QueueData = { tasks: Task[]; agents: Connection[]; conflicts: Conflict[] };

/** The addresses these screens lead to. The page that shows a screen knows them. */
export type AgentPlaces = {
  queue: string;
  newTask: string;
  connect: string;
  connections: string;
  activity: string;
  sprint?: string;
  review?: string;
  code?: string;
  retention?: string;
  help?: string;
  artifacts?: string;
  task: (id: string) => string;
};

export const NEXT_TASK_WORDS = "Take the next task from Research Bridge";

/** The five steps from a sprint to the code, for the strip above a screen. */
export function handOutSteps(places: AgentPlaces): PathStep[] {
  const steps: [string, string | undefined][] = [
    ["Sprint", places.sprint],
    ["Queue", places.newTask],
    ["Follow", places.queue],
    ["Review", places.review],
    ["Code", places.code],
  ];
  return steps.map(([label, href]) => (href ? { label, href } : { label }));
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

function count(amount: number, unit: string): string {
  return `${amount} ${unit}${amount === 1 ? "" : "s"}`;
}

/** How long ago, or how long since, in words. */
export function since(moment: string, now: Date): string {
  const passed = Math.max(0, now.getTime() - new Date(moment).getTime());
  if (passed < MINUTE) return "less than a minute";
  if (passed < HOUR) return count(Math.floor(passed / MINUTE), "minute");
  if (passed < DAY) return count(Math.floor(passed / HOUR), "hour");
  return count(Math.floor(passed / DAY), "day");
}

export function ago(moment: string, now: Date): string {
  return `${since(moment, now)} ago`;
}

/** Whether an agent called within the last hour. */
export function isActive(connection: Connection, now: Date): boolean {
  if (!connection.last_used_at) return false;
  return now.getTime() - new Date(connection.last_used_at).getTime() < HOUR;
}

/** Whole days until a token ends, counting a part of a day as one. Zero or less has ended. */
export function daysLeft(endsAt: string, now: Date): number {
  return Math.ceil((new Date(endsAt).getTime() - now.getTime()) / DAY);
}

/** What an agent may do, in a few words for a table. */
export function mayWords(permissions: Permission[]): string {
  const words = PERMISSIONS.flatMap((permission) =>
    "short" in permission && permissions.includes(permission.id) ? [permission.short] : [],
  );
  if (words.length === 1 && words[0] === "Read") return "Read only";
  if (words.length === 0) return "Nothing";
  const sentence = words.join(", ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}
