import Link from "next/link";
import { KeyFacts } from "@/components/data/Rows";
import { Section } from "@/components/layout/Page";
import type { DecisionRecord, Ref } from "./records";

const link = (ref: Ref) => <Link href={ref.href}>{ref.label}</Link>;

export function RecordSide({ record }: { record: DecisionRecord }) {
  const facts = [
    { name: "Repository", value: <code>{record.repository}</code> },
    { name: "File", value: <code>{record.path}</code> },
    ...(record.pull_request ? [{ name: "Pull request", value: link(record.pull_request) }] : []),
    ...(record.replaces ? [{ name: "Replaces", value: link(record.replaces) }] : []),
    ...(record.replaced_by ? [{ name: "Replaced by", value: link(record.replaced_by) }] : []),
  ];
  return (
    <>
      <Section title="Lives in">
        <KeyFacts facts={facts} />
      </Section>
      <Section title="After you accept">
        <p>It cannot be edited. To change your mind, write a new one that replaces it.</p>
        <p>Agents get it with tickets that are linked to it or name the same files.</p>
      </Section>
    </>
  );
}
