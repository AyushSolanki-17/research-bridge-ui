"use client";

import { LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { SAMPLE_LINKED } from "@/features/tickets/samples";
import { TicketRecords } from "@/features/tickets/TicketRecords";

export default function TicketRecordsPreview() {
  return (
    <Variants
      variants={{
        Ready: <TicketRecords linked={SAMPLE_LINKED} />,
        "No links": <TicketRecords linked={{}} />,
        "Long text": (
          <TicketRecords linked={{ claims: [{ id: "c", title: LONG_TEXT, href: "#" }] }} />
        ),
      }}
    />
  );
}
