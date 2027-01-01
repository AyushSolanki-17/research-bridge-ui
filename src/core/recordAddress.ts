/** The single place that turns a record kind and ID into a browser address. */

import type { RecordKind } from "./recordLinks";

type RoutedKind = Extract<
  RecordKind,
  "question" | "decision" | "paper" | "experiment" | "claim" | "ticket" | "epic" | "section"
>;

/**
 * Returns the address of a record inside a project, or `undefined` when that kind
 * does not have a screen yet. Callers show unrouted kinds as plain text, never as a broken link.
 * Later sprints add their kinds here.
 */
export function recordAddress(projectId: string, kind: RoutedKind, id: string): string;
export function recordAddress(projectId: string, kind: string, id: string): string | undefined;
export function recordAddress(projectId: string, kind: string, id: string): string | undefined {
  const base = `/projects/${projectId}`;
  switch (kind as RecordKind) {
    case "question":
      return `${base}/questions/${id}`;
    case "decision":
      return `${base}/decisions/${id}`;
    case "paper":
      return `${base}/papers/${id}`;
    case "experiment":
      return `${base}/experiments/${id}`;
    case "claim":
      return `${base}/claims/${id}`;
    case "ticket":
      return `${base}/tickets/${id}`;
    case "epic":
      return `${base}/epics/${id}`;
    case "section":
      return `${base}/paper-plan`;
    default:
      return undefined;
  }
}
