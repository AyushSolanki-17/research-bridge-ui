/** The papers of a project and the notes on them, as the server sends them. */

export type Paper = {
  id: string;
  title: string | null;
  authors: string[];
  year: number | null;
  venue: string | null;
  doi: string;
  licence: string | null;
  question_id: string | null;
  note_count: number;
  version: number;
};

export type Note = {
  id: string;
  text: string;
  page: string | null;
  question_id: string | null;
  ticket_id: string | null;
  made_by: string;
  made_at: string;
  version: number;
};

export function titleOf(paper: Paper): string {
  return paper.title ?? "Title not known";
}

/** Authors, year and venue, leaving out what is not known. */
export function factsLine({ authors, year, venue }: Paper): string {
  const facts = [authors.join(", "), year, venue].filter(Boolean);
  return facts.join(" · ") || "Authors and year not known";
}

export function licenceOf(paper: Paper): string {
  return paper.licence ?? "Licence not known";
}

export function notesIn(count: number): string {
  return count === 1 ? "1 note" : `${count} notes`;
}
