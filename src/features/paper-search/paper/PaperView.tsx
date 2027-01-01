import type { ReactNode } from "react";
import { KeyFacts } from "@/components/data/Rows";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Warning } from "@/components/feedback/Messages";
import { PageHeader, Section, Split } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import { formatDayOf } from "@/core/dates";
import { byline, citationCount, type Paper, titleOf } from "../data/paper";
import styles from "../papers.module.css";
import { type Linked, LinkedPapers } from "./LinkedPapers";

type PaperViewProps = {
  data: Loaded<Paper>;
  linked: Linked;
  asideExtra?: (paper: Paper) => ReactNode;
};

/** View: one paper, with its details and the papers it is linked to. */
export function PaperView({ data, linked, asideExtra }: PaperViewProps) {
  return (
    <LoadedView
      data={data}
      label="Loading paper…"
      errorTitle="We could not load the paper"
      wayOut={{ label: "Find papers", href: "/discover" }}
    >
      {(paper) => <ReadyPaper paper={paper} linked={linked} asideExtra={asideExtra} />}
    </LoadedView>
  );
}

function ReadyPaper({
  paper,
  linked,
  asideExtra,
}: {
  paper: Paper;
  linked: Linked;
  asideExtra?: ((paper: Paper) => ReactNode) | undefined;
}) {
  return (
    <>
      <PageHeader
        title={titleOf(paper)}
        crumbs={[{ label: "Find papers", href: "/discover" }]}
        summary={byline(paper)}
      />
      {paper.retracted && <Warning>OpenAlex marks this paper as retracted.</Warning>}
      <Split
        aside={
          <>
            <PaperDetails paper={paper} />
            {asideExtra?.(paper)}
          </>
        }
      >
        <Section title="Abstract">
          <p className={styles.abstract}>
            {paper.abstract ?? "OpenAlex has no abstract for this paper."}
          </p>
        </Section>
        <LinkedPapers paper={paper} {...linked} />
      </Split>
    </>
  );
}

function PaperDetails({ paper }: { paper: Paper }) {
  const facts = [
    { name: "Year", value: paper.year ?? "Unknown" },
    { name: "Venue", value: paper.venue ?? "Unknown" },
    { name: "Cited by", value: citationCount(paper) },
    ...(paper.source_url
      ? [{ name: "Record", value: <a href={paper.source_url}>OpenAlex record</a> }]
      : []),
    ...(paper.doi ? [{ name: "DOI", value: <a href={paper.doi}>Publisher page</a> }] : []),
    ...(paper.open_url
      ? [{ name: "Open copy", value: <a href={paper.open_url}>Read open copy</a> }]
      : []),
  ];
  return (
    <Section title="Details">
      <KeyFacts facts={facts} />
      <p className={styles.quiet}>
        Data from OpenAlex, fetched {formatDayOf(paper.fetched_at)}. A citation shows that one paper
        refers to another. It does not show agreement or influence.
      </p>
    </Section>
  );
}
