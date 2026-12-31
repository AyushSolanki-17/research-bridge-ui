"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { RecordView } from "@/features/decision-records/RecordView";
import type { DecisionRecord } from "@/features/decision-records/records";
import { PROPOSED_RECORD, REPLACED_RECORD } from "@/features/decision-records/samples";

const long: DecisionRecord = {
  ...PROPOSED_RECORD,
  title: LONG_TEXT,
  problem: LONG_TEXT,
  path: LONG_TEXT,
  options: [{ name: LONG_TEXT, good: LONG_TEXT, bad: LONG_TEXT, is_chosen: true }],
};

export default function RecordPreview() {
  const [done, setDone] = useState("");
  const actions = {
    listHref: "/preview/decision-records/list",
    onAccept: (id: string) => setDone(`Accepted ${id}`),
    onSendBack: (id: string, comment: string) => setDone(`Sent back ${id}: ${comment}`),
    onReplace: (id: string) => setDone(`Replace ${id}`),
  };
  const view = (value: DecisionRecord) => (
    <RecordView key={value.title} data={{ status: "ready", value }} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Proposed: view(PROPOSED_RECORD),
          "No right to write": view({ ...PROPOSED_RECORD, can_write: false }),
          Accepted: view({ ...PROPOSED_RECORD, state: "accepted" }),
          Replaced: view(REPLACED_RECORD),
          Empty: view({ ...PROPOSED_RECORD, options: [], follows: [], why: [], ticket: null }),
          "Long text": view(long),
          Loading: <RecordView data={LOADING} {...actions} />,
          Error: <RecordView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
