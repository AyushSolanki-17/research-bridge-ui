/** The plan of a paper: its sections, authors and what is left to check. */

import type { STATE_LOOKS } from "@/components/ui/states";

export type Section = {
  id: string;
  name: string;
  order: number;
  state: keyof typeof STATE_LOOKS.section;
  claims: string[];
};

export type Author = { id: string; name: string; order: number; role: string };

export type CheckReason =
  "flagged_claims" | "claims_without_proof" | "claims_in_no_section" | "claims_on_one_run";

export type Manuscript = {
  id: string;
  title: string;
  venue: string;
  state: keyof typeof STATE_LOOKS.manuscript;
  sections: Section[];
  authors: Author[];
  deadline: string | null;
  to_check: { reason: CheckReason; count: number }[];
  version: number;
};

const CHECK_WORDS: Record<CheckReason, [one: string, many: string]> = {
  flagged_claims: ["flagged claim", "flagged claims"],
  claims_without_proof: ["claim without proof", "claims without proof"],
  claims_in_no_section: ["claim in no section", "claims in no section"],
  claims_on_one_run: ["claim rests on one run", "claims rest on one run"],
};

export function wordsFor(reason: CheckReason, count: number): string {
  const [one, many] = CHECK_WORDS[reason];
  return count === 1 ? one : many;
}

/** The counts above the plan: sections by state, then what is left to check. */
export function countsOf({ sections, to_check }: Manuscript) {
  const inState = (state: Section["state"]) =>
    sections.filter((section) => section.state === state).length;
  return [
    { count: sections.length, words: sections.length === 1 ? "section" : "sections" },
    { count: inState("ready"), words: "ready" },
    { count: inState("draft"), words: inState("draft") === 1 ? "draft" : "drafts" },
    ...to_check.map(({ reason, count }) => ({ count, words: wordsFor(reason, count) })),
  ];
}
