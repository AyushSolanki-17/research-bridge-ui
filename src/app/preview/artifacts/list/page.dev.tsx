"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { ArtifactsView } from "@/features/artifacts/ArtifactsView";
import { type ArtifactList, NO_FILTERS } from "@/features/artifacts/artifacts";
import { SAMPLE_ARTIFACT_PLACES, SAMPLE_LIST } from "@/features/artifacts/samples";

const long: ArtifactList = {
  ...SAMPLE_LIST,
  artifacts: SAMPLE_LIST.artifacts.map((item) => ({
    ...item,
    name: LONG_TEXT,
    address: LONG_TEXT,
    may_be_outdated: item.may_be_outdated && LONG_TEXT,
  })),
};

export default function ArtifactsPreview() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [done, setDone] = useState("");
  const actions = {
    filters,
    places: SAMPLE_ARTIFACT_PLACES,
    onFilter: setFilters,
    onPage: (offset: number) => setDone(`Page from ${offset}`),
    onStillRight: (id: string) => setDone(`Still right: ${id}`),
  };
  const view = (value: ArtifactList) => (
    <ArtifactsView data={{ status: "ready", value }} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_LIST),
          Empty: view({ ...SAMPLE_LIST, artifacts: [], folders: [], total: 0 }),
          "Long text": view(long),
          Loading: <ArtifactsView data={LOADING} {...actions} />,
          Error: <ArtifactsView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
