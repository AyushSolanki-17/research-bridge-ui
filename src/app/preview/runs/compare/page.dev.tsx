"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { CompareRunsView } from "@/features/runs/CompareRunsView";
import type { CompareData } from "@/features/runs/runs";
import { FORTY_RUNS, FULL_COMPARE, SAMPLE_COMPARE } from "@/features/runs/samples";

export default function ComparePreview() {
  const [last, setLast] = useState("");
  const actions = {
    onChoose: (ids: string[]) => setLast(`Compare ${ids.join(", ")}`),
    onExport: (ids: string[]) => setLast(`Export ${ids.join(", ")}`),
    hrefOf: () => "/preview/runs/run",
    recordHref: "/preview/runs/compare",
  };
  const view = (value: CompareData) => (
    <CompareRunsView data={{ status: "ready", value }} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(FULL_COMPARE),
          "Server today": view(SAMPLE_COMPARE),
          "40 runs": view(FORTY_RUNS),
          Empty: view({ ...SAMPLE_COMPARE, runs: [], chosen: [] }),
          "Long text": view({ ...SAMPLE_COMPARE, title: LONG_TEXT }),
          Loading: <CompareRunsView data={LOADING} {...actions} />,
          Error: <CompareRunsView data={FAILED} {...actions} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
