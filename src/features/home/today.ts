/** What waits for the person, in the order the server returns it. */

export type Area = "research" | "engineering";

export type DecisionKind = "question" | "permission" | "review" | "suggestion" | "claim" | "run";

export type DecisionItem = {
  id: string;
  kind: DecisionKind;
  area: Area;
  title: string;
  detail: string;
  /** Who waits and for how long, when that is known. */
  waiting: string | null;
  href: string;
  /** Suggested answers, for a question that can be answered here. */
  options: { id: string; label: string }[];
};

export type TodayLine = {
  id: string;
  title: string;
  href: string;
  detail: string;
  /** A state in words, such as "Running". */
  state: string | null;
};

export type TodayData = {
  name: string;
  has_projects: boolean;
  decisions: DecisionItem[];
  blocked: TodayLine[];
  next: TodayLine[];
  due: TodayLine[];
  running: TodayLine[];
  recent: { id: string; title: string; href: string }[];
};

export const ACTION_WORDS: Record<DecisionKind, string> = {
  question: "Answer",
  permission: "Look",
  review: "Review",
  suggestion: "Look",
  claim: "Check",
  run: "Look",
};

export const KIND_ICONS = {
  question: "chatQuestion",
  permission: "shieldCheck",
  review: "eye",
  suggestion: "sparkles",
  claim: "refresh",
  run: "loader",
} as const;

export const AREA_ICONS = { research: "bookOpen", engineering: "code" } as const;

export const AREA_WORDS: Record<Area, string> = {
  research: "Research",
  engineering: "Engineering",
};
