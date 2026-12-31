"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { QuestionsView, type ResearchList } from "@/features/research/QuestionsView";
import { EMPTY_LIST, SAMPLE_CRUMBS, SAMPLE_LIST, SAMPLE_PATHS } from "@/features/research/samples";

const LONG: ResearchList = {
  ...SAMPLE_LIST,
  questions: SAMPLE_LIST.questions.map((item) => ({ ...item, text: LONG_TEXT })),
  decisions: SAMPLE_LIST.decisions.map((item) => ({ ...item, text: LONG_TEXT })),
};

export default function QuestionsPreview() {
  const view = (data: Loaded<ResearchList>) => (
    <QuestionsView
      data={data}
      paths={SAMPLE_PATHS}
      crumbs={SAMPLE_CRUMBS}
      onAddQuestion={() => undefined}
      onAddDecision={() => undefined}
    />
  );
  return (
    <Variants
      variants={{
        Ready: view({ status: "ready", value: SAMPLE_LIST }),
        Empty: view({ status: "ready", value: EMPTY_LIST }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
