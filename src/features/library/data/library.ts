/** Zod schemas for project papers and notes. */

import { z } from "zod";

export const projectPaperSchema = z.object({
  id: z.string(),
  title: z.string().nullable(),
  authors: z.array(z.string()),
  year: z.number().nullable(),
  venue: z.string().nullable(),
  doi: z.string(),
  licence: z.string().nullable(),
  source: z.string().optional(),
  record_id: z.string().optional(),
  fetched_at: z.string().optional(),
  question_id: z.string().nullable(),
  note_count: z.number(),
  added_at: z.string().optional(),
  version: z.number(),
  suggested_by: z.string().nullable().optional(),
});

export const noteSchema = z.object({
  id: z.string(),
  text: z.string(),
  page: z.string().nullable(),
  question_id: z.string().nullable().default(null),
  ticket_id: z.string().nullable().default(null),
  made_by: z.string(),
  made_at: z.string(),
  version: z.number(),
});

export type ProjectPaperRecord = z.infer<typeof projectPaperSchema>;
export type PaperNoteRecord = z.infer<typeof noteSchema>;

export type AddPaperBody = {
  doi: string;
  question_id?: string | null;
};

export type UpdatePaperBody = {
  question_id?: string | null;
  version?: number;
};

export type CreateNoteBody = {
  text: string;
  page?: string | null;
};

export type UpdateNoteBody = {
  text?: string;
  page?: string | null;
  version?: number;
};

/** Normalize a DOI string for comparison (lowercase, strip https://doi.org/ prefix). */
export function normalizeDoi(doi: string | null | undefined): string {
  if (!doi) return "";
  return doi
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//, "");
}
