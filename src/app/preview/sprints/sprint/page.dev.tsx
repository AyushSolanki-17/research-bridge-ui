"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { handOutSteps } from "@/features/agents/agents";
import { SAMPLE_PLACES } from "@/features/agents/samples";
import type { SprintDetail } from "@/features/sprints/data/plan";
import { SAMPLE_SPRINT } from "@/features/sprints/data/planSamples";
import { SprintDetailView } from "@/features/sprints/sprint/SprintDetailView";

const steps = handOutSteps({
  ...SAMPLE_PLACES,
  sprint: "/preview/sprints/flow",
  review: "/preview/reviews/review",
  code: "/preview/code/pulls",
});

const long: SprintDetail = {
  ...SAMPLE_SPRINT,
  title: LONG_TEXT,
  goal: LONG_TEXT,
  tickets: SAMPLE_SPRINT.tickets.map((ticket) => ({ ...ticket, title: LONG_TEXT })),
  parts: [{ name: "Model", branch: LONG_TEXT }],
};

export default function SprintPreview() {
  const [done, setDone] = useState("");
  const actions = {
    steps,
    agentHref: "/preview/agents/new-task",
    finishHref: "/preview/sprints/finish",
  };
  const view = (value: SprintDetail) => (
    <SprintDetailView data={{ status: "ready", value }} {...actions} />
  );
  void setDone;
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_SPRINT),
          Empty: view({
            ...SAMPLE_SPRINT,
            dates: "planned",
            start: null,
            end: null,
            epic: null,
            tickets: [],
            parts: [],
            pulls: [],
          }),
          "Long text": view(long),
          Loading: <SprintDetailView data={LOADING} {...actions} />,
          Error: <SprintDetailView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
