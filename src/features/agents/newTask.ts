/** A task that the person is putting together before it joins the queue. */

import type { Connection } from "./agents";

export type AttachmentKind =
  "tickets" | "decision" | "decision_record" | "template" | "paper" | "note";

export type Attachment = {
  id: string;
  kind: AttachmentKind;
  label: string;
  detail?: string;
  words: number;
  /** How many records it stands for, such as the tickets of a sprint. */
  records: number;
  is_chosen: boolean;
};

export type WorkChoice = {
  id: string;
  kind: "ticket" | "sprint";
  label: string;
  /** The name an agent can ask for this task by. */
  reference: string;
  goal: string;
  done_when: string;
  repository: string | null;
  branch: string;
  attachments: Attachment[];
  /** Artifacts of the project that are not offered here. */
  other_artifacts: number;
};

export type NewTaskData = { choices: WorkChoice[]; repositories: string[]; agents: Connection[] };

export const LIMITS = [
  { id: "ask_before_packages", label: "Ask me before adding packages" },
  { id: "ask_before_changing_goal", label: "Ask me before changing the goal or the checks" },
  { id: "own_branch", label: "Work on its own branch" },
] as const;

export type Limits = Record<(typeof LIMITS)[number]["id"], boolean>;

export type NewTask = {
  choice_id: string;
  repository: string | null;
  branch: string;
  for_agent: string | null;
  attachments: string[];
  limits: Limits;
};

/** What a new task holds before the person changes anything. */
export function startingTask(choice: WorkChoice): NewTask {
  return {
    choice_id: choice.id,
    repository: choice.repository,
    branch: choice.branch,
    for_agent: null,
    attachments: choice.attachments.filter((item) => item.is_chosen).map((item) => item.id),
    limits: { ask_before_packages: true, ask_before_changing_goal: true, own_branch: true },
  };
}

export function chosenAttachments(choice: WorkChoice, task: NewTask): Attachment[] {
  return choice.attachments.filter((item) => task.attachments.includes(item.id));
}

const KIND_NAMES: Record<AttachmentKind, string> = {
  tickets: "Tickets",
  decision: "Decisions",
  decision_record: "Decision records",
  template: "Templates",
  paper: "Papers",
  note: "Private notes",
};

/** The records that leave the app, one line for each kind. */
export function leaving(chosen: Attachment[]): { name: string; value: string }[] {
  return Object.entries(KIND_NAMES).map(([kind, name]) => {
    const amount = chosen
      .filter((item) => item.kind === kind)
      .reduce((total, item) => total + item.records, 0);
    return { name, value: amount === 0 ? "None" : String(amount) };
  });
}
