/** Made-up runs for the preview pages. */

import type { Step } from "@/components/records/Chain";
import { SAMPLE_KEY } from "@/features/keys/samples";
import type { ImportPreview, RecordData } from "./record";
import type { CompareData, Run, RunPageData, RunResult, StoredFile } from "./runs";

const HERE = "/preview/runs/run";

const accuracy = (value: number, source: RunResult["source"] = "sent_by_script"): RunResult => ({
  id: "accuracy",
  name: "Accuracy",
  value,
  unit: "",
  source,
  versions: [{ value, source, reason: "", at: "2027-01-18T11:00:12Z" }],
  range: { low: value - 3, high: value + 3, kind: "wilson" },
  run_count: 1,
});

const memory = (value: number): RunResult => ({
  id: "memory",
  name: "Peak memory",
  value,
  unit: "GB",
  source: "sent_by_script",
  versions: [{ value, source: "sent_by_script", reason: "", at: "2027-01-18T11:00:12Z" }],
  range: null,
  run_count: 1,
});

export const SAMPLE_RUN: Run = {
  id: "r7",
  number: 7,
  state: "finished",
  ticket: { id: "t12", title: "LDM-12 Try window sizes", href: HERE },
  experiment: { id: "e1", title: "Window sizes · window 512", href: HERE },
  commit: { sha: "a41c9e2f00b1", url: "https://github.com/example/long-documents/commit/a41c9e2" },
  has_uncommitted_changes: false,
  changed_files: [],
  seed: 42,
  settings: { window_size: 512, batch_size: 4 },
  environment: "Python 3.12, 41 packages, list saved",
  computer: "Lab workstation, 24 GB card",
  cost: null,
  started_at: "2027-01-18T09:12:00Z",
  ended_at: "2027-01-18T11:00:12Z",
  last_signal_at: "2027-01-18T11:00:12Z",
  results: [accuracy(81.4), memory(11.2)],
  files: [
    { name: "results.json", size: 2048, sha256: "9f1c22aa9d0e44ab", place: "On this server" },
    { name: "answers.jsonl", size: 31_744, sha256: "07de5512aa90b310", place: "On this server" },
  ],
  warnings: ["only_one_run"],
  sent_by: { by: "script", name: "train.py" },
  recount: {
    name: "Accuracy",
    sent: 81.4,
    counted: 80.1,
    answers: 582,
    documents: 544,
    repeated: 38,
    missing: 0,
  },
};

export const SAMPLE_PAGE: RunPageData = {
  run: SAMPLE_RUN,
  events: [
    { number: 1, kind: "start", at: "2027-01-18T09:12:04Z", text: "window_size=512 seed=42" },
    { number: 2, kind: "data", at: "2027-01-18T09:12:31Z", text: "LongForm v1, 544 to test" },
    { number: 3, kind: "step", at: "2027-01-18T10:58:40Z", text: "step 6000 loss 1.54" },
    { number: 4, kind: "answers", at: "2027-01-18T10:59:58Z", text: "582 rows" },
    { number: 5, kind: "finished", at: "2027-01-18T11:00:12Z", text: "accuracy 81.4" },
  ],
  repeated: [
    { document: "doc-0041", answers: ["yes", "no"] },
    { document: "doc-0042", answers: ["no", "no"] },
  ],
  claims: [
    {
      id: "c1",
      title: "Halves memory with a loss under one point",
      href: HERE,
      meaning: "supports",
      has_changed: false,
    },
  ],
  reports: [{ id: "a1", title: "Weekly report, 22 January", href: HERE }],
};

const [ACCURACY] = SAMPLE_RUN.results;

export const CORRECTED_PAGE: RunPageData = {
  ...SAMPLE_PAGE,
  run: {
    ...SAMPLE_RUN,
    results: [
      {
        ...accuracy(80.1, "counted_again"),
        versions: [
          ...(ACCURACY?.versions ?? []),
          {
            value: 80.1,
            source: "counted_again",
            reason: "38 documents were counted twice",
            at: "2027-01-22T14:02:00Z",
          },
        ],
      },
      memory(11.2),
    ],
  },
  claims: SAMPLE_PAGE.claims.map((claim) => ({ ...claim, has_changed: true })),
};

export const RUNNING_PAGE: RunPageData = {
  run: {
    ...SAMPLE_RUN,
    state: "running",
    ended_at: null,
    results: [memory(10.9)],
    files: [],
    recount: null,
    warnings: [],
    sent_by: {
      by: "agent",
      name: "Nightly",
      model: "example-model",
      work: { id: "w1", title: "Second try", href: HERE },
    },
  },
  events: SAMPLE_PAGE.events.slice(0, 2),
  repeated: [],
  claims: [],
  reports: [],
};

