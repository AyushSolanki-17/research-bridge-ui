"use client";

import { useState } from "react";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { Note } from "@/components/ui/Messages";
import { RunView } from "@/features/runs/RunView";
import type { RunPageData } from "@/features/runs/runs";
import {
  CORRECTED_PAGE,
  FULL_PAGE,
  NO_NEWS_PAGE,
  RUNNING_PAGE,
  SAMPLE_PAGE,
  SAMPLE_RUN,
  WITHOUT_EXPERIMENT_PAGE,
  WITHOUT_TICKET_PAGE,
} from "@/features/runs/samples";

const HERE = "/preview/runs/run";

const LONG: RunPageData = {
  ...SAMPLE_PAGE,
  run: {
    ...SAMPLE_RUN,
    experiment: { id: "e", title: LONG_TEXT, href: HERE },
    computer: LONG_TEXT,
    files: [{ name: LONG_TEXT, size: 1, sha256: "00000000", place: LONG_TEXT }],
  },
  claims: SAMPLE_PAGE.claims.map((claim) => ({ ...claim, title: LONG_TEXT })),
  events: [{ number: 1, kind: "step", at: "2027-01-18T09:12:00Z", text: LONG_TEXT }],
};

export default function RunPreview() {
  const [last, setLast] = useState("");
  const links = {
    repeat: HERE,
    files: "/preview/runs/files",
    flaggedClaims: HERE,
    steps: { decision: HERE, plan: HERE },
  };
  const withExperiment = { ...links, conclude: HERE };
  const actions = {
    onCorrect: (correction: object) => setLast(JSON.stringify(correction)),
    onInvalidate: (reason: string) => setLast(`Not valid: ${reason}`),
  };
  const view = (value: RunPageData) => (
    <RunView
      data={{ status: "ready", value }}
      links={value.run.experiment ? withExperiment : links}
      {...actions}
    />
  );
  return (
    <>
      <Variants
        variants={{
          Finished: view(FULL_PAGE),
          "Server today": view(SAMPLE_PAGE),
          Corrected: view(CORRECTED_PAGE),
          Running: view(RUNNING_PAGE),
          "No news": view(NO_NEWS_PAGE),
          Failed: view({ ...SAMPLE_PAGE, run: { ...SAMPLE_RUN, state: "failed" } }),
          "Not valid": view({ ...SAMPLE_PAGE, run: { ...SAMPLE_RUN, state: "not_valid" } }),
          "No ticket": view(WITHOUT_TICKET_PAGE),
          "No experiment": view(WITHOUT_EXPERIMENT_PAGE),
          "Long text": view(LONG),
          Loading: <RunView data={LOADING} links={links} {...actions} />,
          Error: <RunView data={FAILED} links={links} {...actions} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
