import { z } from "zod";
import { apiPath, request } from "@/core/api/request";
import { type ManuscriptRecord, manuscriptSchema } from "./manuscript";

export function fetchManuscripts(
  projectId: string,
  signal?: AbortSignal,
): Promise<ManuscriptRecord[]> {
  return request(apiPath`/projects/${projectId}/manuscripts`, {
    schema: z.array(manuscriptSchema),
    signal,
  });
}

export function createManuscript(
  projectId: string,
  body: { title: string; venue?: string; deadline?: string | null },
): Promise<ManuscriptRecord> {
  return request(apiPath`/projects/${projectId}/manuscripts`, {
    schema: manuscriptSchema,
    method: "POST",
    body,
  });
}

export function updateSection(
  manuscriptId: string,
  sectionId: string,
  body: { name?: string; order?: number; state?: string; claims?: string[] },
): Promise<ManuscriptRecord> {
  return request(apiPath`/manuscripts/${manuscriptId}/sections/${sectionId}`, {
    schema: manuscriptSchema,
    method: "PATCH",
    body,
  });
}

export function addSection(
  manuscriptId: string,
  body: { name: string; order?: number; state?: string; claims?: string[] },
): Promise<ManuscriptRecord> {
  return request(apiPath`/manuscripts/${manuscriptId}/sections`, {
    schema: manuscriptSchema,
    method: "POST",
    body,
  });
}
