"use client";

import { useCallback } from "react";
import { KeyFacts } from "@/components/data/Rows";
import { ErrorMessage, Loading, Warning } from "@/components/feedback/Messages";
import { PageHeader, Section, Split } from "@/components/layout/Page";
import { fetchPaper, fetchReferences } from "../data/api";
import { byline, citationCount, type Paper, titleOf } from "../data/paper";
import { useAnswer } from "../data/useAnswer";
import styles from "../papers.module.css";
import { LinkedPapers } from "./LinkedPapers";

/** One paper: its details, and the papers it is linked to. */
export function PaperView({ paperId }: { paperId: string }) {
  const loadPaper = useCallback((signal: AbortSignal) => fetchPaper(paperId, signal), [paperId]);
  // Asked for here, so it loads at the same time as the paper and not after it.
  const loadReferences = useCallback(
    (signal: AbortSignal) => fetchReferences(paperId, signal),
    [paperId],
  );
  const { data: paper, error } = useAnswer(loadPaper);
  const references = useAnswer(loadReferences);
  if (error) return <ErrorMessage error={error} />;
  if (!paper) return <Loading>Loading paper…</Loading>;
  return (
    <>
      <PageHeader
        title={titleOf(paper)}
        crumbs={[{ label: "Find papers", href: "/discover" }]}
        summary={byline(paper)}
      />
      {paper.retracted && <Warning>OpenAlex marks this paper as retracted.</Warning>}
      <Split aside={<PaperDetails paper={paper} />}>
        <Section title="Abstract">
          <p className={styles.abstract}>
            {paper.abstract ?? "OpenAlex has no abstract for this paper."}
          </p>
        </Section>
        <LinkedPapers paper={paper} references={references} />
      </Split>
    </>
  );
}

function PaperDetails({ paper }: { paper: Paper }) {
  const facts = [
    { name: "Year", value: paper.year ?? "Unknown" },
    { name: "Venue", value: paper.venue ?? "Unknown" },
    { name: "Cited by", value: citationCount(paper) },
    { name: "Record", value: <a href={paper.source_url}>OpenAlex record</a> },
    ...(paper.doi ? [{ name: "DOI", value: <a href={paper.doi}>Publisher page</a> }] : []),
    ...(paper.open_url
      ? [{ name: "Open copy", value: <a href={paper.open_url}>Read open copy</a> }]
      : []),
  ];
  return (
    <Section title="Details">
      <KeyFacts facts={facts} />
      <p className={styles.quiet}>
        Data from OpenAlex, fetched {new Date(paper.fetched_at).toLocaleDateString()}. A citation
        shows that one paper refers to another. It does not show agreement or influence.
      </p>
    </Section>
  );
}
