"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { ExperimentListView, type ExperimentRow } from "@/features/experiments/ExperimentListView";
import { SAMPLE_CRUMBS, SAMPLE_ROWS } from "@/features/experiments/samples";

const LONG: ExperimentRow[] = SAMPLE_ROWS.map((row) => ({
  ...row,
  experiment: { ...row.experiment, title: LONG_TEXT },
}));

export default function ExperimentListPreview() {
  const view = (data: Loaded<ExperimentRow[]>) => (
    <ExperimentListView
      data={data}
      crumbs={SAMPLE_CRUMBS.slice(0, 2)}
      planHref="/projects/ldm/experiments/new"
      proposalsHref="/projects/ldm/proposals"
    />
  );
  return (
    <Variants
      variants={{
        Ready: view({ status: "ready", value: SAMPLE_ROWS }),
        Empty: view({ status: "ready", value: [] }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
