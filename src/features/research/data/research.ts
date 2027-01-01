/** Zod schemas and rules for research questions, hypotheses and decisions. */

import { z } from "zod";

export const questionStateSchema = z.enum(["open", "answered", "dropped"]);
export const hypothesisStateSchema = z.enum(["untested", "supported", "not_supported", "unclear"]);

export const questionSchema = z.object({
  id: z.string(),
  text: z.string(),
  state: questionStateSchema,
  scope: z.string(),
  field: z.string(),
  expected_output: z.string(),
  assumptions: z.string(),
  answer: z.string().nullable(),
  answer_behind: z.array(z.string()).default([]),
  dropped_because: z.string().nullable(),
  version: z.number(),
});

export const hypothesisSchema = z.object({
  id: z.string(),
  question_id: z.string(),
  text: z.string(),
  state: hypothesisStateSchema,
  version: z.number(),
});

export const refusedOptionSchema = z.object({
  option: z.string(),
  why: z.string(),
});

export const decisionSchema = z.object({
  id: z.string(),
  question_id: z.string().nullable(),
  text: z.string(),
  reason: z.string(),
  refused: z.array(refusedOptionSchema),
  decided_by: z.string(),
  decided_on: z.string(),
  replaced_by: z.string().nullable(),
  replaces: z.string().nullable(),
});

/** An experiment, as far as a question needs it: what can stand behind an answer. */
export const questionExperimentSchema = z.object({
  id: z.string(),
  title: z.string(),
  hypothesis_id: z.string().nullable(),
  state: z.string(),
});
export type QuestionExperiment = z.infer<typeof questionExperimentSchema>;

export type QuestionRecord = z.infer<typeof questionSchema>;
export type HypothesisRecord = z.infer<typeof hypothesisSchema>;
export type DecisionRecord = z.infer<typeof decisionSchema>;

export type CreateQuestionBody = {
  text: string;
  scope?: string;
  field?: string;
  expected_output?: string;
  assumptions?: string;
};

export type UpdateQuestionBody = {
  text?: string;
  state?: z.infer<typeof questionStateSchema>;
  scope?: string;
  field?: string;
  expected_output?: string;
  assumptions?: string;
  answer?: string | null;
  answer_behind?: string[];
  dropped_because?: string | null;
  version?: number;
};

export type CreateHypothesisBody = {
  question_id: string;
  text: string;
};

export type UpdateHypothesisBody = {
  text?: string;
  state?: z.infer<typeof hypothesisStateSchema>;
  version?: number;
};

export type CreateDecisionBody = {
  question_id?: string | null;
  text: string;
  reason: string;
  refused?: { option: string; why: string }[];
};
