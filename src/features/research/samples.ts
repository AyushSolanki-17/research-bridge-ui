/** Made-up records for the preview pages and tests. */

import type { DecisionPage } from "./DecisionView";
import type { ResearchList } from "./QuestionsView";
import type { QuestionPage } from "./QuestionView";
import { type Decision, type Hypothesis, pathsOf, type Question } from "./research";

export const SAMPLE_PATHS = pathsOf("ldm");

export const SAMPLE_CRUMBS = [
  { label: "Projects", href: "/projects" },
  { label: "LDM", href: "/projects/ldm" },
  { label: "Questions" },
];

const question = (id: string, text: string, more: Partial<Question> = {}): Question => ({
  id,
  text,
  state: "open",
  scope: "General text from 16,000 to 32,000 tokens",
  field: "Language models",
  expected_output: "One table, one figure, one claim in section 4",
  assumptions: "A loss of up to one point is acceptable",
  answer: null,
  answer_behind: [],
  dropped_because: null,
  version: 1,
  ...more,
});

export const OPEN_QUESTION = question(
  "q1",
  "Does windowed attention keep accuracy above 16k tokens?",
);

export const ANSWERED_QUESTION = question(
  "q2",
  "How much memory does full attention need at 32k?",
  {
    state: "answered",
    answer: "More than 24 GB, from Run 6.",
  },
);

const DROPPED_QUESTION = question("q3", "Does the order of windows matter?", {
  state: "dropped",
  answer_behind: [],
  dropped_because: "Outside this paper.",
});

const HYPOTHESES: Hypothesis[] = [
  {
    id: "h1",
    question_id: "q1",
    text: "A window of 512 keeps accuracy within one point.",
    state: "untested",
    version: 1,
  },
  {
    id: "h2",
    question_id: "q1",
    text: "Memory grows in a straight line with the window.",
    state: "unclear",
    version: 2,
  },
  {
    id: "h3",
    question_id: "q2",
    text: "Full attention fits in 24 GB at 32k.",
    state: "not_supported",
    version: 2,
  },
];

const decision = (id: string, text: string, more: Partial<Decision> = {}): Decision => ({
  id,
  question_id: "q1",
  text,
  reason:
    "It has 4,000 documents between 8,000 and 32,000 tokens, an open licence, and the paper we build on used it. So our numbers can be compared.",
  refused: [
    { option: "BookSet", why: "Its licence forbids commercial use." },
    { option: "Our own documents", why: "Nobody else could repeat the test." },
  ],
  decided_by: "Asha Rao",
  decided_on: "2026-12-03T10:00:00Z",
  replaced_by: null,
  replaces: null,
  ...more,
});

const CURRENT = decision("d1", "Use the LongForm dataset", { replaces: "d3" });
const WINDOWS = decision("d2", "Test windows of 256, 512 and 1024", {
  decided_on: "2026-12-05T10:00:00Z",
});
const OLD = decision("d3", "Use BookSet as a second dataset", {
  decided_on: "2026-11-28T10:00:00Z",
  replaced_by: "d1",
  refused: [],
});

export const SAMPLE_LIST: ResearchList = {
  questions: [OPEN_QUESTION, ANSWERED_QUESTION, DROPPED_QUESTION],
  hypotheses: HYPOTHESES,
  decisions: [CURRENT, WINDOWS, OLD],
  notes: {
    q1: "5 papers · 9 pieces of evidence · 4 tickets · 1 experiment",
    h2: "4 runs so far",
    d1: "3 papers behind it · used by LDM-11 and 4 runs",
    d2: "1 paper behind it · used by LDM-13",
  },
};

export const EMPTY_LIST: ResearchList = {
  questions: [],
  hypotheses: [],
  decisions: [],
  notes: {},
};

