import { request } from "@/core/api/request";
import type { Paper, PaperList } from "./paper";

const paperPath = (id: string) => `/papers/${encodeURIComponent(id)}`;

export function searchPapers(query: string, signal?: AbortSignal): Promise<PaperList> {
  return request(`/search?q=${encodeURIComponent(query)}`, { ...(signal && { signal }) });
}

export function fetchPaper(id: string, signal?: AbortSignal): Promise<Paper> {
  return request(paperPath(id), { ...(signal && { signal }) });
}

export function fetchReferences(id: string, signal?: AbortSignal): Promise<PaperList> {
  return request(`${paperPath(id)}/references`, { ...(signal && { signal }) });
}

export function fetchCitations(id: string, page: number, signal?: AbortSignal): Promise<PaperList> {
  return request(`${paperPath(id)}/citations?page=${page}`, { ...(signal && { signal }) });
}
