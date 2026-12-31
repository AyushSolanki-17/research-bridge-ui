import { Tag } from "@/components/data/Tag";

/** Marks text that an agent wrote about its own work, which nothing has checked. */
export function ReportedByAgent() {
  return <Tag tone="uncertain">Reported by the agent</Tag>;
}
