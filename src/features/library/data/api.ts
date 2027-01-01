import { z } from "zod";
import { apiPath, request } from "@/core/api/request";
import {
  type AddPaperBody,
  type CreateNoteBody,
  noteSchema,
  type PaperNoteRecord,
  type ProjectPaperRecord,
  projectPaperSchema,
  type UpdateNoteBody,
  type UpdatePaperBody,
} from "./library";

export function fetchProjectPapers(
  projectId: string,
  signal?: AbortSignal,
): Promise<ProjectPaperRecord[]> {
  return request(apiPath`/projects/${projectId}/papers`, {
    schema: z.array(projectPaperSchema),
    signal,
  });
}

export function fetchProjectPaper(
  paperId: string,
  signal?: AbortSignal,
): Promise<ProjectPaperRecord> {
  return request(apiPath`/project-papers/${paperId}`, {
    schema: projectPaperSchema,
    signal,
  });
}

export function addProjectPaper(
  projectId: string,
  body: AddPaperBody,
): Promise<ProjectPaperRecord> {
  return request(apiPath`/projects/${projectId}/papers`, {
    schema: projectPaperSchema,
    method: "POST",
    body,
  });
}

export function updateProjectPaper(
  paperId: string,
  body: UpdatePaperBody,
): Promise<ProjectPaperRecord> {
  return request(apiPath`/project-papers/${paperId}`, {
    schema: projectPaperSchema,
    method: "PATCH",
    body,
  });
}

export function deleteProjectPaper(paperId: string, withNotes = false): Promise<void> {
  const path = withNotes
    ? `${apiPath`/project-papers/${paperId}`}?with_notes=true`
    : apiPath`/project-papers/${paperId}`;
  return request(path, { schema: z.null(), method: "DELETE" }).then(() => undefined);
}

export function fetchPaperNotes(paperId: string, signal?: AbortSignal): Promise<PaperNoteRecord[]> {
  return request(apiPath`/project-papers/${paperId}/notes`, {
    schema: z.array(noteSchema),
    signal,
  });
}

export function createPaperNote(paperId: string, body: CreateNoteBody): Promise<PaperNoteRecord> {
  return request(apiPath`/project-papers/${paperId}/notes`, {
    schema: noteSchema,
    method: "POST",
    body,
  });
}

export function updatePaperNote(noteId: string, body: UpdateNoteBody): Promise<PaperNoteRecord> {
  return request(apiPath`/notes/${noteId}`, {
    schema: noteSchema,
    method: "PATCH",
    body,
  });
}

export function deletePaperNote(noteId: string): Promise<void> {
  return request(apiPath`/notes/${noteId}`, { schema: z.null(), method: "DELETE" }).then(
    () => undefined,
  );
}
