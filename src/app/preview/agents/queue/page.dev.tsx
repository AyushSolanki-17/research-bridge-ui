"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { QueueData } from "@/features/agents/agents";
import { QueueView } from "@/features/agents/QueueView";
import { EMPTY_QUEUE, SAMPLE_PLACES, SAMPLE_QUEUE, THIRTY_TASKS } from "@/features/agents/samples";

const long: QueueData = {
  ...SAMPLE_QUEUE,
  tasks: SAMPLE_QUEUE.tasks.map((task) => ({
    ...task,
    ticket: { ...task.ticket, title: LONG_TEXT },
    last_word: LONG_TEXT,
    questions: task.questions.map((question) => ({ ...question, text: LONG_TEXT })),
  })),
};

export default function QueuePreview() {
  const [done, setDone] = useState("");
  const view = (data: QueueData) => (
    <QueueView
      data={{ status: "ready", value: data }}
      places={SAMPLE_PLACES}
      onQueueAgain={(id) => setDone(`Queued again: ${id}`)}
      onMakeWait={(id) => setDone(`Made to wait: ${id}`)}
      onIgnore={(id) => setDone(`Ignored: ${id}`)}
    />
  );
  const nothing = () => setDone("");
  const actions = { onQueueAgain: nothing, onMakeWait: nothing, onIgnore: nothing };
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_QUEUE),
          Empty: view(EMPTY_QUEUE),
          "30 tasks": view(THIRTY_TASKS),
          "Long text": view(long),
          Loading: <QueueView data={LOADING} places={SAMPLE_PLACES} {...actions} />,
          Error: <QueueView data={FAILED} places={SAMPLE_PLACES} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
