import { LinkedRecords } from "@/components/records/LinkedRecords";
import type { LinkedKind, TicketLinked, TicketRecord } from "../data/ticket";

const KINDS: [LinkedKind, string, (record: TicketRecord) => string][] = [
  ["epic", "Epic", ({ id }) => `epics/${id}`],
  ["notes", "Notes", ({ id, paper_id }) => `papers/${paper_id ?? id}`],
  ["claims", "Claims", ({ id }) => `claims/${id}`],
  ["runs", "Runs", ({ id }) => `runs/${id}`],
  ["artifacts", "Artifacts", ({ id }) => `artifacts/${id}`],
];

export function TicketRecords({ projectId, linked }: { projectId: string; linked: TicketLinked }) {
  const groups = KINDS.map(([name, kind, path]) => ({
    kind,
    records: (linked[name] ?? []).map((record) => ({
      id: record.id,
      title: record.title,
      href: `/projects/${projectId}/${path(record)}`,
      ...(record.detail && { detail: record.detail }),
    })),
  }));
  return <LinkedRecords groups={groups} />;
}
