/** Made-up experiments for the preview pages and tests. */

import { createElement } from "react";
import { StateTag } from "@/components/records/StateTag";

import type { ConcludePage } from "./ConcludeView";
import type { ExperimentRow } from "./ExperimentListView";
import type { ExperimentPage } from "./ExperimentView";
import type { Experiment, Result, Run } from "./experiments";

const experiment = (id: string, title: string, more: Partial<Experiment> = {}): Experiment => ({
  id,
  title,
  goal: "Find the smallest window that keeps accuracy within one point.",
  hypothesis_id: "h1",
  method: "Train the same model with windows of 256, 512 and 1024. Compare with Run 3.",
  data: [{ name: "LongForm", version: "1", place: "3,456 documents to train, 544 to test" }],
  settings: "config/window.yaml",
  measures: [
    { name: "Accuracy", unit: "%", better: "higher" },
    { name: "Peak memory", unit: "GB", better: "lower" },
  ],
  state: "running",
  outcome: null,
  conclusion: null,
  based_on: [],
  plan_version: 2,
  warnings: [],
  version: 3,
  ...more,
});

const WINDOWS = experiment("x1", "Window sizes");
const FAILED_ONE = experiment("x2", "Full attention at 32k", {
  state: "concluded",
  outcome: "failed",
  conclusion: "It ran out of memory before the first step ended.",
  plan_version: 1,
});
const BASELINE = experiment("x3", "Baseline with full attention", {
  state: "concluded",
  outcome: "supports",
  conclusion: "Full attention reaches 82.2 on LongForm at 16k.",
  based_on: ["r8"],
  plan_version: 1,
});
const PLANNED = experiment("x4", "Overlapping windows", {
  hypothesis_id: null,
  state: "planned",
  data: [],
  settings: "",
  method: "",
  plan_version: 1,
});

const accuracy = (id: string, value: number, more: Partial<Result> = {}): Result => ({
  id,
  name: "Accuracy",
  value,
  unit: "%",
  versions: [],
  range: null,
  run_count: 1,
  ...more,
});

const run = (number: number, window: number, more: Partial<Run> = {}): Run => ({
  id: `r${number}`,
  number,
  state: "finished",
  commit: "4f2a9c1",
  has_uncommitted_changes: false,
  seed: 7,
  settings: { window },
  results: [accuracy(`a${number}`, 80.1)],
  last_signal_at: null,
  ...more,
});

const RUNS: Run[] = [
  run(9, 1024, { state: "running", results: [], last_signal_at: "2026-12-31T09:00:00Z" }),
  run(8, 512, {
    has_uncommitted_changes: true,
    seed: null,
    results: [accuracy("a8", 81)],
  }),
  run(7, 512, {
    results: [
      accuracy("a7", 80.1, {
        versions: [{ value: 81.4, reason: "Wrong test split", at: "2026-12-18T10:00:00Z" }],
      }),
    ],
  }),
  run(5, 256, { results: [accuracy("a5", 79.6)] }),
  run(4, 512, { state: "not_valid", results: [] }),
];

const ONE_RUN = [
  {
    label: "Accuracy, window 512",
    result: accuracy("s1", 80.1, { range: { low: 78.8, high: 81.3 } }),
  },
];

const THREE_RUNS = [
  {
    label: "Accuracy, full attention",
    result: accuracy("s3", 82.2, { range: { low: 81.9, high: 82.5 }, run_count: 3 }),
  },
];

const LIST_ROW = (
  item: Experiment,
  runCount: number,
  question: string | undefined,
  lastRun?: string,
): ExperimentRow => ({
  experiment: item,
  href: `/projects/ldm/experiments/${item.id}`,
  runCount,
  ...(question && { question: { id: question, text: question } }),
  ...(lastRun && { lastRun: { label: lastRun, href: "/projects/ldm/runs/r9" } }),
});

const ACCURACY_QUESTION = "Does windowed attention keep accuracy above 16k tokens?";

