"use client";

import { LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { SAMPLE_LINKED } from "@/features/tickets/data/samples";
import { TicketRecords } from "@/features/tickets/ticket/TicketRecords";

export default function TicketRecordsPreview() {
  return (
    <Variants
      variants={{
        Ready: <TicketRecords projectId="ldm" linked={SAMPLE_LINKED} />,
        "No links": <TicketRecords projectId="ldm" linked={{}} />,
        "Long text": (
          <TicketRecords projectId="ldm" linked={{ claims: [{ id: "c", title: LONG_TEXT }] }} />
        ),
      }}
    />
  );
}
