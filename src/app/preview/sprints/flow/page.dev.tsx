"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { handOutSteps } from "@/features/agents/agents";
import { SAMPLE_PLACES } from "@/features/agents/samples";
import type { PlanSprint } from "@/features/sprints/data/plan";
import { SAMPLE_FLOW } from "@/features/sprints/data/planSamples";
import { SprintFlowView } from "@/features/sprints/timeline/SprintFlowView";

const steps = handOutSteps({
  ...SAMPLE_PLACES,
  sprint: "/preview/sprints/flow",
  review: "/preview/reviews/review",
  code: "/preview/code/pulls",
});

const long = SAMPLE_FLOW.map((sprint) => ({ ...sprint, title: LONG_TEXT, detail: LONG_TEXT }));

export default function SprintFlowPreview() {
  const [done, setDone] = useState("");
  const actions = {
    steps,
    timelineHref: "/preview/sprints/timeline",
    agentHref: "/preview/agents/new-task",
    onNew: () => setDone("New sprint"),
  };
  const view = (value: PlanSprint[]) => (
    <SprintFlowView data={{ status: "ready", value }} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_FLOW),
          Empty: view([]),
          "Long text": view(long),
          Loading: <SprintFlowView data={LOADING} {...actions} />,
          Error: <SprintFlowView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
