"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { ImportView } from "@/features/imports/ImportView";
import type { ImportPreview, Source } from "@/features/imports/imports";
import { SAMPLE_IMPORT } from "@/features/imports/samples";

const long: ImportPreview = {
  ...SAMPLE_IMPORT,
  items: SAMPLE_IMPORT.items.map((item) => ({ ...item, title: LONG_TEXT, note: LONG_TEXT })),
};

export default function ImportPreviewPage() {
  const [done, setDone] = useState("");
  const [source, setSource] = useState<Source>("github");
  const actions = {
    source,
    cancelHref: "/preview/sprints/flow",
    onSource: setSource,
    onImport: (choices: object) => setDone(JSON.stringify(choices)),
    onFix: (itemId: string) => setDone(`Fix item ${itemId}`),
  };
  const view = (value: ImportPreview) => (
    <ImportView data={{ status: "ready", value }} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_IMPORT),
          Empty: view({
            items: [],
            counts: { new: 0, changed: 0, already_here: 0, duplicate: 0, problem: 0 },
          }),
          "Long text": view(long),
          Loading: <ImportView data={LOADING} {...actions} />,
          Error: <ImportView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
