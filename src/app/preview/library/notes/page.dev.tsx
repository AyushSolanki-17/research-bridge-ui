"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { type PaperPage, PaperView } from "@/features/library/PaperView";
import { SAMPLE_CRUMBS, SAMPLE_PAPER, UNKNOWN_PAPER } from "@/features/library/samples";

const LONG: PaperPage = {
  ...SAMPLE_PAPER,
  paper: { ...SAMPLE_PAPER.paper, title: LONG_TEXT, authors: [LONG_TEXT] },
  notes: SAMPLE_PAPER.notes.map((row) => ({ ...row, note: { ...row.note, text: LONG_TEXT } })),
};

export default function PaperNotesPreview() {
  const view = (data: Loaded<PaperPage>) => (
    <PaperView
      data={data}
      crumbs={SAMPLE_CRUMBS}
      onAddNote={() => undefined}
      onLinkQuestion={() => undefined}
      onRemove={() => undefined}
    />
  );
  return (
    <Variants
      variants={{
        Ready: view({ status: "ready", value: SAMPLE_PAPER }),
        "Missing facts": view({ status: "ready", value: UNKNOWN_PAPER }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
