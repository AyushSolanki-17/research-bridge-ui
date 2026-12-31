"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { ActivityView } from "@/features/agents/ActivityView";
import { type ActivityData, NO_FILTERS } from "@/features/agents/activity";
import { SAMPLE_ACTIVITY, SAMPLE_PLACES } from "@/features/agents/samples";

const long: ActivityData = {
  ...SAMPLE_ACTIVITY,
  entries: SAMPLE_ACTIVITY.entries.map((entry) => ({
    ...entry,
    action: LONG_TEXT,
    target: { ...entry.target, label: LONG_TEXT },
  })),
};

export default function ActivityPreview() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [done, setDone] = useState("");
  const actions = {
    onFilter: setFilters,
    onPage: (offset: number) => setDone(`Page from ${offset}`),
    onExport: () => setDone("Export asked for"),
  };
  const view = (data: ActivityData) => (
    <ActivityView
      data={{ status: "ready", value: data }}
      filters={filters}
      places={SAMPLE_PLACES}
      {...actions}
    />
  );
  const state = { filters, places: SAMPLE_PLACES, ...actions };
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_ACTIVITY),
          Empty: view({ ...SAMPLE_ACTIVITY, entries: [], total: 0 }),
          "Long text": view(long),
          Loading: <ActivityView data={LOADING} {...state} />,
          Error: <ActivityView data={FAILED} {...state} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
