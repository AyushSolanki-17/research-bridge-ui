/** Every read and change of project papers and notes. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLoadedQuery } from "@/core/api/loaded";
import { projectKey } from "@/features/projects";
import {
  addProjectPaper,
  createPaperNote,
  deletePaperNote,
  deleteProjectPaper,
  fetchPaperNotes,
  fetchProjectPaper,
  fetchProjectPapers,
  updatePaperNote,
  updateProjectPaper,
} from "./api";
import type { AddPaperBody, CreateNoteBody, UpdateNoteBody, UpdatePaperBody } from "./library";

function useReloadLibrary(projectId: string, paperId?: string) {
  const queries = useQueryClient();
  return () => {
    void queries.invalidateQueries({ queryKey: projectKey(projectId) });
    if (paperId) {
      void queries.invalidateQueries({ queryKey: ["project-paper", paperId] });
      void queries.invalidateQueries({ queryKey: ["project-paper-notes", paperId] });
    }
    void queries.invalidateQueries({ queryKey: ["links"] });
    void queries.invalidateQueries({ queryKey: ["trace"] });
  };
}

export function useProjectPapers(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "papers"],
    queryFn: ({ signal }) => fetchProjectPapers(projectId, signal),
  });
}

export function useProjectPaper(paperId: string) {
  return useLoadedQuery({
    queryKey: ["project-paper", paperId],
    queryFn: ({ signal }) => fetchProjectPaper(paperId, signal),
  });
}

export function usePaperNotes(paperId: string) {
  return useLoadedQuery({
    queryKey: ["project-paper-notes", paperId],
    queryFn: ({ signal }) => fetchPaperNotes(paperId, signal),
  });
}

export function useAddProjectPaper(projectId: string) {
  return useMutation({
    mutationFn: (body: AddPaperBody) => addProjectPaper(projectId, body),
    onSettled: useReloadLibrary(projectId),
  });
}

export function useUpdateProjectPaper(projectId: string, paperId: string) {
  return useMutation({
    mutationFn: (body: UpdatePaperBody) => updateProjectPaper(paperId, body),
    onSettled: useReloadLibrary(projectId, paperId),
    meta: { errorTitle: "We could not update the paper" },
  });
}

export function useDeleteProjectPaper(projectId: string, paperId: string) {
  return useMutation({
    mutationFn: (withNotes: boolean) => deleteProjectPaper(paperId, withNotes),
    onSettled: useReloadLibrary(projectId, paperId),
  });
}

export function useCreatePaperNote(projectId: string, paperId: string) {
  return useMutation({
    mutationFn: (body: CreateNoteBody) => createPaperNote(paperId, body),
    onSettled: useReloadLibrary(projectId, paperId),
  });
}

export function useUpdatePaperNote(projectId: string, paperId: string) {
  return useMutation({
    mutationFn: ({ noteId, body }: { noteId: string; body: UpdateNoteBody }) =>
      updatePaperNote(noteId, body),
    onSettled: useReloadLibrary(projectId, paperId),
  });
}

export function useDeletePaperNote(projectId: string, paperId: string) {
  return useMutation({
    mutationFn: (noteId: string) => deletePaperNote(noteId),
    onSettled: useReloadLibrary(projectId, paperId),
  });
}
