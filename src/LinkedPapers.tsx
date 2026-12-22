import { useState } from "react";
import { type Paper, type PaperPage as PaperResults, useApi } from "./api";
import { PaperList } from "./PaperList";

const PAPERS_PER_PAGE = 50;
const LAST_PAGE = 200; // OpenAlex stops at 10,000 results.

type Direction = "references" | "citations";
type Answer = { data?: PaperResults; error?: string };
type LinkedPapersProps = { paper: Paper; references: Answer };

/** Two tabs: the papers this one cites, and the papers that cite it. */
export function LinkedPapers({ paper, references }: LinkedPapersProps) {
  const [direction, setDirection] = useState<Direction>("references");
  return (
    <>
      <div className="tabs">
        <button
          type="button"
          aria-pressed={direction === "references"}
          onClick={() => setDirection("references")}
        >
          Papers it cites ({paper.reference_ids.length.toLocaleString()})
        </button>
        <button
          type="button"
          aria-pressed={direction === "citations"}
          onClick={() => setDirection("citations")}
        >
          Papers that cite it ({paper.cited_by_count?.toLocaleString() ?? "unknown"})
        </button>
      </div>
      {direction === "references" ? (
        <References answer={references} />
      ) : (
        <Citations paperId={paper.id} />
      )}
    </>
  );
}

function References({ answer }: { answer: Answer }) {
  const { data } = answer;
  const missing = data ? data.total - data.papers.length : 0;
  return (
    <>
      {missing > 0 && (
        <p className="note">{missing} listed in the record could not be found in OpenAlex.</p>
      )}
      <Results answer={answer} />
    </>
  );
}

function Citations({ paperId }: { paperId: string }) {
  const [page, setPage] = useState(1);
  const answer = useApi<PaperResults>(`/api/papers/${paperId}/citations?page=${page}`);
  const pages = Math.min(Math.ceil((answer.data?.total ?? 0) / PAPERS_PER_PAGE), LAST_PAGE);
  return (
    <>
      <Results answer={answer} />
      {pages > 1 && <PageButtons page={page} pages={pages} onChange={setPage} />}
    </>
  );
}

/** Loading, failed, empty or a list. */
function Results({ answer }: { answer: Answer }) {
  const { data, error } = answer;
  if (error) {
    return (
      <p className="error" role="alert">
        {error}
      </p>
    );
  }
  if (!data) return <p role="status">Loading papers…</p>;
  if (data.total === 0) {
    return (
      <p>OpenAlex lists none. That can mean its record is incomplete, not that there are none.</p>
    );
  }
  return <PaperList papers={data.papers} />;
}

type PageButtonsProps = { page: number; pages: number; onChange: (page: number) => void };

function PageButtons({ page, pages, onChange }: PageButtonsProps) {
  return (
    <nav className="pages" aria-label="Pages">
      <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {pages}
      </span>
      <button type="button" disabled={page === pages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
