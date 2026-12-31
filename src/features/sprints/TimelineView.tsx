import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { type Column, DataTable } from "@/components/ui/DataTable";
import { LoadedView } from "@/components/ui/LoadedView";
import { Note } from "@/components/ui/Messages";
import { PageHeader, Section } from "@/components/ui/Page";
import screen from "@/components/ui/screen.module.css";
import { formatDay } from "@/lib/dates";
import type { Loaded } from "@/lib/useLoaded";
import type { TimelineData, TimelineItem } from "./plan";
import { TimelineChart } from "./TimelineChart";

type TimelineViewProps = { data: Loaded<TimelineData>; onAddMilestone: () => void };

const KIND_WORDS = { sprint: "Sprint", milestone: "Milestone", deadline: "Paper deadline" };

const day = (value: string | null) => (value ? formatDay(value) : "Not set");

const COLUMNS: Column<TimelineItem>[] = [
  {
    heading: "What",
    cell: (item) => (
      <span className={screen.stacked}>
        {item.href ? <Link href={item.href}>{item.title}</Link> : <b>{item.title}</b>}
        <small>{KIND_WORDS[item.kind]}</small>
      </span>
    ),
  },
  { heading: "Start", cell: (item) => (item.kind === "sprint" ? day(item.start) : "") },
  { heading: "End", cell: (item) => day(item.end) },
  { heading: "Needs", cell: (item) => item.needs ?? "Nothing" },
];

/** Sprints, milestones and paper deadlines by date, as a picture and as a list. */
export function TimelineView({ data, onAddMilestone }: TimelineViewProps) {
  return (
    <>
      <PageHeader
        title="Timeline"
        actions={<Button onClick={onAddMilestone}>Add a milestone</Button>}
      />
      <LoadedView data={data} label="Loading the timeline…">
        {({ items, warning }) =>
          items.length === 0 ? (
            <Note>Nothing has a date yet. Give a sprint dates, or add a milestone.</Note>
          ) : (
            <>
              {warning && (
                <p role="status" className={`${screen.note} ${screen.warn}`}>
                  <strong>Little room before the deadline.</strong> {warning}
                </p>
              )}
              <TimelineChart items={items} />
              <Section title="As a list">
                <DataTable
                  label="Timeline as a list"
                  items={items}
                  columns={COLUMNS}
                  keyOf={(item) => item.id}
                />
              </Section>
            </>
          )
        }
      </LoadedView>
    </>
  );
}
