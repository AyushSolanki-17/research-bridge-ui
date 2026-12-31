"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { AddArtifactView } from "@/features/artifacts/AddArtifactView";
import type { AddData, Refusal } from "@/features/artifacts/add";
import { SAMPLE_ADD, SAMPLE_REFUSAL } from "@/features/artifacts/samples";

const long: AddData = {
  tickets: [{ id: "long", label: LONG_TEXT }],
  repositories: [LONG_TEXT],
  found: [{ path: LONG_TEXT, detail: LONG_TEXT }],
};

export default function AddPreview() {
  const [done, setDone] = useState("");
  const actions = {
    listHref: "/preview/artifacts/list",
    onAdd: (artifact: { way: string }) => setDone(`Added: ${artifact.way}`),
    onLook: (repository: string, path: string) => setDone(`Look in ${repository}/${path}`),
  };
  const view = (value: AddData, refusal?: Refusal) => (
    <AddArtifactView data={{ status: "ready", value }} refusal={refusal} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_ADD),
          "A key was found": view(SAMPLE_ADD, SAMPLE_REFUSAL),
          Empty: view({ tickets: [], repositories: [], found: [] }),
          "Long text": view(long),
          Loading: <AddArtifactView data={LOADING} {...actions} />,
          Error: <AddArtifactView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
