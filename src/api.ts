import { useEffect, useState } from "react";

/** A paper as shown in lists. */
export type PaperSummary = {
  id: string;
  title: string | null;
  year: number | null;
  authors: string[];
  venue: string | null;
  cited_by_count: number | null;
  retracted: boolean | null;
  doi: string | null;
  source_url: string;
};

export type Paper = PaperSummary & {
  abstract: string | null;
  open_url: string | null;
  reference_ids: string[];
  fetched_at: string;
};

export type PaperPage = { total: number; papers: PaperSummary[] };

type State<T> = { data?: T; error?: string };

/** Load JSON from the API. Leaving the page or changing the URL cancels the request. */
export function useApi<T>(url: string | null): State<T> {
  const [state, setState] = useState<State<T> & { url?: string | null }>({});
  useEffect(() => {
    if (!url) return;
    const abort = new AbortController();
    fetch(url, { signal: abort.signal })
      .then(async (response) => {
        const body = await response.json().catch(() => null);
        if (response.ok) setState({ url, data: body });
        else {
          const detail = body?.detail;
          setState({
            url,
            error: typeof detail === "string" ? detail : "Something went wrong. Try again.",
          });
        }
      })
      .catch(() => {
        if (!abort.signal.aborted)
          setState({ url, error: "The server cannot be reached. Try again." });
      });
    return () => abort.abort();
  }, [url]);
  // Never show the previous page's answer while the next one loads.
  return state.url === url ? state : {};
}
