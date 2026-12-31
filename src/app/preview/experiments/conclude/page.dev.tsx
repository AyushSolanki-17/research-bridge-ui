"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { type ConcludePage, ConcludeView } from "@/features/experiments/ConcludeView";
import { SAMPLE_CONCLUDE, SAMPLE_CRUMBS, SAMPLE_NEXT } from "@/features/experiments/samples";

const LONG: ConcludePage = {
  ...SAMPLE_CONCLUDE,
  experiment: { ...SAMPLE_CONCLUDE.experiment, title: LONG_TEXT },
  hypothesis: { text: LONG_TEXT, state: "untested" },
  results: SAMPLE_CONCLUDE.results.map((item) => ({ ...item, label: LONG_TEXT })),
};

export default function ConcludePreview() {
  const view = (data: Loaded<ConcludePage>) => (
    <ConcludeView
      data={data}
      crumbs={SAMPLE_CRUMBS}
      backHref="/preview/experiments/experiment"
      next={SAMPLE_NEXT}
      onSave={() => undefined}
    />
  );
  return (
    <Variants
      variants={{
        Ready: view({ status: "ready", value: SAMPLE_CONCLUDE }),
        "No runs": view({ status: "ready", value: { ...SAMPLE_CONCLUDE, runs: [], results: [] } }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
