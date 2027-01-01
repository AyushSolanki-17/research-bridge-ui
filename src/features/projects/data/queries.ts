/** Every read and change of projects, for the pages. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLoadedQuery } from "@/core/api/loaded";
import {
  addMilestone,
  archiveProject,
  changeMilestone,
  changeProject,
  createProject,
  deleteMilestone,
  deleteProject,
  fetchProject,
  fetchProjects,
  type MilestoneChanges,
  type ProjectChanges,
  restoreProject,
  unarchiveProject,
} from "./api";
import type { MilestoneDetails, Project } from "./project";

const LIST_KEY = ["projects", "list"] as const;

/** Starts the key of everything inside one project, so that all of it can be loaded again. */
export const projectKey = (projectId: string) => ["projects", "one", projectId] as const;

const recordKey = (projectId: string) => [...projectKey(projectId), "record"] as const;

export function useProjects() {
  return useLoadedQuery({ queryKey: LIST_KEY, queryFn: ({ signal }) => fetchProjects(signal) });
}

export function useProjectsByState(state: "archived" | "deleted") {
  return useLoadedQuery({
    queryKey: [...LIST_KEY, state],
    queryFn: ({ signal }) => fetchProjects(signal, state),
  });
}

export function useProject(projectId: string) {
  return useLoadedQuery({
    queryKey: recordKey(projectId),
    queryFn: ({ signal }) => fetchProject(projectId, signal),
  });
}

export function useCreateProject() {
  return useMutation({ mutationFn: createProject });
}

/** Shows the changed project at once, because the server answers with all of it. */
function useShowProject() {
  const queries = useQueryClient();
  return (project: Project) => queries.setQueryData(recordKey(project.id), project);
}

export function useChangeProject(projectId: string) {
  const show = useShowProject();
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (details: ProjectChanges) => changeProject(projectId, details),
    onSuccess: (project) => {
      show(project);
      void queries.invalidateQueries({ queryKey: LIST_KEY });
    },
  });
}

export function useArchiveProject(projectId: string) {
  const show = useShowProject();
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => archiveProject(projectId),
    onSuccess: (project) => {
      show(project);
      void queries.invalidateQueries({ queryKey: LIST_KEY });
    },
    meta: { errorTitle: "We could not archive the project" },
  });
}

export function useUnarchiveProject(projectId: string) {
  const show = useShowProject();
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => unarchiveProject(projectId),
    onSuccess: (project) => {
      show(project);
      void queries.invalidateQueries({ queryKey: LIST_KEY });
    },
    meta: { errorTitle: "We could not bring the project back" },
  });
}

export function useDeleteProject(projectId: string) {
  const show = useShowProject();
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (shortName: string) => deleteProject(projectId, shortName),
    onSuccess: (project) => {
      show(project);
      void queries.invalidateQueries({ queryKey: LIST_KEY });
    },
    meta: { errorTitle: "We could not delete the project" },
  });
}

export function useRestoreProject(projectId: string) {
  const show = useShowProject();
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => restoreProject(projectId),
    onSuccess: (project) => {
      show(project);
      void queries.invalidateQueries({ queryKey: LIST_KEY });
    },
    meta: { errorTitle: "We could not restore the project" },
  });
}

/** Adds a milestone, or changes the one that is named. */
export function useSaveMilestone(projectId: string) {
  const show = useShowProject();
  return useMutation({
    mutationFn: ({ id, details }: { id?: string | undefined; details: MilestoneDetails }) =>
      id ? changeMilestone(projectId, id, details) : addMilestone(projectId, details),
    onSuccess: show,
  });
}

export function useFinishMilestone(projectId: string) {
  const show = useShowProject();
  return useMutation({
    mutationFn: ({ id, done }: { id: string } & Required<Pick<MilestoneChanges, "done">>) =>
      changeMilestone(projectId, id, { done }),
    onSuccess: show,
    meta: { errorTitle: "We could not change the milestone" },
  });
}

export function useDeleteMilestone(projectId: string) {
  const show = useShowProject();
  return useMutation({
    mutationFn: (id: string) => deleteMilestone(projectId, id),
    onSuccess: show,
    meta: { errorTitle: "We could not delete the milestone" },
  });
}
