import type { FormEvent } from "react";
import { Button } from "@/components/actions/Button";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { SearchField } from "@/components/forms/Form";
import { PageHeader, Section } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import type { PaperList } from "../data/paper";
import { PaperRows } from "../PaperRows";
import styles from "../papers.module.css";

type SearchViewProps = {
  /** Empty until the person searches. */
  query: string;
  results: Loaded<PaperList>;
  onSearch: (query: string) => void;
};

/** View: the search field and what it found. */
export function SearchView({ query, results, onSearch }: SearchViewProps) {
  return (
    <>
      <PageHeader
        title="Find papers"
        summary="Search by title, topic or DOI. Open a paper to see what it cites and who cites it."
      />
      <SearchForm key={query} query={query} onSearch={onSearch} />
      {query && (
        <LoadedView data={results} label="Searching…" errorTitle="We could not search for papers">
          {(found) => <Results query={query} found={found} />}
        </LoadedView>
      )}
    </>
  );
}

function SearchForm({ query, onSearch }: Pick<SearchViewProps, "query" | "onSearch">) {
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get("q")).trim();
    if (text) onSearch(text);
  }

  return (
    <search className={styles.search}>
      <form onSubmit={search}>
        <SearchField
          name="q"
          defaultValue={query}
          minLength={2}
          maxLength={300}
          required
          label="Search papers"
          placeholder="Title, topic or DOI"
        />
        <Button type="submit" variant="primary">
          Search
        </Button>
      </form>
    </search>
  );
}

function Results({ query, found }: { query: string; found: PaperList }) {
  const { papers, total } = found;
  if (papers.length === 0) {
    return <Note>No papers found for “{query}”. Try fewer or different words.</Note>;
  }
  const count =
    total > papers.length
      ? `Best ${papers.length} of ${total.toLocaleString()} matches in OpenAlex`
      : `${total} found in OpenAlex`;
  return (
    <Section title={`Results for “${query}”`}>
      <p className={styles.quiet}>{count}</p>
      <PaperRows papers={papers} />
    </Section>
  );
}
