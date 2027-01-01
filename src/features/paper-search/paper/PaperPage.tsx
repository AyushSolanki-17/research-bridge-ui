"use client";

import { useState } from "react";
import { useCitations, usePaper, useReferences } from "../data/queries";
import { AddToProjectSection } from "./AddToProjectSection";
import type { Direction } from "./LinkedPapers";
import { PaperView } from "./PaperView";

/** Page: one paper, and the papers it is linked to. */
export function PaperPage({ paperId }: { paperId: string }) {
  const [direction, setDirection] = useState<Direction>("references");
  const [citationPage, setCitationPage] = useState(1);
  const paper = usePaper(paperId);
  // Asked for here, so it loads at the same time as the paper and not after it.
  const references = useReferences(paperId);
  const citations = useCitations(paperId, citationPage, direction === "citations");
  return (
    <PaperView
      data={paper}
      asideExtra={(item) => <AddToProjectSection doi={item.doi} />}
      linked={{
        references,
        citations,
        citationPage,
        direction,
        onDirection: setDirection,
        onCitationPage: setCitationPage,
      }}
    />
  );
}
