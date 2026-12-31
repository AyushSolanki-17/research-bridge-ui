/** The four ways to add an artifact. */

import type { Kind } from "./artifacts";

export type Way = "agent" | "github" | "upload" | "link";

export type About = { kind: Kind; ticket_id: string; agents_may_read: boolean };

export type NewArtifact = About &
  (
    | { way: "github"; repository: string; paths: string[] }
    | { way: "upload"; file: File }
    | { way: "link"; address: string }
  );

export type AddData = {
  tickets: { id: string; label: string }[];
  repositories: string[];
  /** What was found in the chosen repository. */
  found: { path: string; detail: string }[];
};

/** A file was not saved, because a line holds what looks like a secret. The value is never sent. */
export type Refusal = { file: string; line: number; secret_kind: string };
