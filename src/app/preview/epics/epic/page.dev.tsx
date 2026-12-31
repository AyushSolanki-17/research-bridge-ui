"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { type EpicPage, EpicView } from "@/features/epics/EpicView";
import { BIG_EPIC, EMPTY_EPIC, SAMPLE_CRUMBS, SAMPLE_EPIC } from "@/features/epics/samples";

const LONG: EpicPage = {
  ...SAMPLE_EPIC,
  questions: [{ id: "q1", title: LONG_TEXT, href: "#" }],
  epic: { ...SAMPLE_EPIC.epic, title: LONG_TEXT, goal: LONG_TEXT, stop_when: LONG_TEXT },
};

export default function EpicPreview() {
  const view = (data: Loaded<EpicPage>) => <EpicView data={data} crumbs={SAMPLE_CRUMBS} />;
  return (
    <Variants
      variants={{
        Ready: view({ status: "ready", value: SAMPLE_EPIC }),
        "60 tickets": view({ status: "ready", value: BIG_EPIC }),
        Empty: view({ status: "ready", value: EMPTY_EPIC }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
