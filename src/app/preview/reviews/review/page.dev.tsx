"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { ReviewView } from "@/features/reviews/ReviewView";
import type { ReviewData } from "@/features/reviews/reviews";
import {
  CLEAN_REVIEW,
  SAMPLE_REVIEW,
  SAMPLE_REVIEW_PLACES,
  UNCHECKED_REVIEW,
} from "@/features/reviews/samples";

const long: ReviewData = {
  ...SAMPLE_REVIEW,
  goal: LONG_TEXT,
  attempt: {
    ...SAMPLE_REVIEW.attempt,
    summary: LONG_TEXT,
    not_done: [LONG_TEXT],
    files: [{ path: LONG_TEXT, note: LONG_TEXT, added: 1, removed: 1 }],
  },
};

export default function ReviewPreview() {
  const [done, setDone] = useState("");
  const actions = {
    places: SAMPLE_REVIEW_PLACES,
    onReview: (decision: object) => setDone(JSON.stringify(decision)),
  };
  const view = (value: ReviewData) => <ReviewView data={{ status: "ready", value }} {...actions} />;
  return (
    <>
      <Variants
        variants={{
          "A failed check": view(SAMPLE_REVIEW),
          "All passed": view(CLEAN_REVIEW),
          "No checks": view(UNCHECKED_REVIEW),
          "Long text": view(long),
          Loading: <ReviewView data={LOADING} {...actions} />,
          Error: <ReviewView data={FAILED} {...actions} />,
        }}
      />
      {done && <Note>Decided: {done}</Note>}
    </>
  );
}
