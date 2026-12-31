"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Loaded } from "@/core/api/useLoaded";
import { type ClaimPage, ClaimView } from "@/features/claims/ClaimView";
import {
  AGREED_CLAIM,
  EVERY_FLAG_CLAIM,
  SAMPLE_CLAIM,
  SAMPLE_CRUMBS,
  UNPROVED_CLAIM,
} from "@/features/claims/samples";

const LONG: ClaimPage = {
  ...SAMPLE_CLAIM,
  claim: {
    ...SAMPLE_CLAIM.claim,
    text: LONG_TEXT,
    proofs: SAMPLE_CLAIM.claim.proofs.map((proof) => ({
      ...proof,
      value_now: LONG_TEXT,
      ...(proof.quote && { quote: LONG_TEXT }),
    })),
  },
};

export default function ClaimPreview() {
  const view = (data: Loaded<ClaimPage>) => (
    <ClaimView
      data={data}
      crumbs={SAMPLE_CRUMBS}
      onEdit={() => undefined}
      onCheck={() => undefined}
      onMarkOpposing={() => undefined}
      onLinkOpposing={() => undefined}
      onAddLink={() => undefined}
    />
  );
  return (
    <Variants
      variants={{
        "Result changed": view({ status: "ready", value: SAMPLE_CLAIM }),
        Agreed: view({ status: "ready", value: AGREED_CLAIM }),
        "Every flag": view({ status: "ready", value: EVERY_FLAG_CLAIM }),
        "No proof": view({ status: "ready", value: UNPROVED_CLAIM }),
        "Long text": view({ status: "ready", value: LONG }),
        Loading: view(LOADING),
        Error: view(FAILED),
      }}
    />
  );
}
