import type { Sprint } from "./sprint";

export type Stage = { column: number; sprints: Sprint[] };

/** Groups sprints by time step. Sprints of one stage can run at the same time. */
export function stagesOf(sprints: Sprint[]): Stage[] {
  const byColumn = Map.groupBy(sprints, (sprint) => sprint.column);
  return [...byColumn]
    .map(([column, members]) => ({ column, sprints: members }))
    .sort((a, b) => a.column - b.column);
}

export function stageName(index: number, size: number): string {
  if (size > 1) return `${index + 1} · Can run together`;
  return index === 0 ? "1 · First" : `${index + 1} · After that`;
}
