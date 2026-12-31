/** A made-up paper plan for the preview page and tests. */

import type { Section } from "./manuscripts";
import type { PaperPlan } from "./PaperPlanView";

const section = (
  order: number,
  name: string,
  state: Section["state"] = "not_started",
  claims: string[] = [],
): Section => ({ id: `s${order}`, name, order, state, claims });

const QUESTION = {
  text: "Does windowed attention keep accuracy above 16k tokens?",
  href: "/projects/ldm/questions/q1",
};

export const SAMPLE_PLAN: PaperPlan = {
  manuscript: {
    id: "m1",
    title: "Less Memory for Long Documents",
    venue: "Journal of Text Systems",
    state: "writing",
    sections: [
      section(1, "Introduction"),
      section(2, "Earlier work", "draft"),
      section(3, "Method", "ready", ["c5"]),
      section(4, "Results", "draft", ["c1", "c2", "c3"]),
      section(5, "Limits"),
      section(6, "Conclusion"),
    ],
    authors: [
      { id: "a1", name: "Asha Rao", order: 1, role: "First author" },
      { id: "a2", name: "Tom Becker", order: 2, role: "" },
      { id: "a3", name: "Lena Vogt", order: 3, role: "" },
    ],
    deadline: "2027-03-14",
    to_check: [
      { reason: "flagged_claims", count: 3 },
      { reason: "claims_without_proof", count: 2 },
      { reason: "claims_in_no_section", count: 1 },
      { reason: "claims_on_one_run", count: 1 },
    ],
    version: 4,
  },
  details: {
    s1: { who: "Asha", due: "2027-02-20" },
    s2: {
      who: "Asha",
      due: "2027-01-31",
      note: "1 sentence without a source",
      href: "/projects/ldm/paper/earlier-work",
      question: QUESTION,
    },
    s3: { who: "Asha", question: QUESTION, claimsHref: "/projects/ldm/claims" },
    s4: {
      who: "Asha",
      due: "2027-01-31",
      isChanged: true,
      question: QUESTION,
      claimsHref: "/projects/ldm/claims",
      unproved: 1,
    },
    s5: { who: "Tom", due: "2027-02-20" },
    s6: { who: "Asha", due: "2027-03-01" },
  },
  needsLook: [
    {
      id: "c3",
      claim: "Full attention does not fit in 24 GB at 32k tokens",
      why: "No proof. Run 6 may be the proof",
      action: { label: "Link Run 6", href: "/projects/ldm/claims/c3" },
    },
    {
      id: "c4",
      claim: "Memory grows in a straight line",
      why: "In no section",
      action: { label: "Place it", href: "/projects/ldm/claims/c4" },
    },
  ],
  oneRun: [
    {
      id: "c2",
      text: "Windows of 256 lose more than two points.",
      href: "/projects/ldm/claims/c2",
    },
  ],
  beforeSending: [
    {
      id: "ai",
      title: "Record of AI use",
      detail: "Many journals ask for it",
      href: "/projects/ldm/ai-use",
    },
    {
      id: "files",
      title: "Files anyone needs to repeat it",
      detail: "2 runs lack a seed",
      href: "/projects/ldm/files",
    },
  ],
  dossierHref: "/projects/ldm/dossier",
};

export const EMPTY_PLAN: PaperPlan = {
  manuscript: {
    ...SAMPLE_PLAN.manuscript,
    venue: "",
    deadline: null,
    sections: [],
    authors: [],
    to_check: [],
  },
  details: {},
  needsLook: [],
  oneRun: [],
  beforeSending: [],
};

export const SAMPLE_CRUMBS = [
  { label: "Projects", href: "/projects" },
  { label: "LDM", href: "/projects/ldm" },
  { label: "Paper plan" },
];
