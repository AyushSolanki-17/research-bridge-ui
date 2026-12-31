"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { handOutSteps } from "@/features/agents/agents";
import { SAMPLE_PLACES } from "@/features/agents/samples";
import { CodeView } from "@/features/code/CodeView";
import type { CodeData } from "@/features/code/code";
import { SAMPLE_CODE, STALE_CODE } from "@/features/code/samples";

const steps = handOutSteps({
  ...SAMPLE_PLACES,
  sprint: "/preview/sprints/flow",
  review: "/preview/reviews/review",
  code: "/preview/code/pulls",
});

const long: CodeData = {
  ...SAMPLE_CODE,
  pulls: SAMPLE_CODE.pulls.map((pull) => ({ ...pull, title: LONG_TEXT, branch: LONG_TEXT })),
  commits: SAMPLE_CODE.commits.map((commit) => ({ ...commit, message: LONG_TEXT })),
};

export default function CodePreview() {
  const [done, setDone] = useState("");
  const actions = {
    steps,
    onRefresh: () => setDone("Update asked for"),
    onConnect: () => setDone("Connect asked for"),
  };
  const view = (value: CodeData) => <CodeView data={{ status: "ready", value }} {...actions} />;
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_CODE),
          "GitHub not answering": view(STALE_CODE),
          Empty: view({
            pulls: [],
            repositories: [],
            commits: [],
            answered_at: null,
            is_stale: false,
          }),
          "Long text": view(long),
          Loading: <CodeView data={LOADING} {...actions} />,
          Error: <CodeView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
