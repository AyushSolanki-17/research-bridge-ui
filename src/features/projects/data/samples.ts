/** Made-up projects for the preview pages. */

import type { Item, ProjectOverview, Waiting } from "./overview";
import type { ProjectKind, ProjectList } from "./project";

const HERE = "/preview/projects/overview";

export const SAMPLE_LIST: ProjectList = {
  projects: [
    {
      id: "p1",
      name: "Long documents with less memory",
      short_name: "LDM",
      goal: "Halve memory use on 32k-token documents without losing accuracy.",
      kind: "both",
      state: "active",
      waiting_count: 4,
      next_deadline: {
        id: "m1",
        name: "Paper due",
        due_on: "2027-03-14",
        done_at: null,
        is_overdue: false,
      },
    },
    {
      id: "p2",
      name: "Lab website",
      short_name: "WEB",
      goal: "A site students can update themselves.",
      kind: "engineering",
      state: "active",
      waiting_count: 1,
      next_deadline: {
        id: "m2",
        name: "Go live",
        due_on: "2027-01-30",
        done_at: null,
        is_overdue: false,
      },
    },
    {
      id: "p3",
      name: "Long reading review",
      short_name: "LRR",
      goal: "Which methods read long documents, and how were they tested?",
      kind: "research",
      state: "active",
      waiting_count: 0,
      next_deadline: null,
      stalled_since: "24 November",
    },
    {
      id: "p4",
      name: "Old survey",
      short_name: "OLD",
      goal: "Read the field once.",
      kind: "research",
      state: "archived",
      waiting_count: 0,
      next_deadline: null,
    },
    {
      id: "p5",
      name: "Trial",
      short_name: "TRY",
      goal: "A test project. It is kept until 20 January.",
      kind: "engineering",
      state: "deleted",
      waiting_count: 0,
      next_deadline: null,
    },
  ],
  quiet: {
    id: "p3",
    name: "Long reading review",
    days: 28,
    last_open_item: "Decide on 6 papers",
    href: HERE,
  },
};

const item = (id: string, title: string, detail: string): Item => ({
  id,
  title,
  detail,
  href: HERE,
});

const WAITING: Waiting[] = [
  {
    ...item("w1", "Answer Claude Code on LDM-14", "Batch size, or skip 32k?"),
    side: "engineering",
    action: "Answer",
  },
  {
    ...item("w2", "Review LDM-12", "1 of 14 checks failed"),
    side: "engineering",
    action: "Review",
  },
  {
    ...item("w3", "Check the claim “halves memory”", "81.4 became 80.1"),
    side: "research",
    action: "Check",
  },
];

const FULL: ProjectOverview = {
  name: "Long documents with less memory",
  goal: "Halve memory use on 32k-token documents without losing accuracy.",
  kind: "both",
  uses_epics: true,
  question: {
    title: "Does windowed attention keep accuracy above 16k tokens?",
    href: HERE,
    state: "open",
  },
  chain: [
    { kind: "question", record: { title: "Windowed attention above 16k", href: HERE } },
    { kind: "decision", record: { title: "Use the LongForm dataset", href: HERE } },
    { kind: "ticket", record: { title: "LDM-12", href: HERE } },
    { kind: "agent_work", record: { title: "2 tries", href: HERE } },
    { kind: "experiment", record: { title: "Window sizes", href: HERE } },
    { kind: "run", record: { title: "Run 7", href: HERE } },
    { kind: "result", record: { title: "Accuracy 80.1", href: HERE } },
    { kind: "claim", record: { title: "Halves memory", href: HERE } },
    { kind: "section" },
  ],
  stats: [
    { label: "Next deadline", value: "14 March", detail: "Paper due, 82 days" },
    { label: "Waiting for me", value: "4", detail: "1 answer, 1 review, 2 checks" },
    { label: "Claims without proof", value: "2", detail: "Of 5 claims" },
    { label: "Agents working", value: "1", detail: "Another waits for you" },
  ],
  waiting: WAITING,
  decisions: [
    item("d1", "Use the LongForm dataset", "Decided by Asha, 3 December"),
    item("d2", "Keep the failed 32k run in the paper", "Decided by Asha, 16 December"),
  ],
  sprint: {
    title: "Window experiments",
    href: HERE,
    state: "started",
    detail: "Day 9 · planned to finish 9 January",
    counts: { done: 1, in_review: 1, in_progress: 2, todo: 2 },
  },
  epics: [
    {
      ...item("e1", "LDM-E1 Prove the memory saving", "3 sprints"),
      state: { kind: "epic", state: "in_progress" },
    },
  ],
  agents: [
    { id: "a1", name: "Claude Code", model: "Claude Opus 5.6", state: "waiting" },
    { id: "a2", name: "Codex", model: "Model not reported", state: "idle" },
  ],
  code: [item("c1", "Pull request 31", "ldm-code · 1 of 14 checks failed")],
  questions: [
    {
      ...item(
        "q1",
        "Which tests are used for long documents?",
        "12 papers · 18 pieces of evidence",
      ),
      state: { kind: "question", state: "open" },
    },
  ],
  papers: [item("r1", "Budgeted Attention for Books", "Haddad and Wu, 2022 · 14 pages")],
  experiments: [
    { ...item("x1", "Window sizes", "5 runs"), state: { kind: "experiment", state: "running" } },
  ],
  claims: [
    {
      ...item("k1", "Windowed attention halves memory", "1 piece of proof"),
      state: { kind: "claimFlag", state: "result_changed" },
    },
  ],
  paper_plan: [
    { ...item("s1", "4 Results", "Paper plan"), state: { kind: "section", state: "draft" } },
  ],
};

export const SAMPLE_OVERVIEWS: Record<ProjectKind, ProjectOverview> = {
  both: FULL,
  engineering: {
    ...FULL,
    name: "Lab website",
    goal: "A site students can update themselves.",
    kind: "engineering",
    question: null,
    chain: [],
    stats: [
      { label: "Next deadline", value: "30 January", detail: "Go live, 39 days" },
      { label: "Waiting for me", value: "1", detail: "One approval" },
      { label: "Open pull requests", value: "2", detail: "1 with a failed check" },
      { label: "Agents working", value: "2", detail: "Claude Code and Codex" },
    ],
    waiting: WAITING.filter((entry) => entry.side === "engineering"),
  },
  research: {
    ...FULL,
    name: "Long reading review",
    goal: "Which methods read long documents, and how were they tested?",
    kind: "research",
    question: null,
    chain: [],
    stats: [
      { label: "Papers", value: "31", detail: "12 included, 13 excluded, 6 undecided" },
      { label: "Evidence", value: "28", detail: "5 wait for a check" },
      { label: "Claims without proof", value: "1", detail: "Of 3 claims" },
      { label: "Next deadline", value: "None", detail: "Set one in the timeline" },
    ],
    waiting: WAITING.filter((entry) => entry.side === "research"),
  },
};
