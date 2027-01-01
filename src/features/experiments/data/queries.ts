/** Every read and change of experiments. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLoadedQuery } from "@/core/api/loaded";
import { projectKey } from "@/features/projects";
import {
  concludeExperiment,
  createExperiment,
  fetchExperiment,
  fetchExperiments,
  startExperiment,
} from "./api";
import type { ConcludeExperimentBody, CreateExperimentBody } from "./experiment";

function useReloadExperiments(projectId: string, experimentId?: string) {
  const queries = useQueryClient();
  return () => {
    void queries.invalidateQueries({ queryKey: projectKey(projectId) });
    if (experimentId) void queries.invalidateQueries({ queryKey: ["experiment", experimentId] });
    void queries.invalidateQueries({ queryKey: ["links"] });
    void queries.invalidateQueries({ queryKey: ["trace"] });
  };
}

export function useExperiments(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "experiments"],
    queryFn: ({ signal }) => fetchExperiments(projectId, signal),
  });
}

export function useExperiment(experimentId: string) {
  return useLoadedQuery({
    queryKey: ["experiment", experimentId],
    queryFn: ({ signal }) => fetchExperiment(experimentId, signal),
  });
}

export function useCreateExperiment(projectId: string) {
  return useMutation({
    mutationFn: (body: CreateExperimentBody) => createExperiment(projectId, body),
    onSettled: useReloadExperiments(projectId),
  });
}

export function useStartExperiment(projectId: string, experimentId: string) {
  return useMutation({
    mutationFn: (version: number) => startExperiment(experimentId, version),
    onSettled: useReloadExperiments(projectId, experimentId),
    meta: { errorTitle: "We could not start the experiment" },
  });
}

export function useConcludeExperiment(projectId: string, experimentId: string) {
  return useMutation({
    mutationFn: (body: ConcludeExperimentBody) => concludeExperiment(experimentId, body),
    onSettled: useReloadExperiments(projectId, experimentId),
  });
}
