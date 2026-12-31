import type { ReactNode } from "react";
import { Button } from "@/components/actions/Button";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Section } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import type { Paper, PaperList } from "../data/paper";
import { PaperRows } from "../PaperRows";
import styles from "../papers.module.css";

const PAPERS_PER_PAGE = 50;
const LAST_PAGE = 200; // OpenAlex stops at 10,000 results.

export type Direction = "references" | "citations";

export type Linked = {
  references: Loaded<PaperList>;
  citations: Loaded<PaperList>;
  citationPage: number;
  direction: Direction;
  onDirection: (direction: Direction) => void;
  onCitationPage: (page: number) => void;
};

/** Two tabs: the papers this one cites, and the papers that cite it. */
export function LinkedPapers({ paper, ...linked }: Linked & { paper: Paper }) {
  const { direction, onDirection } = linked;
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
            onClick={() => onDirection(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </div>
      {direction === "references" ? (
        <References data={linked.references} />
      ) : (
        <Citations
          data={linked.citations}
          page={linked.citationPage}
          onPage={linked.onCitationPage}
        />
      )}
    </Section>
  );
}

function References({ data }: { data: Loaded<PaperList> }) {
  return (
    <LinkedList data={data} errorTitle="We could not load the papers it cites">
      {({ total, papers }) =>
        total > papers.length && (
          <Note>{total - papers.length} listed in the record could not be found in OpenAlex.</Note>
        )
      }
    </LinkedList>
  );
}

type CitationsProps = { data: Loaded<PaperList>; page: number; onPage: (page: number) => void };

function Citations({ data, page, onPage }: CitationsProps) {
  const total = data.status === "ready" ? data.value.total : 0;
  const pages = Math.min(Math.ceil(total / PAPERS_PER_PAGE), LAST_PAGE);
  return (
    <>
      <LinkedList data={data} errorTitle="We could not load the papers that cite it" />
      {pages > 1 && <PageButtons page={page} pages={pages} onChange={onPage} />}
    </>
  );
}

type LinkedListProps = {
  data: Loaded<PaperList>;
  errorTitle: string;
  /** Says something about the list, above it. */
  children?: (list: PaperList) => ReactNode;
};

/** Loading, failed, empty or a list. The rest of the page keeps working. */
function LinkedList({ data, errorTitle, children }: LinkedListProps) {
  return (
    <LoadedView data={data} label="Loading papers…" errorTitle={errorTitle}>
      {(list) => (
        <>
          {children?.(list)}
          {list.total === 0 ? (
            <Note>
              OpenAlex lists none. That can mean its record is incomplete, not that there are none.
            </Note>
          ) : (
            <PaperRows papers={list.papers} />
          )}
        </>
      )}
    </LoadedView>
  );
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
