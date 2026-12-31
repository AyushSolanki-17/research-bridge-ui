import { request } from "@/core/api/request";
import type { MilestoneDetails, NewProject, Project, ProjectDetails } from "./project";

export function fetchProjects(signal: AbortSignal): Promise<Project[]> {
  return request("/projects", { signal });
}

export function fetchProject(id: string, signal?: AbortSignal): Promise<Project> {
  return request(`/projects/${encodeURIComponent(id)}`, signal ? { signal } : {});
}

export function createProject(project: NewProject): Promise<Project> {
  return request("/projects", { method: "POST", body: project });
}

export function changeProject(id: string, changes: ProjectDetails): Promise<Project> {
  return request(`/projects/${id}`, { method: "PATCH", body: changes });
}

// The server answers each milestone change with the whole project, because its deadline can change.

export function addMilestone(projectId: string, milestone: MilestoneDetails): Promise<Project> {
  return request(`/projects/${projectId}/milestones`, { method: "POST", body: milestone });
}

export function changeMilestone(
  projectId: string,
  milestoneId: string,
  changes: Partial<MilestoneDetails> & { done?: boolean },
): Promise<Project> {
  const path = `/projects/${projectId}/milestones/${milestoneId}`;
  return request(path, { method: "PATCH", body: changes });
}

export function deleteMilestone(projectId: string, milestoneId: string): Promise<Project> {
  return request(`/projects/${projectId}/milestones/${milestoneId}`, { method: "DELETE" });
}
