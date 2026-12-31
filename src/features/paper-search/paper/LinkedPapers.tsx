import { useCallback, useState } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorMessage, Loading, Note } from "@/components/feedback/Messages";
import { Section } from "@/components/layout/Page";
import { fetchCitations } from "../data/api";
import type { Paper, PaperList } from "../data/paper";
import { type Answer, useAnswer } from "../data/useAnswer";
import { PaperRows } from "../PaperRows";
import styles from "../papers.module.css";

const PAPERS_PER_PAGE = 50;
const LAST_PAGE = 200; // OpenAlex stops at 10,000 results.

type Direction = "references" | "citations";
type LinkedPapersProps = { paper: Paper; references: Answer<PaperList> };

/** Two tabs: the papers this one cites, and the papers that cite it. */
export function LinkedPapers({ paper, references }: LinkedPapersProps) {
  const [direction, setDirection] = useState<Direction>("references");
  const tabs: { id: Direction; label: string }[] = [
    { id: "references", label: `Papers it cites (${paper.reference_ids.length.toLocaleString()})` },
    {
      id: "citations",
      label: `Papers that cite it (${paper.cited_by_count?.toLocaleString() ?? "unknown"})`,
    },
  ];
  return (
    <Section title="Cited and citing">
      <div className={styles.tabs}>
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            variant={tab.id === direction ? "primary" : "default"}
            aria-pressed={tab.id === direction}
            onClick={() => setDirection(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </div>
      {direction === "references" ? (
        <References answer={references} />
      ) : (
        <Citations paperId={paper.id} />
      )}
    </Section>
  );
}

function References({ answer }: { answer: Answer<PaperList> }) {
  const { data } = answer;
  const missing = data ? data.total - data.papers.length : 0;
  return (
    <>
      {missing > 0 && <Note>{missing} listed in the record could not be found in OpenAlex.</Note>}
      <Results answer={answer} />
    </>
  );
}

function Citations({ paperId }: { paperId: string }) {
  const [page, setPage] = useState(1);
  const load = useCallback(
    (signal: AbortSignal) => fetchCitations(paperId, page, signal),
    [paperId, page],
  );
  const answer = useAnswer(load);
  const pages = Math.min(Math.ceil((answer.data?.total ?? 0) / PAPERS_PER_PAGE), LAST_PAGE);
  return (
    <>
      <Results answer={answer} />
      {pages > 1 && <PageButtons page={page} pages={pages} onChange={setPage} />}
    </>
  );
}

/** Loading, failed, empty or a list. */
function Results({ answer }: { answer: Answer<PaperList> }) {
  const { data, error } = answer;
  if (error) return <ErrorMessage error={error} />;
  if (!data) return <Loading>Loading papers…</Loading>;
  if (data.total === 0) {
    return (
      <Note>
        OpenAlex lists none. That can mean its record is incomplete, not that there are none.
      </Note>
    );
  }
  return <PaperRows papers={data.papers} />;
}

type PageButtonsProps = { page: number; pages: number; onChange: (page: number) => void };

function PageButtons({ page, pages, onChange }: PageButtonsProps) {
  return (
    <nav className={styles.pages} aria-label="Pages">
      <Button disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <span>
        Page {page} of {pages}
      </span>
      <Button disabled={page === pages} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </nav>
  );
}
