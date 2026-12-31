/** Made-up decision records, for the preview pages and tests. */

import type { DecisionRecord, RecordRow } from "./records";

const HREF = "/preview/decision-records/record";
const AGENT = { by: "agent", name: "Claude Code", model: "claude-opus" } as const;
const ASHA = { by: "person", name: "Asha" } as const;

function row(
  number: number,
  title: string,
  state: RecordRow["state"],
  note: string | null,
  used_by: string,
): RecordRow {
  const decided = state === "proposed" ? null : { by: "Asha", on: "2026-12-18" };
  const made_by = state === "proposed" ? AGENT : ASHA;
  return {
    id: `${number}`,
    number,
    title,
    note,
    state,
    decided,
    used_by,
    made_by,
    repository: "ldm-code",
  };
}

export const SAMPLE_RECORDS: RecordRow[] = [
  row(5, "Save results as plain files, not a database", "accepted", "Replaces 2", "2 tickets"),
  row(4, "Make the window size a setting", "proposed", "Suggested by Claude Code", "LDM-12"),
  row(3, "Train with one graphics card", "accepted", "So that others can repeat it", "4 tickets"),
  row(2, "Save results in a database", "replaced", "Replaced by 5", "None now"),
  row(1, "Write down decisions in the repository", "accepted", null, "All"),
];

export const PROPOSED_RECORD: DecisionRecord = {
  id: "4",
  number: 4,
  title: "Make the window size a setting",
  state: "proposed",
  made_by: AGENT,
  ticket: { label: "LDM-12 Add windowed attention", href: HREF },
  why: [{ label: "Use the LongForm dataset", href: HREF }],
  problem: "The best window size is not known yet. LDM-13 will test 256, 512 and 1024.",
  options: [
    {
      name: "A setting, 512 by default",
      good: "New sizes need no code change",
      bad: "One more setting to test",
      is_chosen: true,
    },
    {
      name: "A fixed size of 512",
      good: "Simplest code",
      bad: "Every test needs a code change",
      is_chosen: false,
    },
    {
      name: "Choose the size by document length",
      good: "May be more accurate",
      bad: "Hard to compare runs",
      is_chosen: false,
    },
  ],
  decision: "Use a setting named window_size, with 512 as the default.",
  follows: [
    "Runs save the window size they used",
    "Documents shorter than one window need their own test",
  ],
  repository: "ldm-code",
  path: "docs/decisions/0004-window-size.md",
  pull_request: { label: "31", href: HREF },
  replaces: null,
  replaced_by: null,
  can_write: true,
  text: "# Make the window size a setting\nstatus: proposed",
};

export const REPLACED_RECORD: DecisionRecord = {
  ...PROPOSED_RECORD,
  id: "2",
  number: 2,
  title: "Save results in a database",
  state: "replaced",
  made_by: ASHA,
  pull_request: null,
  replaced_by: { label: "5 · Save results as plain files", href: HREF },
};
