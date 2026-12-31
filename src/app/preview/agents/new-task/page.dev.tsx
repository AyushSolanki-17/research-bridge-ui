"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { NewTaskView } from "@/features/agents/NewTaskView";
import type { NewTaskData } from "@/features/agents/newTask";
import { SAMPLE_NEW_TASK, SAMPLE_PLACES } from "@/features/agents/samples";

const long: NewTaskData = {
  ...SAMPLE_NEW_TASK,
  choices: SAMPLE_NEW_TASK.choices.map((choice) => ({
    ...choice,
    label: LONG_TEXT,
    goal: LONG_TEXT,
    attachments: choice.attachments.map((item) => ({ ...item, label: LONG_TEXT })),
  })),
};

export default function NewTaskPreview() {
  const [queued, setQueued] = useState("");
  const view = (data: NewTaskData) => (
    <NewTaskView
      data={{ status: "ready", value: data }}
      places={SAMPLE_PLACES}
      onQueue={(task) => setQueued(JSON.stringify(task))}
    />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_NEW_TASK),
          Empty: view({ choices: [], repositories: [], agents: [] }),
          "Long text": view(long),
          Loading: (
            <NewTaskView data={LOADING} places={SAMPLE_PLACES} onQueue={() => setQueued("")} />
          ),
          Error: <NewTaskView data={FAILED} places={SAMPLE_PLACES} onQueue={() => setQueued("")} />,
        }}
      />
      {queued && <Note>Queued: {queued}</Note>}
    </>
  );
}
