import { apiPath, request } from "@/core/api/request";
import { type Paper, type PaperList, paperListSchema, paperSchema } from "./paper";

export function searchPapers(query: string, signal: AbortSignal): Promise<PaperList> {
  return request(apiPath`/search?q=${query}`, { schema: paperListSchema, signal });
}

export function fetchPaper(id: string, signal: AbortSignal): Promise<Paper> {
  return request(apiPath`/papers/${id}`, { schema: paperSchema, signal });
}

export function fetchReferences(id: string, signal: AbortSignal): Promise<PaperList> {
  return request(apiPath`/papers/${id}/references`, { schema: paperListSchema, signal });
}

export function fetchCitations(id: string, page: number, signal: AbortSignal): Promise<PaperList> {
  return request(apiPath`/papers/${id}/citations?page=${page}`, {
    schema: paperListSchema,
    signal,
  });
}
