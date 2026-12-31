import { z } from "zod";
import { apiPath, request } from "@/core/api/request";
import { type Sprint, type SprintDetails, sprintSchema } from "./sprint";

export function fetchSprints(projectId: string, signal: AbortSignal): Promise<Sprint[]> {
  return request(apiPath`/projects/${projectId}/sprints`, {
    schema: z.array(sprintSchema),
    signal,
  });
}

export function createSprint(projectId: string, details: SprintDetails): Promise<Sprint> {
  return request(apiPath`/projects/${projectId}/sprints`, {
    schema: sprintSchema,
    method: "POST",
    body: details,
  });
}

export function changeSprint(
  id: string,
  changes: Partial<SprintDetails> & { order?: number },
): Promise<Sprint> {
  return request(apiPath`/sprints/${id}`, { schema: sprintSchema, method: "PATCH", body: changes });
}
