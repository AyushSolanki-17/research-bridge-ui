/** A paper as shown in lists. Unknown is `null`, never zero. */
export type PaperSummary = {
  id: string;
  title: string | null;
  year: number | null;
  authors: string[];
  venue: string | null;
  cited_by_count: number | null;
  retracted: boolean | null;
  doi: string | null;
  source_url: string;
};

export type Paper = PaperSummary & {
  abstract: string | null;
  open_url: string | null;
  reference_ids: string[];
  fetched_at: string;
};

export type PaperList = { total: number; papers: PaperSummary[] };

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
