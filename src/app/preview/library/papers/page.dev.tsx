"use client";

import type { Loaded } from "@/core/api/loaded";
import { PaperListView, type PaperRow } from "@/features/library/PaperListView";
import { SAMPLE_CRUMBS, SAMPLE_PAPERS } from "@/features/library/samples";
import { FAILED, LOADING, LONG_TEXT } from "@/shell/preview/states";
import { Variants } from "@/shell/preview/Variants";

const LONG: PaperRow[] = SAMPLE_PAPERS.map((row) => ({
  ...row,
  paper: { ...row.paper, title: LONG_TEXT, venue: LONG_TEXT },
}));

export default function PaperListPreview() {
  const view = (data: Loaded<PaperRow[]>) => (
    <PaperListView data={data} crumbs={SAMPLE_CRUMBS.slice(0, 2)} onAdd={() => undefined} />
  );
  return (
    <Variants
      variants={{
        Ready: view({ status: "ready", value: SAMPLE_PAPERS }),
        Empty: view({ status: "ready", value: [] }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
