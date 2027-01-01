import { z } from "zod";
import { apiPath, request } from "@/core/api/request";
import { type CreateEpicBody, type EpicRecord, epicSchema, type UpdateEpicBody } from "./epic";

export function fetchEpics(projectId: string, signal?: AbortSignal): Promise<EpicRecord[]> {
  return request(apiPath`/projects/${projectId}/epics`, {
    schema: z.array(epicSchema),
    signal,
  });
}

export function fetchEpic(epicId: string, signal?: AbortSignal): Promise<EpicRecord> {
  return request(apiPath`/epics/${epicId}`, {
    schema: epicSchema,
    signal,
  });
}

export function createEpic(projectId: string, body: CreateEpicBody): Promise<EpicRecord> {
  return request(apiPath`/projects/${projectId}/epics`, {
    schema: epicSchema,
    method: "POST",
    body,
  });
}

export function updateEpic(epicId: string, body: UpdateEpicBody): Promise<EpicRecord> {
  return request(apiPath`/epics/${epicId}`, {
    schema: epicSchema,
    method: "PATCH",
    body,
  });
}
