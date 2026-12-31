import type { Sprint } from "./sprint";

export type Stage = { column: number; sprints: Sprint[] };

/** Groups sprints by time step. Sprints of one stage can run at the same time. */
export function stagesOf(sprints: Sprint[]): Stage[] {
  const columns = [...new Set(sprints.map((sprint) => sprint.column))].sort((a, b) => a - b);
  return columns.map((column) => ({
    column,
    sprints: sprints.filter((sprint) => sprint.column === column),
  }));
}

export function stageName(index: number, size: number): string {
  if (size > 1) return `${index + 1} · Can run together`;
  return index === 0 ? "1 · First" : `${index + 1} · After that`;
}
