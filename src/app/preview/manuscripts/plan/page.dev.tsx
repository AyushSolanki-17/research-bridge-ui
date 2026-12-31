"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { type PaperPlan, PaperPlanView } from "@/features/manuscripts/PaperPlanView";
import { EMPTY_PLAN, SAMPLE_CRUMBS, SAMPLE_PLAN } from "@/features/manuscripts/samples";

const LONG: PaperPlan = {
  ...SAMPLE_PLAN,
  manuscript: {
    ...SAMPLE_PLAN.manuscript,
    title: LONG_TEXT,
    venue: LONG_TEXT,
    sections: SAMPLE_PLAN.manuscript.sections.map((item) => ({ ...item, name: LONG_TEXT })),
  },
  needsLook: SAMPLE_PLAN.needsLook.map((item) => ({ ...item, claim: LONG_TEXT })),
};

export default function PaperPlanPreview() {
  const view = (data: Loaded<PaperPlan>) => (
    <PaperPlanView data={data} crumbs={SAMPLE_CRUMBS} onEditSection={() => undefined} />
  );
  return (
    <Variants
      variants={{
        Ready: view({ status: "ready", value: SAMPLE_PLAN }),
        Empty: view({ status: "ready", value: EMPTY_PLAN }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
