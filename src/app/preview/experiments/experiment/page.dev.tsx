"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { type ExperimentPage, ExperimentView } from "@/features/experiments/ExperimentView";
import {
  FAILED_PAGE,
  ONE_RUN_PAGE,
  PLANNED_PAGE,
  RUNNING_PAGE,
  SAMPLE_CRUMBS,
  THREE_RUN_PAGE,
} from "@/features/experiments/samples";

const LONG: ExperimentPage = {
  ...RUNNING_PAGE,
  experiment: {
    ...RUNNING_PAGE.experiment,
    title: LONG_TEXT,
    method: LONG_TEXT,
    settings: LONG_TEXT,
  },
  reasons: [{ title: LONG_TEXT, href: "/long" }],
};

export default function ExperimentPreview() {
  const view = (data: Loaded<ExperimentPage>) => (
    <ExperimentView
      data={data}
      crumbs={SAMPLE_CRUMBS}
      runHref={(run) => `/projects/ldm/runs/${run.id}`}
      concludeHref="/preview/experiments/conclude"
      recordRunHref="/projects/ldm/runs/new"
      compareHref="/projects/ldm/runs/compare"
      onAddLink={() => undefined}
    />
  );
  return (
    <Variants
      variants={{
        Planned: view({ status: "ready", value: PLANNED_PAGE }),
        Running: view({ status: "ready", value: RUNNING_PAGE }),
        Failed: view({ status: "ready", value: FAILED_PAGE }),
        "One run": view({ status: "ready", value: ONE_RUN_PAGE }),
        "Three runs": view({ status: "ready", value: THREE_RUN_PAGE }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
