/** Shared link and trace schemas and API requests for every kind of record. */

import { z } from "zod";
import { apiPath, request } from "./api/request";

export const RECORD_KINDS = [
  "question",
  "hypothesis",
  "decision",
  "paper",
  "experiment",
  "run",
  "claim",
  "ticket",
  "epic",
  "artifact",
  "section",
  "idea",
  "course",
] as const;

export const recordKindSchema = z.enum(RECORD_KINDS);
export type RecordKind = z.infer<typeof recordKindSchema>;

/** Directed (from_kind -> to_kind) pairs allowed by the server's traceability rules. */
export const ALLOWED_LINK_PAIRS: Readonly<Record<RecordKind, readonly RecordKind[]>> = {
  question: ["hypothesis", "decision", "paper", "ticket", "claim"],
  hypothesis: ["decision", "paper", "ticket"],
  paper: ["decision", "ticket", "experiment", "claim"],
  decision: ["ticket", "experiment"],
  ticket: ["claim", "experiment"],
  experiment: ["decision", "claim"],
  run: ["claim"],
  claim: ["section"],
  epic: [],
  artifact: [],
  section: [],
  idea: [],
  course: [],
};

export function allowedTargetsFrom(fromKind: RecordKind): readonly RecordKind[] {
  return ALLOWED_LINK_PAIRS[fromKind];
}

export const linkSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  from_kind: recordKindSchema,
  from_id: z.string(),
  to_kind: recordKindSchema,
  to_id: z.string(),
  meaning: z.string(),
});
export type RecordLink = z.infer<typeof linkSchema>;

export const linkItemSchema = z.object({
  link_id: z.string().nullable(),
  id: z.string(),
  title: z.string(),
  state: z.string().nullable(),
  direction: z.string(),
});
export type LinkItem = z.infer<typeof linkItemSchema>;

export const linkGroupSchema = z.object({
  kind: recordKindSchema,
  items: z.array(linkItemSchema),
});
export type LinkGroup = z.infer<typeof linkGroupSchema>;

export const linksResponseSchema = z.object({
  groups: z.array(linkGroupSchema),
});
export type LinksResponse = z.infer<typeof linksResponseSchema>;

export const traceItemSchema = z.object({
  id: z.string(),
  kind: z.string(),
  title: z.string(),
  state: z.string().nullable(),
  extended: z.boolean(),
});
export type TraceItem = z.infer<typeof traceItemSchema>;

export const traceStepSchema = z.object({
  step: z.string(),
  status: z.string(),
  items: z.array(traceItemSchema),
});
export type TraceStep = z.infer<typeof traceStepSchema>;

export const traceResponseSchema = z.object({
  steps: z.array(traceStepSchema),
});
export type TraceResponse = z.infer<typeof traceResponseSchema>;

export type NewLink = {
  from_kind: RecordKind;
  from_id: string;
  to_kind: RecordKind;
  to_id: string;
  meaning?: string;
};

export function fetchLinks(
  kind: RecordKind,
  recordId: string,
  signal?: AbortSignal,
): Promise<LinksResponse> {
  return request(apiPath`/${kind}/${recordId}/links`, {
    schema: linksResponseSchema,
    signal,
  });
}

export function createLink(projectId: string, body: NewLink): Promise<RecordLink> {
  return request(apiPath`/projects/${projectId}/links`, {
    schema: linkSchema,
    method: "POST",
    body,
  });
}

export function deleteLink(linkId: string): Promise<void> {
  return request(apiPath`/links/${linkId}`, {
    schema: z.null(),
    method: "DELETE",
  }).then(() => undefined);
}

export function fetchTrace(
  kind: RecordKind,
  recordId: string,
  signal?: AbortSignal,
): Promise<TraceResponse> {
  return request(apiPath`/${kind}/${recordId}/trace`, {
    schema: traceResponseSchema,
    signal,
  });
}
