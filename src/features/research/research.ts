/** Questions, hypotheses and decisions, with the records linked to them. */

import type { Source } from "@/components/records/SourceChip";
import type { STATE_LOOKS } from "@/components/records/states";
import { recordAddress } from "@/core/recordAddress";

export type QuestionState = keyof typeof STATE_LOOKS.question;
export type HypothesisState = keyof typeof STATE_LOOKS.hypothesis;

export type Question = {
  id: string;
  text: string;
  state: QuestionState;
  scope: string;
  field: string;
  expected_output: string;
  assumptions: string;
  answer: string | null;
  /** IDs of the evidence and experiments behind the answer. */
  answer_behind: string[];
  dropped_because: string | null;
  version: number;
};

export type Hypothesis = {
  id: string;
  question_id: string;
  text: string;
  state: HypothesisState;
  version: number;
};

export type RefusedOption = { option: string; why: string };

export type Decision = {
  id: string;
  question_id: string | null;
  text: string;
  reason: string;
  refused: RefusedOption[];
  decided_by: string;
  decided_on: string;
  replaced_by: string | null;
  replaces: string | null;
};

export type NewQuestion = Pick<
  Question,
  "text" | "scope" | "field" | "expected_output" | "assumptions"
>;
export type NewHypothesis = Pick<Hypothesis, "text" | "state">;
export type NewDecision = Pick<Decision, "question_id" | "text" | "reason" | "refused">;

/** A linked record, such as a ticket or a run. */
export type Linked = {
  id: string;
  title: string;
  href: string;
  detail?: string;
};

/** A quoted passage that is behind a question or a decision. */
export type Evidence = {
  id: string;
  quote: string;
  source: Source;
  stance?: keyof typeof STATE_LOOKS.proof;
};

/** Where the project's records are. */
export type Paths = {
  question: (id: string) => string;
  decision: (id: string) => string;
};

export function pathsOf(projectId: string): Paths {
  const base = `/projects/${projectId}`;
  return {
    question: (id) => recordAddress(projectId, "question", id) ?? `${base}/questions`,
    decision: (id) => recordAddress(projectId, "decision", id) ?? `${base}/decisions`,
  };
}

export const STANCES = ["supports", "partly_supports", "speaks_against"] as const;

export function countStances(evidence: Evidence[]) {
  return STANCES.map((stance) => ({
    stance,
    count: evidence.filter((item) => item.stance === stance).length,
  }));
}
