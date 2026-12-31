/** Claims, the proof for and against them, and what each flag asks for. */

import type { STATE_LOOKS } from "@/components/records/states";

export type ClaimFlag =
  | "no_proof"
  | "result_changed"
  | "paper_retracted"
  | "code_not_committed"
  | "only_one_run"
  | "reported_by_agent"
  | "speaks_against";

export type Meaning = keyof typeof STATE_LOOKS.proof;

export type Proof = {
  id: string;
  kind: "paper" | "run";
  target_id: string;
  meaning: Meaning;
  value_when_linked: string | null;
  value_now: string | null;
  quote: string | null;
  page: string | null;
  checked_at: string;
};

export type Claim = {
  id: string;
  text: string;
  question_id: string | null;
  state: "draft" | "supported" | "disputed" | "withdrawn";
  flags: ClaimFlag[];
  proofs: Proof[];
  version: number;
};

export type ClaimUse = {
  kind: "section" | "artifact" | "epic" | "idea";
  id: string;
  title: string;
  detail: string | null;
  /** Only a section has one here. */
  state: keyof typeof STATE_LOOKS.section | null;
};

export type ClaimEvent = { id: string; at: string; text: string; detail: string };

/** One claim as its own page gets it. */
export type ClaimWithHistory = Claim & { used_in: ClaimUse[]; history: ClaimEvent[] };

/** One sentence for each flag: what is wrong, and the next step. */
export const FLAG_ADVICE: Record<ClaimFlag, string> = {
  no_proof: "Nothing proves this claim yet: link a run result or a quote from a paper.",
  result_changed:
    "A result behind this claim changed: compare the old and new value, reword the claim if it no longer holds, then check it again.",
  paper_retracted:
    "A paper used as proof was retracted: remove it from the proof and find another source.",
  code_not_committed:
    "A run behind this claim used code that was not committed: commit the code and record the run again.",
  only_one_run: "This claim rests on one run: run it again before you publish it.",
  reported_by_agent:
    "A number behind this claim was reported by an agent: open its results file and check it yourself.",
  speaks_against:
    "Some proof speaks against this claim: read it, then reword the claim or explain the difference.",
};

export function changedProofs(claim: Claim): Proof[] {
  return claim.proofs.filter(
    (proof) => proof.value_when_linked !== null && proof.value_when_linked !== proof.value_now,
  );
}

export function proofsFor(claim: Claim): Proof[] {
  return claim.proofs.filter((proof) => proof.meaning !== "speaks_against");
}

export function proofsAgainst(claim: Claim): Proof[] {
  return claim.proofs.filter((proof) => proof.meaning === "speaks_against");
}
