/** Zod schemas for manuscripts (paper plans), sections and authors. */

import { z } from "zod";

export const manuscriptStateSchema = z.enum(["writing", "sent", "accepted", "rejected"]);
export const sectionStateSchema = z.enum(["not_started", "draft", "ready"]);

export const sectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  order: z.number(),
  state: sectionStateSchema,
  claims: z.array(z.string()),
});

export const authorSchema = z.object({
  id: z.string(),
  name: z.string(),
  order: z.number(),
  role: z.string(),
});

export const checkCountSchema = z.object({
  reason: z.string(),
  count: z.number(),
});

export const manuscriptSchema = z.object({
  id: z.string(),
  title: z.string(),
  venue: z.string(),
  state: manuscriptStateSchema,
  sections: z.array(sectionSchema),
  authors: z.array(authorSchema),
  deadline: z.string().nullable(),
  to_check: z.array(checkCountSchema),
  version: z.number(),
});

export type ManuscriptRecord = z.infer<typeof manuscriptSchema>;
export type ManuscriptSectionRecord = z.infer<typeof sectionSchema>;
export type ManuscriptAuthorRecord = z.infer<typeof authorSchema>;
