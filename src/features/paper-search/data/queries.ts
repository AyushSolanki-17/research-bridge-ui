/** Every read of papers from the paper source, for the pages. */

import { useLoadedQuery } from "@/core/api/loaded";
import { fetchCitations, fetchPaper, fetchReferences, searchPapers } from "./api";

/**
 * Each request spends some of the paper source's daily allowance. So a loaded answer is used again,
 * and returning to the window does not load it once more.
 */
const SPARING = { staleTime: Number.POSITIVE_INFINITY } as const;

export function usePaperSearch(query: string) {
  return useLoadedQuery({
    ...SPARING,
    queryKey: ["papers", "search", query],
    queryFn: ({ signal }) => searchPapers(query, signal),
    enabled: query !== "",
  });
}

export function usePaper(paperId: string) {
  return useLoadedQuery({
    ...SPARING,
    queryKey: ["papers", paperId, "record"],
    queryFn: ({ signal }) => fetchPaper(paperId, signal),
  });
}

export function useReferences(paperId: string) {
  return useLoadedQuery({
    ...SPARING,
    queryKey: ["papers", paperId, "references"],
    queryFn: ({ signal }) => fetchReferences(paperId, signal),
  });
}

/** Loads only once the person asks to see who cites the paper. */
export function useCitations(paperId: string, page: number, isWanted: boolean) {
  return useLoadedQuery({
    ...SPARING,
    queryKey: ["papers", paperId, "citations", page],
    queryFn: ({ signal }) => fetchCitations(paperId, page, signal),
    enabled: isWanted,
  });
}
