"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { usePaperSearch } from "../data/queries";
import { SearchView } from "./SearchView";

/** Page: searches papers. The query is in the address, so it can be kept and shared. */
export function SearchPage() {
  const router = useRouter();
  const query = useSearchParams().get("q")?.trim() ?? "";
  const results = usePaperSearch(query);
  return (
    <SearchView
      query={query}
      results={results}
      onSearch={(text) => router.push(`/discover?q=${encodeURIComponent(text)}`)}
    />
  );
}
