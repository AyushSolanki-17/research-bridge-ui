/** A made-up work record and review, for the preview pages and tests. */

import type { Attempt, ReviewData, ReviewPlaces, WorkRecord } from "./reviews";

export const SAMPLE_REVIEW_PLACES: ReviewPlaces = {
  steps: "/preview/agents/activity",
  queue: "/preview/agents/queue",
  review: "/preview/reviews/review",
  record: "/preview/reviews/work-record",
  newTask: "/preview/agents/new-task",
  code: "/preview/reviews/work-record",
};

const HREF = "/preview/reviews/work-record";
const TICKET = { key: "LDM-12", title: "Add windowed attention", project: "Long documents" };

const LAST: Attempt = {
  id: "try-2",
  agent: "Claude Code",
  model: "claude-opus",
  computer: "Asha’s laptop",
  started_at: "2026-12-22T18:42:00",
  ended_at: "2026-12-22T19:20:00",
  branch: "windowed-attention",
  commits: [
    { sha: "a41c9e2f00", message: "Add window path to attention", href: HREF },
    { sha: "5d07b1c400", message: "Add window_size setting", href: HREF },
    { sha: "e93fa40b00", message: "Test short documents", href: HREF },
  ],
  checks: [
    { name: "Unit tests", result: "passed", note: "12 of 12" },
    {
      name: "Same output with the window off",
      result: "failed",
      note: "8 short documents. Differs by 0.3, allowed 0.01",
    },
    { name: "Memory on a small document", result: "passed", note: "Under the limit" },
  ],
  summary:
    "I added a window size setting and used it in the attention layer. Full attention still works. With the window off, the output on short documents differs by 0.3. I think it comes from rounding, but I have not shown that.",
  problems: ["Output differs by 0.3 with the window off. Cause not known."],
  not_done: ["Did not run the long documents.", "Did not update the docs."],
  runs: [
    { id: "r7", name: "Run 7, window 512", href: HREF, detail: "Accuracy 80.1", state: "finished" },
  ],
  artifacts: [{ id: "m1", title: "Memory report, window 512", href: HREF }],
  pull_requests: [{ number: 14, title: "Add windowed attention", href: HREF }],
  files: [
    { path: "model/attention.py", note: "Adds the window path", added: 86, removed: 12 },
    { path: "config/base.yaml", note: "New setting: window_size", added: 3, removed: 0 },
    { path: "tests/test_attention.py", note: "5 new tests", added: 74, removed: 0 },
  ],
  state: "review",
  usage: {
    minutes: { value: 38, is_complete: true },
    tokens: { value: 214_000, is_complete: false },
    costs: [{ amount: 1.12, currency: "USD" }],
    is_cost_complete: false,
    has_subscription: false,
  },
};

const FIRST: Attempt = {
  ...LAST,
  id: "try-1",
  agent: "Codex",
  model: null,
  started_at: "2026-12-20T10:05:00",
  ended_at: "2026-12-20T10:45:00",
  branch: "windowed-attention-first",
  commits: [{ sha: "1111111aaa", message: "Start the window path", href: HREF }],
  checks: [],
  summary: "Stopped at its time limit before the tests ran.",
  problems: ["Spent most of the time on package versions."],
  not_done: ["Did not run any test."],
  runs: [],
  artifacts: [],
  pull_requests: [],
  files: [{ path: "model/attention.py", note: null, added: 41, removed: 0 }],
  state: "stopped",
  usage: {
    minutes: { value: 40, is_complete: true },
    tokens: { value: null, is_complete: false },
    costs: [],
    is_cost_complete: false,
    has_subscription: false,
  },
};

export const SAMPLE_RECORD: WorkRecord = { ticket: TICKET, attempts: [FIRST, LAST] };

export const SAMPLE_REVIEW: ReviewData = {
  ticket: TICKET,
  version: 4,
  goal: "Read documents longer than 16k tokens without running out of memory.",
  done_when: ["Output is the same with the window off.", "A 32k document fits in memory."],
  attempt: LAST,
  earlier_attempts: 1,
  warnings: [
    {
      id: "w1",
      text: "“Same output with the window off” differs by 0.3 on short documents. Allowed: 0.01.",
      href: HREF,
    },
    { id: "w2", text: "LDM-15 names config/base.yaml, which this work changed.", href: null },
  ],
  why: [
    { label: "Windowed attention above 16k", href: HREF },
    { label: "LDM-12", href: HREF },
  ],
  position: {
    index: 2,
    total: 5,
    next: { label: "Look at WEB-7", href: "/preview/agents/question" },
  },
  docs: "not_updated",
  suggestion: { title: "Make the window size a setting", href: HREF },
};

export const CLEAN_REVIEW: ReviewData = {
  ...SAMPLE_REVIEW,
  warnings: [],
  attempt: {
    ...LAST,
    checks: LAST.checks.map((check) => ({ ...check, result: "passed" })),
    not_done: [],
    problems: [],
  },
  docs: "not_needed",
  suggestion: null,
};

export const UNCHECKED_REVIEW: ReviewData = {
  ...SAMPLE_REVIEW,
  warnings: [{ id: "w3", text: "No checks: the repository has no tests yet.", href: null }],
  attempt: { ...LAST, checks: [], runs: [] },
};
