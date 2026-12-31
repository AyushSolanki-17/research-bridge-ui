"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { RunFilesView } from "@/features/runs/RunFilesView";
import type { StoredFile } from "@/features/runs/runs";
import { CHANGED_FILES, SAMPLE_FILES } from "@/features/runs/samples";

export default function RunFilesPreview() {
  const [last, setLast] = useState("");
  const actions = {
    onOpen: (file: StoredFile) => setLast(`Open ${file.name}`),
    onDeleteCopies: () => setLast("Delete our copies"),
  };
  const view = (value: StoredFile[]) => (
    <RunFilesView data={{ status: "ready", value }} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(CHANGED_FILES),
          "Server today": view(SAMPLE_FILES),
          Empty: view([]),
          "Long text": view(SAMPLE_FILES.map((file) => ({ ...file, place: LONG_TEXT }))),
          Loading: <RunFilesView data={LOADING} {...actions} />,
          Error: <RunFilesView data={FAILED} {...actions} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
