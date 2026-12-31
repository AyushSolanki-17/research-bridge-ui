"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useCallback } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorMessage, Loading, Note } from "@/components/feedback/Messages";
import { PageHeader, Section } from "@/components/layout/Page";
import { searchPapers } from "../data/api";
import type { PaperList } from "../data/paper";
import { type Answer, useAnswer } from "../data/useAnswer";
import { PaperRows } from "../PaperRows";
import styles from "../papers.module.css";

/** Searches papers. The query is in the address, so it can be kept and shared. */
export function SearchView() {
  const query = useSearchParams().get("q")?.trim() ?? "";
  const load = useCallback((signal: AbortSignal) => searchPapers(query, signal), [query]);
  const answer = useAnswer(query ? load : null);
  return (
    <>
      <PageHeader
        title="Find papers"
        summary="Search by title, topic or DOI. Open a paper to see what it cites and who cites it."
      />
      <SearchForm key={query} query={query} />
      {query && <Results query={query} answer={answer} />}
    </>
  );
}

function SearchForm({ query }: { query: string }) {
  const router = useRouter();

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get("q")).trim();
    if (text) router.push(`/discover?q=${encodeURIComponent(text)}`);
  }

  return (
    <search className={styles.search}>
      <form onSubmit={search}>
        <input
          name="q"
          type="search"
          defaultValue={query}
          minLength={2}
          maxLength={300}
          required
          aria-label="Search papers"
          placeholder="Title, topic or DOI"
        />
        <Button type="submit" variant="primary">
          Search
        </Button>
      </form>
    </search>
  );
}

function Results({ query, answer }: { query: string; answer: Answer<PaperList> }) {
  const { data, error } = answer;
  if (error) return <ErrorMessage error={error} />;
  if (!data) return <Loading>Searching…</Loading>;
  if (data.papers.length === 0) {
    return <Note>No papers found for “{query}”. Try fewer or different words.</Note>;
  }
  const found =
    data.total > data.papers.length
      ? `Best ${data.papers.length} of ${data.total.toLocaleString()} matches in OpenAlex`
      : `${data.total} found in OpenAlex`;
  return (
    <Section title={`Results for “${query}”`}>
      <p className={styles.quiet}>{found}</p>
      <PaperRows papers={data.papers} />
    </Section>
  );
}
