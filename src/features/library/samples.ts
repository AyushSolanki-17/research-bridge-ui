/** Made-up papers and notes for the preview pages and tests. */

import type { Paper } from "./library";
import type { PaperRow } from "./PaperListView";
import type { NoteRow, PaperPage } from "./PaperView";

const paper = (id: string, more: Partial<Paper> = {}): Paper => ({
  id,
  title: "Sparse Reading at Scale",
  authors: ["Moreau"],
  year: 2025,
  venue: "arXiv",
  doi: `10.5555/${id}`,
  licence: "CC BY-NC",
  question_id: null,
  note_count: 0,
  version: 1,
  ...more,
});

const QUESTION = {
  text: "Does windowed attention keep accuracy above 16k tokens?",
  href: "/projects/ldm/questions/q1",
};

const WINDOWS = paper("p1", {
  title: "Windowed Attention for Long Text",
  authors: ["Tanaka", "Ruiz"],
  year: 2024,
  venue: "ACL",
  question_id: "q1",
  note_count: 4,
});

/** A paper with almost every fact missing. */
const UNKNOWN = paper("p3", {
  title: null,
  authors: [],
  year: null,
  venue: null,
  licence: null,
});

export const SAMPLE_PAPERS: PaperRow[] = [
  { paper: WINDOWS, href: "/projects/ldm/papers/p1", question: QUESTION },
  { paper: paper("p2", { note_count: 1 }), href: "/projects/ldm/papers/p2" },
  { paper: UNKNOWN, href: "/projects/ldm/papers/p3" },
];

const LINKS = {
  ticket: { id: "t13", label: "LDM-13", href: "/projects/ldm/tickets/t13" },
  question: { id: "q1", label: "Question: windows above 16k", href: QUESTION.href },
};

const note = (id: string, text: string, page: string | null, link?: NoteRow["link"]): NoteRow => ({
  note: {
    id,
    text,
    page,
    made_by: "u1",
    made_at: "2026-12-05T10:00:00Z",
    version: 1,
  },
  author: "Asha Rao",
  ...(link && { link }),
});

export const SAMPLE_PAPER: PaperPage = {
  paper: WINDOWS,
  href: "/projects/ldm/papers/p1",
  notes: [
    note(
      "n1",
      "Table 3 is what I need to repeat. Use the corrected values from March 2025.",
      "6",
      LINKS.ticket,
    ),
    note(
      "n2",
      "They assume facts are close together. Silva questions exactly this.",
      "4",
      LINKS.question,
    ),
    note("n3", "Ask Lena whether 3 repeats are enough.", "5"),
    note("n4", "Overlapping windows are named as future work. Could be our next step.", null),
  ],
  questions: [{ id: "q1", text: QUESTION.text }],
  questionHref: QUESTION.href,
  targets: [LINKS.question, LINKS.ticket],
};

export const UNKNOWN_PAPER: PaperPage = {
  ...SAMPLE_PAPER,
  paper: UNKNOWN,
  notes: [],
  questionHref: "",
};

export const SAMPLE_CRUMBS = [
  { label: "Projects", href: "/projects" },
  { label: "LDM", href: "/projects/ldm" },
  { label: "Papers", href: "/projects/ldm/papers" },
];
