"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { type ClaimList, ClaimListView } from "@/features/claims/ClaimListView";
import { EVERY_FLAG_CLAIMS, SAMPLE_CLAIMS, SAMPLE_CRUMBS } from "@/features/claims/samples";

const LONG: ClaimList = {
  ...SAMPLE_CLAIMS,
  rows: SAMPLE_CLAIMS.rows.map((row) => ({
    ...row,
    claim: { ...row.claim, text: LONG_TEXT },
  })),
};

export default function ClaimListPreview() {
  const view = (data: Loaded<ClaimList>) => (
    <ClaimListView data={data} crumbs={SAMPLE_CRUMBS.slice(0, 2)} onAdd={() => undefined} />
  );
  return (
    <Variants
      variants={{
        Ready: view({ status: "ready", value: SAMPLE_CLAIMS }),
        "Every flag": view({ status: "ready", value: EVERY_FLAG_CLAIMS }),
        Empty: view({ status: "ready", value: { ...SAMPLE_CLAIMS, rows: [] } }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
