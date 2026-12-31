import { FilterMenu } from "@/components/actions/FilterMenu";
import type { ActivityData, ActivityFilters } from "./activity";
import styles from "./agents.module.css";

const RESULT_OPTIONS = [
  { value: "saved", label: "Saved" },
  { value: "sent", label: "Sent" },
  { value: "waiting", label: "Waits for you" },
  { value: "needs_review", label: "Needs review" },
  { value: "refused", label: "Refused" },
];

type ActivityFilterBarProps = {
  log: ActivityData;
  filters: ActivityFilters;
  onFilter: (filters: ActivityFilters) => void;
};

/** The server filters the log, because only a page of it is here. */
export function ActivityFilterBar({ log, filters, onFilter }: ActivityFilterBarProps) {
  const named = (values: string[]) => values.map((value) => ({ value, label: value }));
  const menus = [
    { key: "agent", label: "Agent", options: named(log.agents) },
    { key: "kind", label: "Kind", options: named(log.kinds) },
    { key: "project", label: "Project", options: named(log.projects) },
    { key: "result", label: "Result", options: RESULT_OPTIONS },
  ] as const;
  return (
    <div className={styles.filters}>
      {menus.map((menu) => (
        <FilterMenu
          key={menu.key}
          name={menu.label}
          chosen={filters[menu.key] || undefined}
          choices={[...menu.options]}
          onChoose={(value) => onFilter({ ...filters, [menu.key]: value ?? "" })}
        />
      ))}
      <span className={styles.total}>{log.calls_today} calls today</span>
    </div>
  );
}
