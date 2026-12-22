import { Link } from "react-router";
import type { PaperSummary } from "./api";

export function byline(paper: PaperSummary) {
  const names =
    paper.authors.slice(0, 3).join(", ") + (paper.authors.length > 3 ? " and others" : "");
  return [names || "Authors unknown", paper.year ?? "Year unknown", paper.venue]
    .filter(Boolean)
    .join(" · ");
}

export function PaperList({ papers }: { papers: PaperSummary[] }) {
  return (
    <ul className="papers">
      {papers.map((paper) => (
        <li key={paper.id}>
          <div>
            <Link to={`/papers/${paper.id}`}>{paper.title ?? "Untitled paper"}</Link>
            {paper.retracted && <span className="retracted">Retracted</span>}
            <p>{byline(paper)}</p>
          </div>
          <span className="count">
            {paper.cited_by_count === null
              ? "Citations unknown"
              : `${paper.cited_by_count.toLocaleString()} citations`}
          </span>
        </li>
      ))}
    </ul>
  );
}
