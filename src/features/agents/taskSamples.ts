/** A made-up running task and question, for the preview pages and tests. */

import type { Usage } from "@/core/usage";
import { SAMPLE_TASKS } from "./samples";
import type { QuestionDetail, TaskDetail } from "./task";

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

const PLACE = "/preview/agents/task";

const USAGE: Usage = {
  minutes: { value: 11, is_complete: true },
  tokens: { value: 62_000, is_complete: false },
  costs: [],
  is_cost_complete: false,
  has_subscription: true,
};

const RUNNING = SAMPLE_TASKS[1];

export const SAMPLE_TASK: TaskDetail = {
  task: RUNNING ?? {
    id: "t2",
    ticket: { key: "WEB-6", title: "Fix the menu on phones", project: "Lab website" },
    state: "taken",
    agent: "Claude Code",
    model: null,
    computer: null,
    last_word: null,
    last_seen_at: null,
    questions: [],
    attempts: 1,
  },
  goal: "Let people close the menu on a phone",
  done_when: "It closes with a tap outside and with Escape",
  repository: "lab-website",
  rules: ["Ask before adding packages"],
  ticket_href: PLACE,
  attachments: [{ id: "n1", label: "Note: the menu on small screens", href: PLACE }],
  queued_at: minutesAgo(14),
  queued_by: "Asha",
  taken_at: minutesAgo(11),
  progress: [
    { id: "p3", text: "9 of 9 tests pass. I am checking the menu at 390 px.", at: minutesAgo(2) },
    {
      id: "p2",
      text: "The menu stays open because a tap outside is never heard. I am adding that.",
      at: minutesAgo(8),
    },
    { id: "p1", text: "Took the task and read its goal, checks and 2 files", at: minutesAgo(11) },
  ],
  seen: [
    {
      id: "s1",
      title: "Fix menu closing",
      href: PLACE,
      detail: "site/menu.js · +20 −10",
      source: "From GitHub",
    },
    {
      id: "s2",
      title: "Checks on GitHub",
      href: PLACE,
      detail: "8 of 9 finished",
      source: "Running",
    },
  ],
  usage: USAGE,
};

export const SAMPLE_QUESTION: QuestionDetail = {
  question: {
    id: "q1",
    text: "The memory test fails on 32k tokens. Should I lower the batch size to 2, or skip that length?",
    asked_at: minutesAgo(40),
  },
  agent: "Claude Code",
  model: "claude-sonnet",
  ticket_key: "LDM-14",
  why: [
    { label: "Windowed attention above 16k", href: PLACE },
    { label: "LDM-14 Write the memory test", href: PLACE },
  ],
  position: {
    index: 1,
    total: 5,
    next: { label: "Review LDM-12", href: "/preview/reviews/review" },
  },
  options: [
    {
      id: "lower",
      label: "Lower the batch size to 2",
      detail: "Keeps the 32k result, which the goal needs. The test takes about twice as long.",
    },
    {
      id: "skip",
      label: "Skip 32k",
      detail: "Faster. The paper then has no number at the length it is about.",
    },
  ],
  tried: [
    { id: "a", label: "Batch size 8", detail: "Out of memory at 21.7 GB", result: "failed" },
    { id: "b", label: "Batch size 4", detail: "Out of memory at 23.1 GB", result: "failed" },
    {
      id: "c",
      label: "Batch size 4 with a smaller window",
      detail: "Works, but no longer tests the same thing",
      result: "not_used",
    },
  ],
  waits: [
    {
      key: "LDM-14",
      title: "Write the memory test",
      detail: "Stopped for 40 minutes",
      href: PLACE,
      state: "blocked",
    },
    {
      key: "LDM-16",
      title: "Plot memory against length",
      detail: "Needs this number",
      href: PLACE,
      state: "waiting",
    },
  ],
  last_seen_at: minutesAgo(1),
};
