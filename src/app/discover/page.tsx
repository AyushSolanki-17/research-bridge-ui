import { Suspense } from "react";
import { SearchView } from "@/features/papers/SearchView";

export default function Page() {
  return (
    <Suspense>
      <SearchView />
    </Suspense>
  );
}
