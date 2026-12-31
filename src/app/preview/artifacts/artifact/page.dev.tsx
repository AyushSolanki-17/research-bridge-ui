"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { ArtifactView } from "@/features/artifacts/ArtifactView";
import type { ArtifactDetail } from "@/features/artifacts/artifacts";
import {
  LINK_DETAIL,
  MISSING_DETAIL,
  SAMPLE_ARTIFACT_PLACES,
  SAMPLE_DETAIL,
} from "@/features/artifacts/samples";

const long: ArtifactDetail = {
  ...MISSING_DETAIL,
  artifact: { ...MISSING_DETAIL.artifact, name: LONG_TEXT, missing_parts: [LONG_TEXT] },
  content: { type: "text", text: LONG_TEXT },
};

export default function ArtifactPreview() {
  const [done, setDone] = useState("");
  const [compared, setCompared] = useState<number>();
  const comparison =
    compared === undefined
      ? undefined
      : { version: compared, before: "Window 512: 11.9 GB", after: "Window 512: 11.2 GB" };
  const actions = {
    places: {
      ...SAMPLE_ARTIFACT_PLACES,
      ideas: "/preview/artifacts/list",
      claim: "/preview/artifacts/list",
    },
    onDownload: (id: string) => setDone(`Download ${id}`),
    onSaveToGithub: (id: string) => setDone(`Save ${id} to GitHub`),
    onAccept: (id: string) => setDone(`Accepted ${id}`),
    onRefuse: (id: string) => setDone(`Refused ${id}`),
    onStillRight: (id: string) => setDone(`Still right: ${id}`),
    onCompare: (_: string, version: number) => setCompared(version),
    onReaders: (_: string, readers: object) => setDone(JSON.stringify(readers)),
  };
  const view = (value: ArtifactDetail) => (
    <ArtifactView data={{ status: "ready", value }} comparison={comparison} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          "Two versions": view(SAMPLE_DETAIL),
          "Missing part": view(MISSING_DETAIL),
          "A link only": view(LINK_DETAIL),
          "Long text": view(long),
          Loading: <ArtifactView data={LOADING} {...actions} />,
          Error: <ArtifactView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
