/** Every read and change of paper plans (manuscripts). */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLoadedQuery } from "@/core/api/loaded";
import { projectKey } from "@/features/projects";
import { addSection, createManuscript, fetchManuscripts, updateSection } from "./api";

function useReloadManuscripts(projectId: string) {
  const queries = useQueryClient();
  return () => {
    void queries.invalidateQueries({ queryKey: projectKey(projectId) });
    void queries.invalidateQueries({ queryKey: ["links"] });
    void queries.invalidateQueries({ queryKey: ["trace"] });
  };
}

export function useManuscripts(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "manuscripts"],
    queryFn: ({ signal }) => fetchManuscripts(projectId, signal),
  });
}

export function useCreateManuscript(projectId: string) {
  return useMutation({
    mutationFn: (body: { title: string; venue?: string; deadline?: string | null }) =>
      createManuscript(projectId, body),
    onSettled: useReloadManuscripts(projectId),
  });
}

export function useAddSection(projectId: string, manuscriptId: string) {
  return useMutation({
    mutationFn: (body: { name: string; order?: number; state?: string; claims?: string[] }) =>
      addSection(manuscriptId, body),
    onSettled: useReloadManuscripts(projectId),
  });
}

export function useUpdateSection(projectId: string, manuscriptId: string) {
  return useMutation({
    mutationFn: ({
      sectionId,
      body,
    }: {
      sectionId: string;
      body: { name?: string; order?: number; state?: string; claims?: string[] };
    }) => updateSection(manuscriptId, sectionId, body),
    onSettled: useReloadManuscripts(projectId),
  });
}
