/** What people and agents wrote for a project. */

import type { Maker } from "@/components/records/MadeBy";

export type Kind = "decision_record" | "spec" | "report" | "diagram" | "guide" | "other";

export const KIND_NAMES: Record<Kind, { one: string; folder: string }> = {
  decision_record: { one: "Decision record", folder: "Decision records" },
  spec: { one: "Spec", folder: "Specs" },
  report: { one: "Report", folder: "Reports" },
  diagram: { one: "Diagram", folder: "Diagrams" },
  guide: { one: "Guide", folder: "Guides" },
  other: { one: "Other", folder: "Other" },
};

export type LivesIn = "here" | "github" | "link";

export const PLACE_NAMES: Record<LivesIn, string> = {
  here: "Research Bridge",
  github: "GitHub",
  link: "A link",
};

export type Version = { number: number; saved_at: string; note: string | null };

export type LinkKind = "ticket" | "run" | "claim" | "code";

export type ArtifactLink = {
  kind: LinkKind;
  label: string;
  href: string;
  detail: string | null;
  /** The numbers it gives were compared with the run, and they agree. */
  is_checked?: boolean;
};

export type Artifact = {
  id: string;
  name: string;
  kind: Kind;
  lives_in: LivesIn;
  /** The path, the repository or the web address, according to where it lives. */
  address: string | null;
  made_by: Maker;
  /** An agent's work is proposed until a person accepts or refuses it. */
  state: "proposed" | "accepted" | "refused" | "saved";
  version: number;
  versions: Version[];
  missing_parts: string[];
  links: ArtifactLink[];
  may_be_outdated: string | null;
};

export type Readers = { people: boolean; agents: boolean; guests: boolean };

export type Content =
  /** A web page that an agent made, served from another origin. */
  | { type: "page"; address: string }
  /** Text, shown as it is written. */
  | { type: "text"; text: string }
  /** Nothing to show here, and why. */
  | { type: "none"; reason: string };

export type ArtifactDetail = { artifact: Artifact; content: Content; readers: Readers };

export type ArtifactFilters = { kind: string; lives_in: string; made_by: string };

export const NO_FILTERS: ArtifactFilters = { kind: "", lives_in: "", made_by: "" };

export type ArtifactList = {
  artifacts: Artifact[];
  offset: number;
  total: number;
  page_size: number;
  folders: { kind: Kind; count: number }[];
  makers: string[];
};

export type ArtifactPlaces = {
  list: string;
  add: string;
  templates: string;
  newTask: string;
  artifact: (id: string) => string;
};

export function makerName(maker: Maker): string {
  return maker.by === "ai" ? maker.model : maker.name;
}

/** The one thing to know about an artifact, in words. Trouble comes before its state. */
export function stateWords(artifact: Artifact): { word: string; isWarning: boolean } {
  if (artifact.may_be_outdated) return { word: "May be out of date", isWarning: true };
  const [missing] = artifact.missing_parts;
  if (missing) return { word: `Missing: ${artifact.missing_parts.join(", ")}`, isWarning: true };
  if (artifact.state === "proposed") return { word: "Proposed", isWarning: true };
  if (artifact.state === "refused") return { word: "Refused", isWarning: false };
  if (artifact.state === "accepted") return { word: "Accepted", isWarning: false };
  return { word: `Version ${artifact.version}`, isWarning: false };
}
