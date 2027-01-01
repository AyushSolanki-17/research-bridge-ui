import { z } from "zod";
import { apiPath, request } from "@/core/api/request";
import {
  type MilestoneDetails,
  type NewProject,
  type Project,
  type ProjectDetails,
  projectSchema,
} from "./project";

export function fetchProjects(
  signal: AbortSignal,
  state?: "active" | "archived" | "deleted",
): Promise<Project[]> {
  const path = state ? `/projects?state=${state}` : "/projects";
  return request(path, { schema: z.array(projectSchema), signal });
}

export function fetchProject(id: string, signal: AbortSignal): Promise<Project> {
  return request(apiPath`/projects/${id}`, { schema: projectSchema, signal });
}

export function createProject(project: NewProject): Promise<Project> {
  return request("/projects", { schema: projectSchema, method: "POST", body: project });
}

export type ProjectChanges = Partial<ProjectDetails> & {
  short_name?: string;
  uses_epics?: boolean;
};

export function changeProject(id: string, changes: ProjectChanges): Promise<Project> {
  return request(apiPath`/projects/${id}`, {
    schema: projectSchema,
    method: "PATCH",
    body: changes,
  });
}

export function archiveProject(id: string): Promise<Project> {
  return request(apiPath`/projects/${id}/archive`, {
    schema: projectSchema,
    method: "POST",
  });
}

export function unarchiveProject(id: string): Promise<Project> {
  return request(apiPath`/projects/${id}/unarchive`, {
    schema: projectSchema,
    method: "POST",
  });
}

export function deleteProject(id: string, shortName: string): Promise<Project> {
  return request(apiPath`/projects/${id}`, {
    schema: projectSchema,
    method: "DELETE",
    body: { short_name: shortName },
  });
}

export function restoreProject(id: string): Promise<Project> {
  return request(apiPath`/projects/${id}/restore`, {
    schema: projectSchema,
    method: "POST",
  });
}

// The server answers each milestone change with the whole project, because its deadline can change.

export function addMilestone(projectId: string, milestone: MilestoneDetails): Promise<Project> {
  return request(apiPath`/projects/${projectId}/milestones`, {
    schema: projectSchema,
    method: "POST",
    body: milestone,
  });
}

export type MilestoneChanges = Partial<MilestoneDetails> & { done?: boolean };

export function changeMilestone(
  projectId: string,
  milestoneId: string,
  changes: MilestoneChanges,
): Promise<Project> {
  return request(apiPath`/projects/${projectId}/milestones/${milestoneId}`, {
    schema: projectSchema,
    method: "PATCH",
    body: changes,
  });
}

export function deleteMilestone(projectId: string, milestoneId: string): Promise<Project> {
  return request(apiPath`/projects/${projectId}/milestones/${milestoneId}`, {
    schema: projectSchema,
    method: "DELETE",
  });
}
