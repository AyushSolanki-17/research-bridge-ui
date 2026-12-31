/** Made-up records linked to a ticket, for the preview page and tests. */

import type { TicketLinked } from "./TicketRecords";

export const SAMPLE_LINKED: TicketLinked = {
  epic: [{ id: "e1", title: "Windowed attention", href: "/projects/ldm/epics/e1" }],
  notes: [
    {
      id: "n1",
      title: "Table 3 is what I need to repeat.",
      detail: "Tanaka et al., p. 6",
      href: "/projects/ldm/papers/p1",
    },
  ],
  claims: [
    {
      id: "c1",
      title: "Windowed attention halves memory with a loss under one point.",
      href: "/projects/ldm/claims/c1",
    },
  ],
  runs: [
    {
      id: "r7",
      title: "Run 7, window 512",
      detail: "Memory 11.2 GB, was 22.6 GB",
      href: "/projects/ldm/runs/r7",
    },
  ],
  artifacts: [
    {
      id: "a1",
      title: "Memory report, window 512",
      detail: "Report, version 2",
      href: "/projects/ldm/artifacts/a1",
    },
  ],
};
