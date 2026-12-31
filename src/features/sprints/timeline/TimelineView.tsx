"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { type Column, DataTable } from "@/components/data/DataTable";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Segmented } from "@/components/forms/Segmented";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Section } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import type { Loaded } from "@/core/api/useLoaded";
import { formatDay } from "@/core/dates";
import type { TimelineData, TimelineItem } from "../data/plan";
import type { Zoom } from "../data/timeline";
import { TimelineChart } from "./TimelineChart";

type TimelineViewProps = {
  data: Loaded<TimelineData>;
  onAddMilestone: () => void;
  onSeeOptions: () => void;
};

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

/** "December to March", from the first month that is shown to the last. */
function spanOf(items: TimelineItem[]): string {
  const days = items.flatMap((item) => [item.start, item.end]).filter((value) => value !== null);
  days.sort();
  const [first] = days;
  const last = days.at(-1);
  if (!first || !last) return "";
  const month = (value: string) =>
    new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { month: "long" });
  return `${month(first)} to ${month(last)}`;
}

/** Sprints, milestones and paper deadlines by date, as a picture and as a list. */
export function TimelineView({ data, onAddMilestone, onSeeOptions }: TimelineViewProps) {
  const [zoom, setZoom] = useState<Zoom>("month");
  const span = data.status === "ready" ? spanOf(data.value.items) : "";
  return (
    <>
      <PageHeader
        title="Timeline"
        summary={span || undefined}
        actions={
          <>
            <Segmented
              label="Zoom"
              chosen={zoom}
              items={[
                { id: "month", label: "Month" },
                { id: "week", label: "Week" },
              ]}
              onChoose={(id) => setZoom(id === "week" ? "week" : "month")}
            />
            <Button onClick={onAddMilestone}>
              <Icon name="plus" size={15} />
              Add a milestone
            </Button>
          </>
        }
      />
      <LoadedView data={data} label="Loading the timeline…">
        {({ items, warning }) =>
          items.length === 0 ? (
            <Note>Nothing has a date yet. Give a sprint dates, or add a milestone.</Note>
          ) : (
            <>
              {warning && <Warned warning={warning} onSeeOptions={onSeeOptions} />}
              <TimelineChart items={items} zoom={zoom} />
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

function Warned({ warning, onSeeOptions }: { warning: string; onSeeOptions: () => void }) {
  return (
    <div role="status" className={`${screen.note} ${screen.warn}`}>
      <Icon name="warning" />
      <p>
        <strong>Little room before the deadline.</strong> {warning}
      </p>
      <Button size="small" onClick={onSeeOptions}>
        See options
      </Button>
    </div>
  );
}