export const OPEN_PAGE: QuestionPage = {
  question: OPEN_QUESTION,
  hypotheses: HYPOTHESES.slice(0, 2),
  evidence: [
    {
      id: "e1",
      quote: "A window of 512 tokens was enough in our tests.",
      stance: "supports",
      source: { kind: "paper", paper: "Okafor and Lind", page: 6, href: "/papers/W1" },
    },
    {
      id: "e2",
      quote: "The loss grows once a fact and its question fall in different windows.",
      stance: "speaks_against",
      source: { kind: "paper", paper: "Silva", page: 4, href: "/papers/W2" },
    },
  ],
  allEvidenceHref: "/projects/ldm/evidence",
  claims: [
    {
      id: "c1",
      title: "Windowed attention halves memory.",
      href: "/projects/ldm/claims/c1",
      state: { kind: "claimFlag", state: "result_changed" },
    },
  ],
  ideas: [
    {
      id: "i1",
      title: "Overlap the windows by 64 tokens",
      href: "/projects/ldm/ideas/i1",
      state: { kind: "idea", state: "new" },
    },
  ],
  papers: {
    linked: [],
    screening: {
      included: 5,
      deferred: 1,
      excluded: 3,
      undecided: 41,
      href: "/projects/ldm/screening",
    },
    comparison: { detail: "3 papers, 4 cells to check", href: "/projects/ldm/comparison" },
  },
  experiments: [
    {
      id: "x1",
      title: "Window sizes",
      detail: "5 runs, 1 running",
      href: "/projects/ldm/experiments/x1",
      state: { kind: "experiment", state: "running" },
    },
  ],
  tickets: [
    {
      id: "t1",
      title: "LDM-12 Add windowed attention",
      href: "/projects/ldm/tickets/t1",
      state: { kind: "ticket", state: "review" },
    },
    {
      id: "t2",
      title: "LDM-13 Compare window sizes",
      href: "/projects/ldm/tickets/t2",
      state: { kind: "ticket", state: "in_progress" },
    },
  ],
  decisions: [CURRENT],
  notes: { h1: "Tested by: Window sizes" },
};

export const EMPTY_PAGE: QuestionPage = {
  question: question("q4", "Can a smaller model do the same?", {
    scope: "",
    field: "",
    expected_output: "",
    assumptions: "",
  }),
  hypotheses: [],
  evidence: [],
  claims: [],
  ideas: [],
  papers: { linked: [] },
  experiments: [],
  tickets: [],
  decisions: [],
  notes: {},
};

export const ANSWERED_PAGE: QuestionPage = {
  ...EMPTY_PAGE,
  question: ANSWERED_QUESTION,
  hypotheses: HYPOTHESES.slice(2),
  papers: {
    linked: [{ id: "p1", title: "Attention with a long memory", href: "/papers/W3" }],
  },
};

export const SAMPLE_DECISION: DecisionPage = {
  decision: CURRENT,
  chain: [
    { kind: "question", record: { title: "Windowed attention above 16k", href: "#q" } },
    { kind: "decision", record: { title: CURRENT.text, href: "#d" } },
    { kind: "ticket", record: { title: "LDM-12", href: "#t" } },
    { kind: "agent_work", record: { title: "2 tries", href: "#a" } },
    { kind: "experiment", record: { title: "Window sizes", href: "#e" } },
    { kind: "run", record: { title: "Run 7", href: "#r" } },
    { kind: "result", record: { title: "Accuracy 80.1", href: "#v" } },
    { kind: "claim", record: { title: "Halves memory", href: "#c" } },
    { kind: "section" },
  ],
  behind: [
    {
      id: "e3",
      quote: "All documents are published under CC BY.",
      source: { kind: "paper", paper: "Petrov et al.", page: 3, href: "/papers/W4" },
    },
    {
      id: "e4",
      quote: "We use LongForm for all tests.",
      source: { kind: "paper", paper: "Okafor and Lind", page: 5, href: "/papers/W1" },
    },
  ],
  cameFrom: [
    {
      id: "t0",
      title: "LDM-11 Load the LongForm dataset",
      href: "/projects/ldm/tickets/t0",
      state: { kind: "ticket", state: "done" },
    },
    {
      id: "x1",
      title: "Window sizes",
      detail: "Experiment, 5 runs",
      href: "/projects/ldm/experiments/x1",
    },
    {
      id: "s3",
      title: "Section 3 of the paper",
      detail: "Names the dataset",
      href: "/projects/ldm/paper",
    },
  ],
  record: {
    id: "r1",
    title: "Use LongForm in the loader",
    href: "/projects/ldm/records/r1",
    state: { kind: "decisionRecord", state: "accepted" },
  },
  replaces: OLD,
  changed: {
    message: "LongForm version 2 came out. You decided on version 1.",
    href: "/projects/ldm/changes",
  },
  planHref: "/projects/ldm/experiments/new",
  questions: [OPEN_QUESTION],
};

export const REPLACED_DECISION: DecisionPage = {
  decision: OLD,
  chain: [{ kind: "question" }, { kind: "decision", record: { title: OLD.text, href: "#d" } }],
  behind: [],
  cameFrom: [],
  replacedBy: CURRENT,
  questions: [OPEN_QUESTION],
};
