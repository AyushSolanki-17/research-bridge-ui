import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Section } from "@/components/layout/Page";
import { LinkedRecords, type RecordGroup } from "@/components/records/LinkedRecords";
import { StateTag } from "@/components/records/StateTag";
import { formatMoment } from "@/core/dates";
import type { ClaimUse, ClaimWithHistory } from "./claims";

const KINDS: [ClaimUse["kind"], string, (id: string) => string][] = [
  ["section", "Sections", () => "paper-plan"],
  ["artifact", "Artifacts", (id) => `artifacts/${id}`],
  ["epic", "Epic", (id) => `epics/${id}`],
  ["idea", "Ideas", (id) => `ideas/${id}`],
];

function groupsOf(uses: ClaimUse[], projectHref: string): RecordGroup[] {
  return KINDS.map(([kind, name, path]) => ({
    kind: name,
    records: uses
      .filter((use) => use.kind === kind)
      .map((use) => ({
        id: use.id,
        title: use.title,
        href: `${projectHref}/${path(use.id)}`,
        ...(use.detail && { detail: use.detail }),
        ...(use.state && { end: <StateTag kind="section" state={use.state} /> }),
      })),
  }));
}

type ClaimUsesProps = {
  claim: ClaimWithHistory;
  projectHref: string;
  onAddLink?: (() => void) | undefined;
};

/** Where a claim is used, and what happened to it. */
export function ClaimUses({ claim, projectHref, onAddLink }: ClaimUsesProps) {
  return (
    <>
      <LinkedRecords
        title="Used in"
        groups={groupsOf(claim.used_in, projectHref)}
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
