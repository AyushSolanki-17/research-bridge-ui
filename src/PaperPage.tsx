import { useParams } from "react-router";
import { type Paper, type PaperPage as PaperResults, useApi } from "./api";
import { LinkedPapers } from "./LinkedPapers";
import { byline } from "./PaperList";

/** The page of one paper: its details, and the papers it is linked to. */
export function PaperPage() {
  const { id = "" } = useParams();
  const { data: paper, error } = useApi<Paper>(`/api/papers/${id}`);
  // Asked for here, so it loads at the same time as the paper and not after it.
  const references = useApi<PaperResults>(`/api/papers/${id}/references`);

  if (error) {
    return (
      <p className="error" role="alert">
        {error}
      </p>
    );
  }
  if (!paper) return <p role="status">Loading paper…</p>;

  return (
    <article>
      <PaperDetails paper={paper} />
      {/* The key resets the open tab and page number when moving to another paper. */}
      <LinkedPapers key={id} paper={paper} references={references} />
      <p className="note source">
        Data from OpenAlex, fetched {new Date(paper.fetched_at).toLocaleDateString()}. A citation
        shows that one paper refers to another. It does not show agreement or influence.
      </p>
    </article>
  );
}

function PaperDetails({ paper }: { paper: Paper }) {
  const title = paper.title ?? "Untitled paper";
  return (
    <>
      <title>{`${title} – Research Bridge`}</title>
      <h1>{title}</h1>
      <p className="byline">{byline(paper)}</p>
      {paper.retracted && <p className="error">OpenAlex marks this paper as retracted.</p>}
      <p className="links">
        {paper.open_url && <a href={paper.open_url}>Read open copy</a>}
        {paper.doi && <a href={paper.doi}>Publisher page</a>}
        <a href={paper.source_url}>OpenAlex record</a>
      </p>
      <p className="abstract">{paper.abstract ?? "OpenAlex has no abstract for this paper."}</p>
    </>
  );
}
