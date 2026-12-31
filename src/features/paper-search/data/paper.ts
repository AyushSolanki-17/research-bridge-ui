/** Papers as the server sends them, and the words for them. */

import { z } from "zod";
import { webLinkOrNull } from "@/core/safeLink";

/** A paper as shown in lists. Unknown is `null`, never zero. */
const summarySchema = z.object({
  id: z.string(),
  title: z.string().nullable(),
  year: z.number().nullable(),
  authors: z.array(z.string()),
  venue: z.string().nullable(),
  cited_by_count: z.number().nullable(),
  retracted: z.boolean().nullable(),
  doi: webLinkOrNull,
  source_url: webLinkOrNull,
});

export const paperSchema = summarySchema.extend({
  abstract: z.string().nullable(),
  open_url: webLinkOrNull,
  reference_ids: z.array(z.string()),
  fetched_at: z.string(),
});

export const paperListSchema = z.object({ total: z.number(), papers: z.array(summarySchema) });

export type PaperSummary = z.infer<typeof summarySchema>;
export type Paper = z.infer<typeof paperSchema>;
export type PaperList = z.infer<typeof paperListSchema>;

export function titleOf(paper: PaperSummary): string {
  return paper.title ?? "Untitled paper";
}

export function byline(paper: PaperSummary): string {
  const names =
    paper.authors.slice(0, 3).join(", ") + (paper.authors.length > 3 ? " and others" : "");
  return [names || "Authors unknown", paper.year ?? "Year unknown", paper.venue]
    .filter(Boolean)
    .join(" · ");
}

export function citationCount(paper: PaperSummary): string {
  return paper.cited_by_count === null
    ? "Citations unknown"
    : `${paper.cited_by_count.toLocaleString()} citations`;
}
