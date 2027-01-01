import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Section } from "@/components/layout/Page";
import { LinkedRecords, type RecordGroup } from "@/components/records/LinkedRecords";
import { StateTag } from "@/components/records/StateTag";
import { formatMoment } from "@/core/dates";
import { recordAddress } from "@/core/recordAddress";
import type { ClaimUse, ClaimWithHistory } from "./claims";

const KINDS: [ClaimUse["kind"], string][] = [
  ["section", "Sections"],
  ["artifact", "Artifacts"],
  ["epic", "Epic"],
  ["idea", "Ideas"],
];

function groupsOf(uses: ClaimUse[], projectId: string): RecordGroup[] {
  return KINDS.map(([kind, name]) => ({
    kind: name,
    records: uses
      .filter((use) => use.kind === kind)
      .map((use) => ({
        id: use.id,
        title: use.title,
        href: recordAddress(projectId, kind, use.id),
        ...(use.detail && { detail: use.detail }),
        ...(use.state && { end: <StateTag kind="section" state={use.state} /> }),
      })),
  }));
}

type ClaimUsesProps = {
  claim: ClaimWithHistory;
  projectId: string;
  onAddLink?: (() => void) | undefined;
};

/** Where a claim is used, and what happened to it. */
export function ClaimUses({ claim, projectId, onAddLink }: ClaimUsesProps) {
  return (
    <>
      <LinkedRecords
        title="Used in"
        groups={groupsOf(claim.used_in, projectId)}
        {...(onAddLink && { onAdd: onAddLink })}
      />
      <Section title="History">
        {claim.history.length === 0 && <Note>No history yet.</Note>}
        <Rows>
          {claim.history.map((entry) => (
            <Row
              key={entry.id}
              title={entry.text}
              detail={[entry.detail, formatMoment(entry.at)].filter(Boolean).join(" · ")}
            />
          ))}
        </Rows>
      </Section>
    </>
  );
}
