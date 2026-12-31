import { LinkedRecords, type RecordGroup } from "@/components/ui/LinkedRecords";

/** What else belongs to a ticket. */
export type TicketLinked = Partial<
  Record<"epic" | "notes" | "claims" | "runs" | "artifacts", RecordGroup["records"]>
>;

const KINDS: [keyof TicketLinked, string][] = [
  ["epic", "Epic"],
  ["notes", "Notes"],
  ["claims", "Claims"],
  ["runs", "Runs"],
  ["artifacts", "Artifacts"],
];

export function TicketRecords({ linked }: { linked: TicketLinked }) {
  const groups = KINDS.map(([name, kind]) => ({ kind, records: linked[name] ?? [] }));
  return <LinkedRecords groups={groups} />;
}
