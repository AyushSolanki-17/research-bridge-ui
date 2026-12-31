"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { type QuestionPage, QuestionView } from "@/features/research/QuestionView";
import {
  ANSWERED_PAGE,
  EMPTY_PAGE,
  OPEN_PAGE,
  SAMPLE_CRUMBS,
  SAMPLE_PATHS,
} from "@/features/research/samples";

const LONG: QuestionPage = {
  ...OPEN_PAGE,
  question: { ...OPEN_PAGE.question, text: LONG_TEXT, scope: LONG_TEXT },
  hypotheses: OPEN_PAGE.hypotheses.map((item) => ({ ...item, text: LONG_TEXT })),
  evidence: OPEN_PAGE.evidence.map((item) => ({ ...item, quote: LONG_TEXT })),
  tickets: OPEN_PAGE.tickets.map((item) => ({ ...item, title: LONG_TEXT })),
};

export default function QuestionPreview() {
  const view = (data: Loaded<QuestionPage>) => (
    <QuestionView
      data={data}
      paths={SAMPLE_PATHS}
      crumbs={SAMPLE_CRUMBS}
      onEdit={() => undefined}
      onAnswer={() => undefined}
      onDrop={() => undefined}
      onAddHypothesis={() => undefined}
      onChangeHypothesis={() => undefined}
    />
  );
  return (
    <Variants
      variants={{
        Open: view({ status: "ready", value: OPEN_PAGE }),
        Answered: view({ status: "ready", value: ANSWERED_PAGE }),
        "Nothing yet": view({ status: "ready", value: EMPTY_PAGE }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
