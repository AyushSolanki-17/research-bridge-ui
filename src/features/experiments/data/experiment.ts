/** Zod schemas for experiments. */

import { z } from "zod";

export const experimentStateSchema = z.enum(["planned", "running", "concluded"]);
export const experimentOutcomeSchema = z.enum([
  "supports",
  "does_not_support",
  "unclear",
  "failed",
]);
export const hypothesisStateSchema = z.enum(["untested", "supported", "not_supported", "unclear"]);

export const dataSourceSchema = z.object({
  name: z.string(),
  version: z.string().default(""),
  place: z.string().default(""),
});

export const measureSchema = z.object({
  name: z.string(),
  unit: z.string().default(""),
  better: z.string().default(""),
});

export const experimentSchema = z.object({
  id: z.string(),
  title: z.string(),
  goal: z.string(),
  hypothesis_id: z.string().nullable(),
  method: z.string(),
  data: z.array(dataSourceSchema),
  settings: z.string(),
  measures: z.array(measureSchema),
  state: experimentStateSchema,
  outcome: experimentOutcomeSchema.nullable(),
  conclusion: z.string().nullable(),
  plan_version: z.number(),
  warnings: z.array(z.string()).default([]),
  based_on: z.array(z.string()).default([]),
  version: z.number(),
});

export type ExperimentRecord = z.infer<typeof experimentSchema>;

export type CreateExperimentBody = {
  title: string;
  goal?: string;
  hypothesis_id?: string | null;
  method?: string;
  data?: { name: string; version?: string; place?: string }[];
  settings?: string;
  measures?: { name: string; unit?: string; better?: string }[];
};

export type ConcludeExperimentBody = {
  outcome: z.infer<typeof experimentOutcomeSchema>;
  conclusion: string;
  hypothesis_state?: z.infer<typeof hypothesisStateSchema> | null;
  version: number;
};
