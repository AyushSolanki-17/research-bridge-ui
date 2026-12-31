"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { LoadedView } from "@/components/ui/LoadedView";
import { PageHeader, Split } from "@/components/ui/Page";
import { formatDay } from "@/lib/dates";
import type { Loaded } from "@/lib/useLoaded";
import { describeWaiting, greeting } from "./summary";
import { Decisions } from "./TodayDecisions";
import { TodayAside, TodayLists, Welcome } from "./TodayParts";
import type { Area, TodayData } from "./today";
import styles from "./today.module.css";

type TodayViewProps = {
  data: Loaded<TodayData>;
  onAnswer: (decisionId: string, optionId: string) => void;
  now?: Date;
};

const FILTERS: [value: Area | "", label: string][] = [
  ["", "All"],
  ["research", "Research"],
  ["engineering", "Engineering"],
];

/** The home page with every decision that waits, first one first. */
export function TodayView({ data, onAnswer, now = new Date() }: TodayViewProps) {
  return (
    <LoadedView data={data} label="Loading today…">
      {(today) => <Today today={today} onAnswer={onAnswer} now={now} />}
    </LoadedView>
  );
}

type TodayProps = { today: TodayData; onAnswer: TodayViewProps["onAnswer"]; now: Date };

function Today({ today, onAnswer, now }: TodayProps) {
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
          <fieldset className={styles.areas}>
            <legend>Show</legend>
            {FILTERS.map(([value, label]) => (
              <Button
                key={label}
                size="small"
                variant={value === area ? "primary" : "default"}
                aria-pressed={value === area}
                onClick={() => setArea(value)}
              >
                {label}
              </Button>
            ))}
          </fieldset>
        }
      />
      <Split aside={<TodayAside today={today} />}>
        <Decisions decisions={shown} onAnswer={onAnswer} />
        <TodayLists today={today} />
      </Split>
    </>
  );
}
