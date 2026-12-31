/** Made-up claims for the preview pages and tests. */

import { createElement } from "react";
import { StateTag } from "@/components/ui/StateTag";
import type { ClaimList, ClaimRow } from "./ClaimListView";
import type { ClaimPage } from "./ClaimView";
import { type Claim, type ClaimFlag, FLAG_ADVICE, type Proof } from "./claims";

const proof = (id: string, target: string, more: Partial<Proof> = {}): Proof => ({
  id,
  kind: "run",
  target_id: target,
  meaning: "supports",
  value_when_linked: null,
  value_now: null,
  quote: null,
  page: null,
  checked_at: "2026-12-20T10:00:00Z",
  ...more,
});

const claim = (id: string, text: string, more: Partial<Claim> = {}): Claim => ({
  id,
  text,
  question_id: "q1",
  state: "draft",
  flags: [],
  proofs: [],
  version: 1,
  ...more,
});

const PAPER_PROOF = proof("p2", "tanaka", {
  kind: "paper",
  meaning: "partly_supports",
  quote: "Memory reached 18 GB for documents of 16,000 tokens.",
  page: "6",
});

export const CHANGED_CLAIM = claim(
  "c1",
  "Windowed attention halves memory with a loss under one point.",
  {
    flags: ["result_changed"],
    proofs: [proof("p1", "r7", { value_when_linked: "81.4", value_now: "80.1" }), PAPER_PROOF],
  },
);

const NO_PROOF = claim("c3", "Full attention does not fit in 24 GB at 32k tokens.", {
  flags: ["no_proof"],
});

const EVERY_FLAG = Object.keys(FLAG_ADVICE) as ClaimFlag[];

const row = (item: Claim, sections: string[], papers: string[] = []): ClaimRow => ({
  claim: item,
  href: `/projects/ldm/claims/${item.id}`,
  sections,
  papers,
});

const QUESTIONS = [{ id: "q1", text: "Does windowed attention keep accuracy above 16k tokens?" }];

export const SAMPLE_CLAIMS: ClaimList = {
  questions: QUESTIONS,
  rows: [
    row(CHANGED_CLAIM, ["4 Results"], ["Tanaka et al."]),
    row(
      claim("c2", "Windows of 256 lose more than two points.", {
        flags: ["code_not_committed", "only_one_run"],
        proofs: [proof("p3", "r7")],
      }),
      ["4 Results"],
    ),
    row(NO_PROOF, ["4 Results"]),
    row(
      claim("c4", "Memory grows in a straight line with the window.", { flags: ["no_proof"] }),
      [],
    ),
    row(
      claim("c5", "LongForm is openly licensed.", { proofs: [PAPER_PROOF] }),
      ["3 Method"],
      ["Tanaka et al."],
    ),
  ],
};

export const EVERY_FLAG_CLAIMS: ClaimList = {
  questions: QUESTIONS,
  rows: EVERY_FLAG.map((flag) =>
    row(claim(flag, `A claim flagged ${flag}`, { flags: [flag] }), []),
  ),
};

export const SAMPLE_CLAIM: ClaimPage = {
  claim: CHANGED_CLAIM,
  chain: [
    { kind: "question", record: { title: "Windowed attention above 16k", href: "#q" } },
    { kind: "decision", record: { title: "Use the LongForm dataset", href: "#d" } },
    { kind: "ticket", record: { title: "LDM-12", href: "#t" } },
    { kind: "agent_work", record: { title: "2 tries", href: "#a" } },
    { kind: "experiment", record: { title: "Window sizes", href: "#e" } },
    { kind: "run", record: { title: "Run 7", href: "#r" } },
    { kind: "result", record: { title: "Accuracy 80.1", href: "#v" } },
    { kind: "claim", record: { title: "Halves memory", href: "#c" } },
    { kind: "section", record: { title: "4 Results", href: "#s" } },
  ],
  targets: {
    r7: {
      title: "Run 7, window 512",
      href: "/projects/ldm/runs/r7",
      detail: "Memory 11.2 GB. Commit a41c9e2, seed 42",
    },
    tanaka: { title: "Tanaka et al.", href: "/papers/W5" },
  },
  opposing: [
    {
      id: "o1",
      quote: "The loss grows once a fact and its question fall in different windows.",
      page: "4",
      target: { title: "Silva", href: "/papers/W2" },
    },
  ],
  usedIn: [
    {
      kind: "Sections",
      records: [
        {
          id: "s4",
          title: "Section 4, Results",
          detail: "Paper plan",
          href: "/projects/ldm/paper",
          end: createElement(StateTag, { kind: "section", state: "draft" }),
        },
      ],
    },
    {
      kind: "Artifacts",
      records: [
        {
          id: "a1",
          title: "Dossier, version 2",
          detail: "Shared on 21 Dec",
          href: "/projects/ldm/artifacts/a1",
        },
      ],
    },
    {
      kind: "Epic",
      records: [{ id: "ep1", title: "Long documents", href: "/projects/ldm/epics/ep1" }],
    },
    {
      kind: "Ideas",
      records: [
        { id: "i1", title: "Overlap the windows by 64 tokens", href: "/projects/ldm/ideas/i1" },
      ],
    },
  ],
  history: [
    { id: "h3", title: "Result changed", detail: "80.1 replaced 81.4 · today, 14:02" },
    { id: "h2", title: "Proof linked", detail: "Tanaka et al. · Asha, 20 Dec" },
    { id: "h1", title: "Claim written", detail: "Asha, 20 Dec" },
  ],
  questions: QUESTIONS,
  correctionHref: "/projects/ldm/runs/r7",
};

export const AGREED_CLAIM: ClaimPage = {
  ...SAMPLE_CLAIM,
  claim: {
    ...CHANGED_CLAIM,
    text: "Windowed attention halves memory with a loss of about two points.",
    flags: [],
    proofs: [proof("p1", "r7", { value_when_linked: "80.1", value_now: "80.1" }), PAPER_PROOF],
  },
  opposing: [],
  agreement: "You changed the words to fit the corrected result. The old wording stays visible.",
  planHref: "/projects/ldm/paper",
};

export const EVERY_FLAG_CLAIM: ClaimPage = {
  ...SAMPLE_CLAIM,
  claim: { ...CHANGED_CLAIM, flags: EVERY_FLAG },
};

export const UNPROVED_CLAIM: ClaimPage = {
  ...SAMPLE_CLAIM,
  claim: NO_PROOF,
  chain: [{ kind: "question" }, { kind: "claim", record: { title: "Out of memory", href: "#c" } }],
  opposing: [],
  usedIn: [],
  history: [],
};

export const SAMPLE_CRUMBS = [
  { label: "Projects", href: "/projects" },
  { label: "LDM", href: "/projects/ldm" },
  { label: "Claims", href: "/projects/ldm/claims" },
];
