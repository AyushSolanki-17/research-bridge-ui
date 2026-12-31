import { Tag } from "@/components/ui/Tag";
import { formatDay } from "@/lib/dates";
import type { Milestone } from "./project";

/** The day of a milestone, and in words when it has passed. */
export function Deadline({ milestone }: { milestone: Milestone }) {
  if (!milestone.due_on) return <Tag>No date</Tag>;
  return (
    <Tag tone={milestone.is_overdue ? "orange" : "plain"}>
      {milestone.is_overdue && "Overdue: "}
      <time dateTime={milestone.due_on}>{formatDay(milestone.due_on)}</time>
    </Tag>
  );
}
