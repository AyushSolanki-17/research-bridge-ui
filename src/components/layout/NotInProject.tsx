import type { ReactNode } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import type { Loaded } from "@/core/api/loaded";

type InProjectProps = {
  /** The project's own records of this kind. */
  records: Loaded<{ id: string }[]>;
  id: string;
  what: string;
  children: ReactNode;
};

/** Shows a record's screen only under the project that the record belongs to. */
export function InProject({ records, id, what, children }: InProjectProps) {
  if (records.status === "ready" && !records.value.some((record) => record.id === id)) {
    return (
      <EmptyState title={`This ${what} is not in this project`}>
        Open it from the lists of the project it belongs to.
      </EmptyState>
    );
  }
  return children;
}
