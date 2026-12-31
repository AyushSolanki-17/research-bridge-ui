"use client";

import { useState } from "react";
import { LoadedView } from "@/components/ui/LoadedView";
import { PageHeader, Split } from "@/components/ui/Page";
import { Segmented } from "@/components/ui/Segmented";
import { formatDay } from "@/lib/dates";
import type { Loaded } from "@/lib/useLoaded";
import { describeWaiting, greeting } from "./summary";
import { type Answered, Decisions } from "./TodayDecisions";
import { TodayAside, TodayLists, Welcome } from "./TodayParts";
import type { Area, TodayData } from "./today";

type TodayViewProps = {
  data: Loaded<TodayData>;
  onAnswer: (decisionId: string, optionId: string) => void;
  answered?: Answered | undefined;
  now?: Date;
};

const FILTERS: [value: Area | "", label: string][] = [
  ["", "All"],
  ["research", "Research"],
  ["engineering", "Engineering"],
];

/** The home page with every decision that waits, first one first. */
export function TodayView({ data, onAnswer, answered, now = new Date() }: TodayViewProps) {
  return (
    <LoadedView data={data} label="Loading today…">
      {(today) => <Today today={today} onAnswer={onAnswer} answered={answered} now={now} />}
    </LoadedView>
  );
}

type TodayProps = Omit<TodayViewProps, "data" | "now"> & { today: TodayData; now: Date };

function Today({ today, onAnswer, answered, now }: TodayProps) {
  const [area, setArea] = useState<Area | "">("");
  if (!today.has_projects) return <Welcome name={today.name} />;
  const shown = today.decisions.filter((item) => !area || item.area === area);
  const date = formatDay(now.toLocaleDateString("sv-SE"));
  return (
    <>
      <PageHeader
        title={`${greeting(now)}, ${today.name}`}
        summary={`${date} · ${describeWaiting(today.decisions.length)}`}
        actions={
          <Segmented
            label="Show"
            chosen={area}
            items={FILTERS.map(([id, label]) => ({ id, label }))}
            onChoose={(id) => setArea(FILTERS.find(([value]) => value === id)?.[0] ?? "")}
          />
        }
      />
      <Split aside={<TodayAside today={today} />}>
        <Decisions decisions={shown} onAnswer={onAnswer} answered={answered} />
        <TodayLists today={today} />
      </Split>
    </>
  );
}
