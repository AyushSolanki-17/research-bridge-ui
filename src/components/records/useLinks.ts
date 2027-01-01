/** Shared hooks for reading and changing links between any two records. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLoadedQuery } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import {
  createLink,
  deleteLink,
  fetchLinks,
  fetchTrace,
  type LinkGroup,
  type NewLink,
  type RecordKind,
} from "@/core/recordLinks";
import type { RecordGroup } from "./LinkedRecords";

export function toLinkGroups(projectId: string, groups: LinkGroup[]): RecordGroup[] {
  return groups.map((group) => ({
    kind: group.kind,
    records: group.items.map((item) => ({
      id: item.id,
      linkId: item.link_id,
      title: item.title,
      href: recordAddress(projectId, group.kind, item.id),
      ...(item.state ? { detail: item.state.replaceAll("_", " ") } : {}),
    })),
  }));
}

export function linksKey(kind: RecordKind, id: string) {
  return ["links", kind, id] as const;
}

export function traceKey(kind: RecordKind, id: string) {
  return ["trace", kind, id] as const;
}

/** Loads every record linked to the open one, grouped by kind. */
export function useLinks(kind: RecordKind, id: string, enabled = true) {
  return useLoadedQuery({
    queryKey: linksKey(kind, id),
    queryFn: ({ signal }) => fetchLinks(kind, id, signal),
    enabled: Boolean(id) && enabled,
  });
}

/** Loads the research trace for one record. */
export function useTrace(kind: RecordKind, id: string, enabled = true) {
  return useLoadedQuery({
    queryKey: traceKey(kind, id),
    queryFn: ({ signal }) => fetchTrace(kind, id, signal),
    enabled: Boolean(id) && enabled,
  });
}

/** Adds a link between two records in the same project. */
export function useCreateLink(projectId: string) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (body: NewLink) => createLink(projectId, body),
    onSettled: () => {
      void queries.invalidateQueries({ queryKey: ["links"] });
      void queries.invalidateQueries({ queryKey: ["trace"] });
    },
    meta: { errorTitle: "We could not add the link" },
  });
}

/** Removes an existing link by its ID. */
export function useDeleteLink() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (linkId: string) => deleteLink(linkId),
    onSettled: () => {
      void queries.invalidateQueries({ queryKey: ["links"] });
      void queries.invalidateQueries({ queryKey: ["trace"] });
    },
    meta: { errorTitle: "We could not remove the link" },
  });
}
