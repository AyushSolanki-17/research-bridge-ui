"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { type EpicList, EpicListView } from "@/features/epics/EpicListView";
import { SAMPLE_CRUMBS, SAMPLE_EPICS } from "@/features/epics/samples";

const LONG: EpicList = {
  ...SAMPLE_EPICS,
  rows: SAMPLE_EPICS.rows.map((row) => ({ ...row, epic: { ...row.epic, title: LONG_TEXT } })),
};

export default function EpicListPreview() {
  const view = (data: Loaded<EpicList>) => (
    <EpicListView data={data} crumbs={SAMPLE_CRUMBS.slice(0, 2)} onAdd={() => undefined} />
  );
  return (
    <Variants
      variants={{
        Ready: view({ status: "ready", value: SAMPLE_EPICS }),
        "Turned off": view({ status: "ready", value: { ...SAMPLE_EPICS, usesEpics: false } }),
        Empty: view({ status: "ready", value: { ...SAMPLE_EPICS, rows: [] } }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
