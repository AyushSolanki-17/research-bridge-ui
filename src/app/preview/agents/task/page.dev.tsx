"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { SAMPLE_PLACES } from "@/features/agents/samples";
import { TaskView } from "@/features/agents/TaskView";
import type { TaskDetail } from "@/features/agents/task";
import { SAMPLE_TASK } from "@/features/agents/taskSamples";

const places = { ...SAMPLE_PLACES, review: "/preview/reviews/review" };

const long: TaskDetail = {
  ...SAMPLE_TASK,
  goal: LONG_TEXT,
  task: { ...SAMPLE_TASK.task, ticket: { ...SAMPLE_TASK.task.ticket, title: LONG_TEXT } },
  progress: SAMPLE_TASK.progress.map((item) => ({ ...item, text: LONG_TEXT })),
  attachments: [{ id: "long", label: LONG_TEXT, href: "/preview/agents/task" }],
};

export default function TaskPreview() {
  const [done, setDone] = useState("");
  const actions = {
    places,
    onTakeBack: (id: string) => setDone(`Taken back: ${id}`),
    onMessage: (id: string, text: string) => setDone(`Message for ${id}: ${text}`),
  };
  const view = (value: TaskDetail) => <TaskView data={{ status: "ready", value }} {...actions} />;
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_TASK),
          Empty: view({ ...SAMPLE_TASK, progress: [], seen: [], attachments: [] }),
          "Long text": view(long),
          Loading: <TaskView data={LOADING} {...actions} />,
          Error: <TaskView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
