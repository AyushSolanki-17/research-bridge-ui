import { useSearchParams } from "react-router";
import { type PaperPage, useApi } from "./api";
import { PaperList } from "./PaperList";

export function SearchPage() {
  const [params] = useSearchParams();
  const query = params.get("q")?.trim() ?? "";
  const { data, error } = useApi<PaperPage>(
    query ? `/api/search?q=${encodeURIComponent(query)}` : null,
  );

  if (!query)
    return (
      <section className="empty">
        <h1>Find a paper and follow its citations</h1>
        <p>Search by title, topic or DOI. Open a paper to see what it cites and who cites it.</p>
      </section>
    );
  if (error)
    return (
      <p className="error" role="alert">
        {error}
      </p>
    );
  if (!data) return <p role="status">Searching…</p>;
  if (!data.papers.length)
    return <p>No papers found for “{query}”. Try fewer or different words.</p>;
  return (
    <>
      <h1 className="small">Results for “{query}”</h1>
      <p className="note">
        {data.total > data.papers.length
          ? `Best ${data.papers.length} of ${data.total.toLocaleString()} matches in OpenAlex`
          : `${data.total} found in OpenAlex`}
      </p>
      <PaperList papers={data.papers} />
    </>
  );
}
