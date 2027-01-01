import { LinkedRecords } from "@/components/records/LinkedRecords";
import { recordAddress } from "@/core/recordAddress";
import type { LinkedKind, TicketLinked, TicketRecord } from "../data/ticket";

/** The list, its heading, the kind of record in it, and the ID that the record's screen takes. */
const KINDS: [LinkedKind, string, string, (record: TicketRecord) => string][] = [
  ["epic", "Epic", "epic", ({ id }) => id],
  ["notes", "Notes", "paper", ({ id, paper_id }) => paper_id ?? id],
  ["claims", "Claims", "claim", ({ id }) => id],
  ["runs", "Runs", "run", ({ id }) => id],
  ["artifacts", "Artifacts", "artifact", ({ id }) => id],
];

export function TicketRecords({ projectId, linked }: { projectId: string; linked: TicketLinked }) {
  const groups = KINDS.map(([name, heading, kind, idOf]) => ({
    kind: heading,
    records: (linked[name] ?? []).map((record) => ({
      id: record.id,
      title: record.title,
      href: recordAddress(projectId, kind, idOf(record)),
      ...(record.detail && { detail: record.detail }),
    })),
  }));
  return <LinkedRecords groups={groups} />;
}
