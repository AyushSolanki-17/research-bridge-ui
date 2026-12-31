"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { TimelineData } from "@/features/sprints/data/plan";
import { SAMPLE_TIMELINE } from "@/features/sprints/data/planSamples";
import { TimelineView } from "@/features/sprints/timeline/TimelineView";

const long: TimelineData = {
  warning: LONG_TEXT,
  items: SAMPLE_TIMELINE.items.map((item) => ({ ...item, title: LONG_TEXT, needs: LONG_TEXT })),
};

export default function TimelinePreview() {
  const [done, setDone] = useState("");
  const actions = {
    onAddMilestone: () => setDone("Add a milestone"),
    onSeeOptions: () => setDone("See options"),
  };
  const view = (value: TimelineData) => (
    <TimelineView data={{ status: "ready", value }} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_TIMELINE),
          Empty: view({ items: [], warning: null }),
          "Long text": view(long),
          Loading: <TimelineView data={LOADING} {...actions} />,
          Error: <TimelineView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
