import { request } from "@/core/api/request";
import type { Sprint, SprintDetails } from "./sprint";

export function fetchSprints(projectId: string, signal?: AbortSignal): Promise<Sprint[]> {
  const path = `/projects/${encodeURIComponent(projectId)}/sprints`;
  return request(path, signal ? { signal } : {});
}

export function createSprint(projectId: string, details: SprintDetails): Promise<Sprint> {
  return request(`/projects/${projectId}/sprints`, { method: "POST", body: details });
}

export function changeSprint(
  id: string,
  changes: Partial<SprintDetails> & { order?: number },
): Promise<Sprint> {
  return request(`/sprints/${id}`, { method: "PATCH", body: changes });
}
