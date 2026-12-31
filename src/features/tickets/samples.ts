/** Made-up records linked to a ticket, for the preview page and tests. */

import type { TicketLinked } from "./ticket";

export const SAMPLE_LINKED: TicketLinked = {
  epic: [{ id: "e1", title: "Windowed attention" }],
  notes: [
    {
      id: "n1",
      title: "Table 3 is what I need to repeat.",
      detail: "Tanaka et al., p. 6",
      paper_id: "p1",
    },
  ],
  claims: [
    {
      id: "c1",
      title: "Windowed attention halves memory with a loss under one point.",
    },
  ],
  runs: [
    {
      id: "r7",
      title: "Run 7, window 512",
      detail: "Memory 11.2 GB, was 22.6 GB",
    },
  ],
  artifacts: [
    {
      id: "a1",
      title: "Memory report, window 512",
      detail: "Report, version 2",
    },
  ],
};
