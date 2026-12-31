import { Suspense } from "react";
import { SearchView } from "@/features/paper-search/search/SearchView";

export default function Page() {
  return (
    <Suspense>
      <SearchView />
    </Suspense>
  );
}
