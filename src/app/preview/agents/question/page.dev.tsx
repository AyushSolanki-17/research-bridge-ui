"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { QuestionView } from "@/features/agents/QuestionView";
import { SAMPLE_PLACES } from "@/features/agents/samples";
import type { QuestionDetail } from "@/features/agents/task";
import { SAMPLE_QUESTION } from "@/features/agents/taskSamples";

const long: QuestionDetail = {
  ...SAMPLE_QUESTION,
  question: { ...SAMPLE_QUESTION.question, text: LONG_TEXT },
  options: [{ id: "long", label: LONG_TEXT, detail: LONG_TEXT }],
};

export default function QuestionPreview() {
  const [answer, setAnswer] = useState("");
  const actions = {
    places: SAMPLE_PLACES,
    onAnswer: (_: string, text: string) => setAnswer(text),
    onTakeBack: () => setAnswer(""),
  };
  const view = (value: QuestionDetail, isAnswered = false) => (
    <QuestionView data={{ status: "ready", value }} isAnswered={isAnswered} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_QUESTION, answer !== ""),
          Answered: view(SAMPLE_QUESTION, true),
          Empty: view({ ...SAMPLE_QUESTION, options: [], tried: [], waits: [], why: [] }),
          "Long text": view(long),
          Loading: <QuestionView data={LOADING} {...actions} />,
          Error: <QuestionView data={FAILED} {...actions} />,
        }}
      />
      {answer && <Note>Answer: {answer}</Note>}
    </>
  );
}
