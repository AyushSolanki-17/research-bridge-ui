"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { SAMPLE_TEMPLATES } from "@/features/artifacts/samples";
import { TemplatesView } from "@/features/artifacts/TemplatesView";
import type { TemplatesData } from "@/features/artifacts/templates";

const long: TemplatesData = {
  templates: SAMPLE_TEMPLATES.templates.map((item) => ({
    ...item,
    name: LONG_TEXT,
    must_have: [LONG_TEXT],
    text: LONG_TEXT,
  })),
  guidelines: SAMPLE_TEMPLATES.guidelines.map((item) => ({ ...item, text: LONG_TEXT })),
};

export default function TemplatesPreview() {
  const [done, setDone] = useState("");
  const actions = {
    addHref: "/preview/artifacts/add",
    agentsHref: "/preview/agents/connections",
    onBringIn: () => setDone("Bring in templates"),
    onNewTemplate: () => setDone("New template"),
    onEditTemplate: (id: string) => setDone(`Edit ${id}`),
    onNewGuideline: () => setDone("New guideline"),
    onEditGuideline: (id: string) => setDone(`Edit ${id}`),
  };
  const view = (value: TemplatesData) => (
    <TemplatesView data={{ status: "ready", value }} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_TEMPLATES),
          Empty: view({ templates: [], guidelines: [] }),
          "Long text": view(long),
          Loading: <TemplatesView data={LOADING} {...actions} />,
          Error: <TemplatesView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
