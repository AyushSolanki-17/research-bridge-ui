import { Suspense } from "react";
import { SearchPage } from "@/features/paper-search/search/SearchPage";

export default function Page() {
  return (
    <Suspense>
      <SearchPage />
    </Suspense>
  );
}
