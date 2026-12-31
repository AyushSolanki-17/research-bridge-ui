/** Every time an agent read or changed something. */

export type ActivityResult = "saved" | "sent" | "waiting" | "needs_review" | "refused";

export type Activity = {
  id: string;
  at: string;
  agent: string;
  /** What it did, in words. */
  action: string;
  /** The tool it called. */
  tool: string;
  target: { label: string; href: string };
  result: ActivityResult;
  /** Why it was refused. */
  reason: string | null;
};

export type ActivityFilters = { agent: string; kind: string; project: string; result: string };

export type ActivityData = {
  entries: Activity[];
  /** How many entries come before these. */
  offset: number;
  total: number;
  page_size: number;
  calls_today: number;
  today: { read: number; reported: number; asked: number; refused: number };
  kept_days: number;
  agents: string[];
  kinds: string[];
  projects: string[];
};

export const NO_FILTERS: ActivityFilters = { agent: "", kind: "", project: "", result: "" };
