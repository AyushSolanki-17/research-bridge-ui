/** Why the code is the way it is: one short file for each decision. */

import type { Maker } from "@/components/records/MadeBy";

export type RecordState = "proposed" | "accepted" | "replaced";

export type Ref = { label: string; href: string };

export type RecordRow = {
  id: string;
  number: number;
  title: string;
  /** Such as "Replaces 2", or why it exists. */
  note: string | null;
  state: RecordState;
  decided: { by: string; on: string } | null;
  used_by: string;
  made_by: Maker;
  repository: string;
};

export type Option = { name: string; good: string; bad: string; is_chosen: boolean };

export type DecisionRecord = {
  id: string;
  number: number;
  title: string;
  state: RecordState;
  made_by: Maker;
  ticket: Ref | null;
  /** The research decision that led to it, and what else explains it. */
  why: Ref[];
  problem: string;
  options: Option[];
  decision: string;
  follows: string[];
  repository: string;
  path: string;
  pull_request: Ref | null;
  replaces: Ref | null;
  replaced_by: Ref | null;
  /** Without the right to write, the person copies the text instead. */
  can_write: boolean;
  /** The whole file, to edit or copy. */
  text: string;
};

export type RecordFilters = { state: string; made_by: string; repository: string };

export const NO_RECORD_FILTERS: RecordFilters = { state: "", made_by: "", repository: "" };
