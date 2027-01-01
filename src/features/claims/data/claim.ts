/** Zod schemas for claims and proofs. Flags come from the server and are never computed here. */

import { z } from "zod";

export const claimStateSchema = z.enum(["draft", "supported", "disputed", "withdrawn"]);
export const claimFlagSchema = z.enum([
  "no_proof",
  "result_changed",
  "paper_retracted",
  "code_not_committed",
  "only_one_run",
  "reported_by_agent",
  "speaks_against",
]);
export const proofKindSchema = z.enum(["paper", "run"]);
export const proofMeaningSchema = z.enum(["supports", "partly_supports", "speaks_against"]);

export const proofSchema = z.object({
  id: z.string(),
  kind: proofKindSchema,
  target_id: z.string(),
  meaning: proofMeaningSchema,
  value_when_linked: z.string().nullable(),
  value_now: z.string().nullable(),
  quote: z.string().nullable(),
  page: z.string().nullable(),
  checked_at: z.string(),
});

export const claimSchema = z.object({
  id: z.string(),
  text: z.string(),
  question_id: z.string().nullable(),
  state: claimStateSchema,
  flags: z.array(claimFlagSchema),
  proofs: z.array(proofSchema),
  version: z.number(),
  suggested_by: z.string().nullable().optional(),
});

export type ClaimRecord = z.infer<typeof claimSchema>;
export type ProofRecord = z.infer<typeof proofSchema>;

export type CreateClaimBody = {
  text: string;
  question_id?: string | null;
};

export type UpdateClaimBody = {
  text?: string;
  question_id?: string | null;
  state?: z.infer<typeof claimStateSchema>;
  version?: number;
};

export type CreateProofBody = {
  kind: z.infer<typeof proofKindSchema>;
  target_id: string;
  meaning: z.infer<typeof proofMeaningSchema>;
  quote?: string | null;
  page?: string | null;
};
