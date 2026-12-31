"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { RecordsView } from "@/features/decision-records/RecordsView";
import { NO_RECORD_FILTERS, type RecordRow } from "@/features/decision-records/records";
import { SAMPLE_RECORDS } from "@/features/decision-records/samples";

const places = {
  templates: "/preview/artifacts/templates",
  write: "/preview/decision-records/record",
  research: "/preview/decision-records/list",
  record: () => "/preview/decision-records/record",
};
const long = SAMPLE_RECORDS.map((record) => ({ ...record, title: LONG_TEXT, note: LONG_TEXT }));

export default function RecordsPreview() {
  const [done, setDone] = useState("");
  const [filters, setFilters] = useState(NO_RECORD_FILTERS);
  const actions = { places, filters, onFilter: setFilters };
  const view = (value: RecordRow[]) => (
    <RecordsView data={{ status: "ready", value }} {...actions} />
  );
  void setDone;
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_RECORDS),
          Empty: view([]),
          "Long text": view(long),
          Loading: <RecordsView data={LOADING} {...actions} />,
          Error: <RecordsView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
