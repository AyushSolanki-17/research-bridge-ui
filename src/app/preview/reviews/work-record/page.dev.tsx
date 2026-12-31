"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { WorkRecord } from "@/features/reviews/reviews";
import { SAMPLE_RECORD, SAMPLE_REVIEW_PLACES } from "@/features/reviews/samples";
import { WorkRecordView } from "@/features/reviews/WorkRecordView";

const long: WorkRecord = {
  ...SAMPLE_RECORD,
  attempts: SAMPLE_RECORD.attempts.map((attempt) => ({
    ...attempt,
    branch: LONG_TEXT,
    summary: LONG_TEXT,
    problems: [LONG_TEXT],
  })),
};

export default function WorkRecordPreview() {
  const [done, setDone] = useState("");
  const actions = { places: SAMPLE_REVIEW_PLACES, onExport: () => setDone("Export asked for") };
  const view = (value: WorkRecord) => (
    <WorkRecordView data={{ status: "ready", value }} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          "Two tries": view(SAMPLE_RECORD),
          Empty: view({ ...SAMPLE_RECORD, attempts: [] }),
          "Long text": view(long),
          Loading: <WorkRecordView data={LOADING} {...actions} />,
          Error: <WorkRecordView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
