"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { type DecisionPage, DecisionView } from "@/features/research/DecisionView";
import {
  REPLACED_DECISION,
  SAMPLE_CRUMBS,
  SAMPLE_DECISION,
  SAMPLE_PATHS,
} from "@/features/research/samples";

const LONG: DecisionPage = {
  ...SAMPLE_DECISION,
  decision: {
    ...SAMPLE_DECISION.decision,
    text: LONG_TEXT,
    reason: LONG_TEXT,
    refused: [{ option: LONG_TEXT, why: LONG_TEXT }],
  },
};

export default function DecisionPreview() {
  const view = (data: Loaded<DecisionPage>) => (
    <DecisionView
      data={data}
      paths={SAMPLE_PATHS}
      crumbs={SAMPLE_CRUMBS}
      onReplace={() => undefined}
    />
  );
  return (
    <Variants
      variants={{
        "In force": view({ status: "ready", value: SAMPLE_DECISION }),
        Replaced: view({ status: "ready", value: REPLACED_DECISION }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
