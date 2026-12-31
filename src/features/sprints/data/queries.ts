/** Every read and change of sprints, for the pages. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLoadedQuery } from "@/core/api/loaded";
import { projectKey } from "@/features/projects";
import { changeSprint, createSprint, fetchSprints } from "./api";
import type { SprintDetails } from "./sprint";

export function useSprints(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "sprints"],
    queryFn: ({ signal }) => fetchSprints(projectId, signal),
  });
}

/** Loads the project again, because one sprint can change the order and state of the others. */
function useReloadProject(projectId: string) {
  const queries = useQueryClient();
  return () => queries.invalidateQueries({ queryKey: projectKey(projectId) });
}

/** Adds a sprint, or changes the one that is named. */
export function useSaveSprint(projectId: string) {
  return useMutation({
    mutationFn: ({ id, details }: { id?: string | undefined; details: SprintDetails }) =>
      id ? changeSprint(id, details) : createSprint(projectId, details),
    onSettled: useReloadProject(projectId),
  });
}

export function useOrderSprint(projectId: string) {
  return useMutation({
    mutationFn: ({ id, order }: { id: string; order: number }) => changeSprint(id, { order }),
    onSettled: useReloadProject(projectId),
    meta: { errorTitle: "We could not move the sprint" },
  });
}