export const SAMPLE_ROWS: ExperimentRow[] = [
  LIST_ROW(WINDOWS, 5, ACCURACY_QUESTION, "Run 9, today"),
  LIST_ROW(FAILED_ONE, 1, "How much memory does full attention need at 32k?", "Run 6, 16 Dec"),
  LIST_ROW(BASELINE, 3, ACCURACY_QUESTION, "Run 3, 12 Dec"),
  LIST_ROW(PLANNED, 0, undefined),
];

export const RUNNING_PAGE: ExperimentPage = {
  experiment: { ...WINDOWS, warnings: ["Run 8 has code that is not committed."] },
  hypothesis: { text: "A window of 512 keeps accuracy within one point.", state: "untested" },
  reasons: [
    { title: ACCURACY_QUESTION, href: "/projects/ldm/questions/q1" },
    { title: "Use the LongForm dataset", href: "/projects/ldm/decisions/d1" },
  ],
  runs: RUNS,
  runNotes: { r4: "Used the wrong part of the dataset" },
  results: ONE_RUN,
  linked: [
    {
      kind: "Tickets",
      records: [
        {
          id: "t1",
          title: "LDM-12 Add windowed attention",
          href: "/projects/ldm/tickets/t1",
          end: createElement(StateTag, { kind: "ticket", state: "review" }),
        },
        {
          id: "t2",
          title: "LDM-13 Compare window sizes",
          href: "/projects/ldm/tickets/t2",
          end: createElement(StateTag, { kind: "ticket", state: "in_progress" }),
        },
      ],
    },
    {
      kind: "Papers",
      records: [
        {
          id: "p1",
          title: "Windowed Attention for Long Text",
          detail: "The method comes from here",
          href: "/papers/W1",
        },
      ],
    },
    {
      kind: "Claims",
      records: [
        { id: "c1", title: "Windowed attention halves memory.", href: "/projects/ldm/claims/c1" },
      ],
    },
    {
      kind: "Epic",
      records: [{ id: "ep1", title: "Long documents", href: "/projects/ldm/epics/ep1" }],
    },
  ],
  versions: [
    { number: 2, note: "Added window 1024", day: "2026-12-18" },
    { number: 1, day: "2026-12-06" },
  ],
};

export const PLANNED_PAGE: ExperimentPage = {
  experiment: PLANNED,
  reasons: [],
  runs: [],
  runNotes: {},
  results: [],
  linked: [],
  versions: [],
};

export const FAILED_PAGE: ExperimentPage = {
  ...PLANNED_PAGE,
  experiment: FAILED_ONE,
  runs: [run(6, 32000, { state: "failed", results: [] })],
};

export const ONE_RUN_PAGE: ExperimentPage = {
  ...RUNNING_PAGE,
  experiment: {
    ...WINDOWS,
    state: "concluded",
    outcome: "does_not_support",
    conclusion: "A window of 512 halves memory, but loses 2.1 points on LongForm.",
  },
  runs: [run(7, 512)],
  runNotes: {},
};

export const THREE_RUN_PAGE: ExperimentPage = {
  ...PLANNED_PAGE,
  experiment: BASELINE,
  runs: [run(1, 0), run(2, 0), run(3, 0)],
  results: THREE_RUNS,
};

export const SAMPLE_CONCLUDE: ConcludePage = {
  experiment: WINDOWS,
  hypothesis: { text: "A window of 512 keeps accuracy within one point.", state: "untested" },
  runs: RUNS,
  results: [...ONE_RUN, ...THREE_RUNS],
};

export const SAMPLE_NEXT = {
  claimHref: "/projects/ldm/claims/new",
  answerHref: "/projects/ldm/questions/q1",
  ideaHref: "/projects/ldm/ideas/new",
};

export const SAMPLE_CRUMBS = [
  { label: "Projects", href: "/projects" },
  { label: "LDM", href: "/projects/ldm" },
  { label: "Experiments", href: "/projects/ldm/experiments" },
];
