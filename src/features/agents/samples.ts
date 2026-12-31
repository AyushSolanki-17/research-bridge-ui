/** Made-up agents, tasks and calls, for the preview pages and tests. */

import type { Activity, ActivityData } from "./activity";
import { type AgentPlaces, type Connection, DAY, type QueueData, type Task } from "./agents";
import type { ConnectionsData } from "./ConnectionsView";
import type { ConnectData, Setup } from "./connect";
import type { Attachment, NewTaskData } from "./newTask";

export const SAMPLE_PLACES: AgentPlaces = {
  queue: "/preview/agents/queue",
  newTask: "/preview/agents/new-task",
  connect: "/preview/agents/connect",
  connections: "/preview/agents/connections",
  activity: "/preview/agents/activity",
  retention: "/preview/agents/activity",
  help: "/preview/agents/connect",
  artifacts: "/preview/agents/new-task",
  task: () => "/preview/agents/queue",
};

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const daysFromNow = (days: number) => new Date(Date.now() + days * DAY - 60_000).toISOString();

const CONNECTION: Connection = {
  id: "c1",
  agent: "Claude Code",
  computer: "Asha’s laptop",
  projects: ["LDM", "WEB"],
  permissions: ["read_work", "read_papers", "take_tasks", "report", "save_artifacts"],
  ends_at: null,
  last_used_at: minutesAgo(2),
  no_news_tasks: 0,
};

export const SAMPLE_CONNECTIONS: Connection[] = [
  CONNECTION,
  {
    ...CONNECTION,
    id: "c2",
    agent: "Codex",
    projects: ["WEB"],
    last_used_at: minutesAgo(12),
  },
  {
    ...CONNECTION,
    id: "c3",
    agent: "Antigravity",
    computer: "Lab workstation",
    projects: ["LDM"],
    ends_at: daysFromNow(3),
    last_used_at: minutesAgo(2 * 24 * 60),
    no_news_tasks: 1,
  },
  {
    ...CONNECTION,
    id: "c4",
    agent: "Cursor",
    projects: ["WEB"],
    permissions: ["read_work"],
    last_used_at: minutesAgo(18 * 24 * 60),
  },
];

function task(id: string, key: string, title: string, part: Partial<Task>): Task {
  const project = key.startsWith("WEB") ? "Lab website" : "Long documents";
  return {
    id,
    ticket: { key, title, project },
    state: "taken",
    agent: "Claude Code",
    model: "claude-sonnet",
    computer: "Asha’s laptop",
    last_word: null,
    last_seen_at: minutesAgo(2),
    questions: [],
    attempts: 1,
    ...part,
  };
}

const UNTAKEN = { state: "queued", model: null, computer: null, last_seen_at: null } as const;

export const SAMPLE_TASKS: Task[] = [
  task("t1", "LDM-14", "Train with a longer window", {
    state: "asking",
    last_word: "Out of memory at 32k",
    last_seen_at: minutesAgo(40),
    questions: [{ id: "q1", text: "Lower the batch size, or skip 32k?", asked_at: minutesAgo(40) }],
  }),
  task("t2", "WEB-6", "Fix the menu on phones", { last_word: "Running the tests" }),
  task("t9", "WEB-7", "Add a publications page", {
    state: "asking",
    agent: "Codex",
    questions: [
      {
        id: "q2",
        text: "May I add one package? It uses the network",
        asked_at: minutesAgo(12),
        is_permission: true,
      },
    ],
  }),
  task("t3", "LDM-15", "Tidy the config", {
    ...UNTAKEN,
    agent: null,
    queued_at: minutesAgo(5),
  }),
  task("t4", "WEB-8", "Redirect the old links", {
    ...UNTAKEN,
    agent: "Codex",
    queued_at: minutesAgo(1),
  }),
  task("t5", "LDM-19", "Try a second dataset", {
    state: "no_news",
    agent: "Antigravity",
    computer: "Lab workstation",
    last_word: "1 commit on its branch",
    last_seen_at: minutesAgo(2 * 24 * 60),
    attempts: 2,
  }),
  task("t6", "LDM-12", "Add windowed attention", {
    state: "in_review",
    last_word: "3 commits, 1 of 14 checks failed",
    last_seen_at: minutesAgo(90),
  }),
  task("t7", "WEB-4", "Move the site to the new host", {
    state: "approved",
    agent: "Codex",
    last_seen_at: minutesAgo(26 * 60),
  }),
  task("t8", "WEB-3", "Shorten the start page", {
    state: "sent_back",
    last_word: "The text is still too long",
    last_seen_at: minutesAgo(3 * 60),
  }),
];

export const SAMPLE_QUEUE: QueueData = {
  tasks: SAMPLE_TASKS,
  agents: SAMPLE_CONNECTIONS.slice(0, 3),
  conflicts: [{ id: "k1", changed_by: "LDM-14", file: "config/base.yaml", named_by: "LDM-15" }],
};

export const EMPTY_QUEUE: QueueData = { tasks: [], agents: [], conflicts: [] };

export const THIRTY_TASKS: QueueData = {
  ...SAMPLE_QUEUE,
  tasks: Array.from({ length: 30 }, (_, index) =>
    task(`many-${index}`, `LDM-${index + 20}`, `Check run number ${index + 1}`, {
      last_word: "Working",
    }),
  ),
};

function attached(part: Partial<Attachment> & Pick<Attachment, "id" | "kind" | "label">) {
  return { words: 300, records: 1, is_chosen: true, ...part };
}