/** No news, no ticket, no experiment, no commit and no seed: all that can be missing. */
export const NO_NEWS_PAGE: RunPageData = {
  ...RUNNING_PAGE,
  run: {
    ...RUNNING_PAGE.run,
    state: "no_news",
    ticket: null,
    experiment: null,
    commit: null,
    seed: null,
    results: [],
    warnings: ["no_commit", "no_seed", "no_news"],
    sent_by: { by: "person", name: "Asha" },
  },
  events: [],
};

export const WITHOUT_TICKET_PAGE: RunPageData = {
  ...SAMPLE_PAGE,
  run: { ...SAMPLE_RUN, ticket: null, recount: null },
};

export const WITHOUT_EXPERIMENT_PAGE: RunPageData = {
  ...SAMPLE_PAGE,
  run: { ...SAMPLE_RUN, experiment: null, recount: null },
};

function otherRun(number: number, window: number, score: number, used: number): Run {
  return {
    ...SAMPLE_RUN,
    id: `r${number}`,
    number,
    settings: { window_size: window, batch_size: 4 },
    results: [accuracy(score, "counted_again"), memory(used)],
  };
}

export const SAMPLE_COMPARE: CompareData = {
  title: "Window sizes and baseline",
  differing_settings: ["window_size"],
  chosen: ["r3", "r5", "r7", "r8"],
  runs: [
    { ...otherRun(3, 32_768, 82.2, 22.6), commit: { sha: "7be0d14aa", url: null } },
    otherRun(5, 256, 79.6, 9.8),
    { ...otherRun(6, 16_384, 0, 24), state: "failed", results: [memory(24)] },
    otherRun(7, 512, 80.1, 11.2),
    {
      ...otherRun(8, 512, 81, 11.3),
      seed: null,
      has_uncommitted_changes: true,
      results: [accuracy(81), memory(11.3)],
    },
    { ...otherRun(9, 1024, 0, 14.6), state: "running", results: [memory(14.6)] },
    { ...otherRun(10, 512, 93, 11), state: "not_valid" },
  ],
};

export const FORTY_RUNS: CompareData = {
  ...SAMPLE_COMPARE,
  runs: Array.from({ length: 40 }, (_, index) =>
    otherRun(index + 1, 256 * (1 + (index % 8)), 78 + (index % 11) / 2, 9 + (index % 13)),
  ),
  chosen: Array.from({ length: 40 }, (_, index) => `r${index + 1}`),
};

export const SAMPLE_FILES: StoredFile[] = SAMPLE_COMPARE.runs
  .slice(0, 3)
  .flatMap((run) =>
    SAMPLE_RUN.files.map((file) => ({ ...file, run_number: run.number, run_href: HERE })),
  );

export const SAMPLE_RECORD: RecordData = {
  target: "LDM-13",
  title: "Window sizes · window 512",
  card: [
    { name: "Window size", value: "512" },
    { name: "Batch size", value: "4" },
    { name: "Steps", value: "6000" },
    { name: "Test on", value: "544 documents" },
  ],
  seed: 42,
  server_address: "https://research.example.org",
  keys: [SAMPLE_KEY],
};

export const SAMPLE_IMPORT: ImportPreview = {
  columns: ["window_size", "accuracy"],
  new: [{ line: 2, name: "window_size 256, accuracy 79.6" }],
  already_here: [{ line: 3, name: "window_size 512, accuracy 80.1" }],
  problems: [
    { line: 4, message: "The accuracy is not a number." },
    { line: 7, message: "This line has one column too few." },
  ],
};

/** The same screens with everything the server may add. */
export const SAMPLE_CHAIN: Step[] = [
  { kind: "question", record: { title: "Can memory be halved?", href: HERE } },
  { kind: "decision", record: { title: "Try windows", href: HERE } },
  { kind: "run", record: { title: "Run 7", href: HERE } },
  { kind: "result", record: { title: "Accuracy 80.1", href: HERE } },
  { kind: "claim" },
  { kind: "section" },
];

export const FULL_PAGE: RunPageData = {
  ...SAMPLE_PAGE,
  chain: SAMPLE_CHAIN,
  run: {
    ...SAMPLE_RUN,
    results: SAMPLE_RUN.results.map((result) => ({
      ...result,
      baseline: { label: "Full attention", value: result.value + 1 },
    })),
  },
  comparison: { id: "c1", title: "Window sizes", href: HERE, rows: 1 },
};

export const FULL_COMPARE: CompareData = {
  ...SAMPLE_COMPARE,
  baseline: { run_id: "r3", label: "Full attention" },
  accuracy_note:
    "One run for each window. With 544 test documents, each accuracy can be off by about 3 points.",
};

export const CHANGED_FILES: StoredFile[] = SAMPLE_FILES.map((file, index) =>
  index === 0
    ? {
        ...file,
        changed: {
          at: "2027-01-22T09:00:00Z",
          reason: "It matches your correction.",
          history_href: HERE,
        },
      }
    : file,
);
