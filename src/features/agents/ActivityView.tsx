import Link from "next/link";
import { Button } from "@/components/actions/Button";
import { type Column, DataTable } from "@/components/data/DataTable";
import { Tag, type Tone } from "@/components/data/Tag";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Icon, type IconName } from "@/components/icons/Icon";
import { PageHeader, Split } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/useLoaded";
import { ActivityFilterBar } from "./ActivityFilterBar";
import { ActivitySide } from "./ActivitySide";
import type { Activity, ActivityData, ActivityFilters, ActivityResult } from "./activity";
import type { AgentPlaces } from "./agents";
import styles from "./agents.module.css";

export type ActivityActions = {
  onFilter: (filters: ActivityFilters) => void;
  onPage: (offset: number) => void;
  onExport: () => void;
};

type ActivityViewProps = ActivityActions & {
  data: Loaded<ActivityData>;
  filters: ActivityFilters;
  places: AgentPlaces;
};

/** The log of agent calls, newest first, as the server returns them. */
export function ActivityView({ data, filters, places, ...actions }: ActivityViewProps) {
  return (
    <>
      <PageHeader
        title="Activity log"
        crumbs={[{ label: "Agents" }, { label: "Activity log" }]}
        summary="Every time an agent read or changed something here"
        actions={
          <Button onClick={actions.onExport}>
            <Icon name="download" size={15} />
            Export
          </Button>
        }
      />
      <LoadedView data={data} label="Loading the log…">
        {(log) => (
          <Split aside={<ActivitySide log={log} places={places} />}>
            <ActivityFilterBar log={log} filters={filters} onFilter={actions.onFilter} />
            <Entries log={log} onPage={actions.onPage} />
          </Split>
        )}
      </LoadedView>
    </>
  );
}

const RESULTS: Record<ActivityResult, [word: string, icon: IconName, tone: Tone]> = {
  saved: ["Saved", "check", "green"],
  sent: ["Sent", "send", "plain"],
  waiting: ["Waits for you", "hourglass", "orange"],
  needs_review: ["Needs review", "eye", "plain"],
  refused: ["Refused", "circleStop", "red"],
};

function result(entry: Activity) {
  const [word, icon, tone] = RESULTS[entry.result];
  return (
    <Tag tone={tone} icon={icon}>
      {entry.reason ? `${word}: ${entry.reason}` : word}
    </Tag>
  );
}

const COLUMNS: Column<Activity>[] = [
  {
    heading: "When",
    cell: (entry) =>
      new Date(entry.at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }),
  },
  { heading: "Agent", cell: (entry) => entry.agent },
  {
    heading: "What it did",
    cell: (entry) => (
      <span className={styles.stacked}>
        <span>{entry.action}</span>
        <small>
          <code>{entry.tool}</code>
        </small>
      </span>
    ),
  },
  { heading: "On", cell: (entry) => <Link href={entry.target.href}>{entry.target.label}</Link> },
  { heading: "Result", cell: result },
];

function Entries({ log, onPage }: { log: ActivityData; onPage: (offset: number) => void }) {
  if (log.entries.length === 0) return <Note>No agent call matches.</Note>;
  const last = log.offset + log.entries.length;
  return (
    <>
      <DataTable
        label="Agent calls"
        items={log.entries}
        columns={COLUMNS}
        keyOf={(entry) => entry.id}
      />
      <div className={styles.filters}>
        <span className={styles.small}>{`${log.offset + 1} to ${last} of ${log.total}`}</span>
        <span className={styles.total}>
          <Button
            size="small"
            disabled={log.offset === 0}
            onClick={() => onPage(Math.max(0, log.offset - log.page_size))}
          >
            Previous
          </Button>
          <Button size="small" disabled={last >= log.total} onClick={() => onPage(last)}>
            Next
          </Button>
        </span>
      </div>
    </>
  );
}
