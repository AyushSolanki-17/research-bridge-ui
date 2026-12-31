"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Finishing } from "@/features/sprints/data/plan";
import { SAMPLE_FINISHING } from "@/features/sprints/data/planSamples";
import { FinishSprintView } from "@/features/sprints/sprint/FinishSprintView";

const long: Finishing = {
  ...SAMPLE_FINISHING,
  sprint: {
    ...SAMPLE_FINISHING.sprint,
    title: LONG_TEXT,
    tickets: SAMPLE_FINISHING.sprint.tickets.map((ticket) => ({ ...ticket, title: LONG_TEXT })),
  },
};

export default function FinishSprintPreview() {
  const [done, setDone] = useState("");
  const actions = {
    backHref: "/preview/sprints/sprint",
    onFinish: (_: string, moves: object) => setDone(JSON.stringify(moves)),
  };
  const view = (value: Finishing) => (
    <FinishSprintView data={{ status: "ready", value }} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          "3 unfinished": view(SAMPLE_FINISHING),
          "An agent is working": view({
            ...SAMPLE_FINISHING,
            sprint: { ...SAMPLE_FINISHING.sprint, is_agent_working: true },
          }),
          Empty: view({
            ...SAMPLE_FINISHING,
            sprint: { ...SAMPLE_FINISHING.sprint, tickets: [] },
            after: [],
          }),
          "Long text": view(long),
          Loading: <FinishSprintView data={LOADING} {...actions} />,
          Error: <FinishSprintView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