export const SAMPLE_NEW_TASK: NewTaskData = {
  repositories: ["ldm-code", "lab-website"],
  agents: SAMPLE_CONNECTIONS.slice(0, 3),
  choices: [
    {
      id: "s1",
      kind: "sprint",
      label: "Sprint: Public code (3 tickets, in order)",
      reference: "PC-1",
      goal: "Someone outside the lab can install and run our code from the guide alone.",
      done_when: "The tests pass on a clean computer. No private path or key is left.",
      repository: "ldm-code",
      branch: "public-code",
      other_artifacts: 13,
      attachments: [
        attached({
          id: "a1",
          kind: "tickets",
          label: "The 3 tickets, with goals and checks",
          records: 3,
          words: 700,
        }),
        attached({
          id: "a2",
          kind: "decision",
          label: "Decision: Use the LongForm dataset",
          detail: "With its reason and 2 sources",
          words: 500,
        }),
        attached({
          id: "a3",
          kind: "decision_record",
          label: "Decision record 5: Save results as plain files",
          detail: "It touches the same files",
          words: 400,
        }),
        attached({
          id: "a4",
          kind: "template",
          label: "Template: Handover",
          detail: "For the report at the end",
        }),
        attached({
          id: "a5",
          kind: "paper",
          label: "Paper: Windowed Attention for Long Text",
          detail: "Pages 3 to 6. Its licence allows AI",
          words: 2400,
          is_chosen: false,
        }),
        attached({
          id: "a6",
          kind: "note",
          label: "Note: “Ask Lena whether 3 repeats are enough”",
          detail: "Private",
          words: 20,
          is_chosen: false,
        }),
      ],
    },
    {
      id: "k15",
      kind: "ticket",
      label: "LDM-15 Tidy the config",
      reference: "LDM-15",
      goal: "One config file for each dataset.",
      done_when: "The old files are gone and the tests pass.",
      repository: "ldm-code",
      branch: "tidy-config",
      other_artifacts: 16,
      attachments: [
        attached({ id: "b1", kind: "tickets", label: "The ticket, with goal and checks" }),
      ],
    },
  ],
};

const SETUP: Setup = {
  agent: "claude-code",
  command: "claude mcp add --transport http research-bridge http://127.0.0.1:8000/mcp",
  file: null,
  text: "Then type /mcp in Claude Code and check that research-bridge is listed.",
  checked_on: "2027-01-02",
  last_called_at: minutesAgo(10),
  computer: "Asha’s laptop",
};

const NOT_CALLED = { last_called_at: null, computer: null };

export const SAMPLE_CONNECT: ConnectData = {
  projects: [
    { id: "both", label: "LDM and WEB" },
    { id: "ldm", label: "Only LDM" },
    { id: "web", label: "Only WEB" },
  ],
  setups: [
    SETUP,
    {
      ...SETUP,
      ...NOT_CALLED,
      agent: "antigravity",
      command: "agy mcp add research-bridge http://127.0.0.1:8000/mcp",
      text: "Then open /mcp in Antigravity.",
    },
    {
      ...SETUP,
      ...NOT_CALLED,
      agent: "codex",
      command: "codex mcp add research-bridge --url http://127.0.0.1:8000/mcp",
      text: "Then start Codex again.",
    },
    {
      ...SETUP,
      ...NOT_CALLED,
      agent: "cursor",
      command: null,
      file: ".cursor/mcp.json",
      text: '{ "mcpServers": { "research-bridge": { "url": "http://127.0.0.1:8000/mcp" } } }',
    },
  ],
};

export const SAMPLE_CONNECTED: ConnectionsData = {
  connections: SAMPLE_CONNECTIONS,
  used_today: [
    { agent: "Claude Code", calls: 64 },
    { agent: "Codex", calls: 31 },
  ],
};

type Call = [
  minutes: number,
  agent: string,
  action: string,
  tool: string,
  target: string,
  result: Activity["result"],
  reason?: string,
];

const CALLS: Call[] = [
  [1, "Claude Code", "Reported progress", "add_progress", "WEB-6", "saved"],
  [4, "Codex", "Asked a question", "ask_question", "WEB-7", "waiting"],
  [11, "Claude Code", "Read a task", "read_task", "Record 5", "sent"],
  [12, "Claude Code", "Took a task", "take_task", "WEB-6", "saved"],
  [
    90,
    "Claude Code",
    "Tried to mark a ticket Done",
    "set_ticket_state",
    "LDM-12",
    "refused",
    "only a person",
  ],
  [91, "Claude Code", "Reported a result", "report_result", "LDM-12, 3 commits", "needs_review"],
  [
    130,
    "Codex",
    "Tried to read a paper",
    "read_paper",
    "Memory Limits in Document Models",
    "refused",
    "licence",
  ],
];

export const SAMPLE_ACTIVITY: ActivityData = {
  entries: CALLS.map(([minutes, agent, action, tool, target, result, reason], index) => ({
    id: `e${index}`,
    at: minutesAgo(minutes),
    agent,
    action,
    tool,
    target: { label: target, href: "/preview/agents/activity" },
    result,
    reason: reason ?? null,
  })),
  offset: 0,
  total: 95,
  page_size: 7,
  calls_today: 95,
  today: { read: 61, reported: 29, asked: 2, refused: 3 },
  kept_days: 90,
  agents: ["Claude Code", "Codex"],
  kinds: ["Read", "Reported", "Asked"],
  projects: ["Long documents", "Lab website"],
};
