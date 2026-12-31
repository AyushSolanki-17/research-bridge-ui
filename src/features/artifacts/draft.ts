/** What the person has filled in so far, and what it adds up to. */

import type { About, AddData, NewArtifact, Way } from "./add";

export type Draft = About & {
  repository: string;
  path: string;
  paths: string[];
  file: File | null;
  address: string;
};

export function startingDraft(data: AddData): Draft {
  return {
    kind: "report",
    ticket_id: data.tickets[0]?.id ?? "",
    agents_may_read: true,
    repository: data.repositories[0] ?? "",
    path: "docs/",
    paths: data.found.map((item) => item.path),
    file: null,
    address: "",
  };
}

/** The artifact to add, or a sentence that says what is still missing. */
export function readArtifact(way: Way, draft: Draft): NewArtifact | string {
  const { kind, ticket_id, agents_may_read, repository, paths, file, address } = draft;
  const about = { kind, ticket_id, agents_may_read };
  if (way === "github") {
    if (paths.length === 0) return "Choose at least one folder or file.";
    return { ...about, way, repository, paths };
  }
  if (way === "upload") {
    if (!file) return "Choose a file first.";
    return { ...about, way, file };
  }
  if (!/^https?:\/\//.test(address.trim())) return "Write the address, starting with https://.";
  return { ...about, way: "link", address: address.trim() };
}
