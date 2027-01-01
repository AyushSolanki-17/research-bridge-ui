/** Every read and change of epics. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLoadedQuery } from "@/core/api/loaded";
import { projectKey } from "@/features/projects";
import { createEpic, fetchEpic, fetchEpics, updateEpic } from "./api";
import type { CreateEpicBody, UpdateEpicBody } from "./epic";

function useReloadEpics(projectId: string, epicId?: string) {
  const queries = useQueryClient();
  return () => {
    void queries.invalidateQueries({ queryKey: projectKey(projectId) });
    if (epicId) void queries.invalidateQueries({ queryKey: ["epic", epicId] });
    void queries.invalidateQueries({ queryKey: ["links"] });
  };
}

export function useEpics(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "epics"],
    queryFn: ({ signal }) => fetchEpics(projectId, signal),
  });
}

export function useEpic(epicId: string) {
  return useLoadedQuery({
    queryKey: ["epic", epicId],
    queryFn: ({ signal }) => fetchEpic(epicId, signal),
  });
}

export function useCreateEpic(projectId: string) {
  return useMutation({
    mutationFn: (body: CreateEpicBody) => createEpic(projectId, body),
    onSettled: useReloadEpics(projectId),
  });
}

export function useUpdateEpic(projectId: string, epicId: string) {
  return useMutation({
    mutationFn: (body: UpdateEpicBody) => updateEpic(epicId, body),
    onSettled: useReloadEpics(projectId, epicId),
  });
}
