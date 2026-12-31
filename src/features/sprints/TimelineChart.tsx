import { placeOf, type TimelineItem } from "./plan";
import styles from "./plan.module.css";

/** A picture of the dates. The list below it says the same, so this is hidden from readers. */
export function TimelineChart({ items }: { items: TimelineItem[] }) {
  const days = items.flatMap((item) => [item.start, item.end]).filter((day) => day !== null);
  days.sort();
  const [first] = days;
  const last = days.at(-1);
  if (!first || !last) return null;
  return (
    <div className={styles.chart} aria-hidden="true">
      <div className={styles.months}>
        {monthsBetween(first, last).map((month) => (
          <span key={month}>{month}</span>
        ))}
      </div>
      {items.map((item) => (
        <div key={item.id} className={styles.line}>
          <span>{item.title}</span>
          <span className={styles.track}>
            {item.end && <Mark item={item} end={item.end} first={first} last={last} />}
          </span>
        </div>
      ))}
    </div>
  );
}

type MarkProps = { item: TimelineItem; end: string; first: string; last: string };

function Mark({ item, end, first, last }: MarkProps) {
  const to = placeOf(end, first, last);
  if (item.kind !== "sprint" || !item.start) {
    return <span className={styles.point} style={{ left: `${to}%` }} />;
  }
  const from = placeOf(item.start, first, last);
  return <span className={styles.bar} style={{ left: `${from}%`, width: `${to - from}%` }} />;
}

function monthsBetween(first: string, last: string): string[] {
  const names: string[] = [];
  const month = new Date(`${first.slice(0, 7)}-01T00:00:00`);
  const end = new Date(`${last}T00:00:00`);
  while (month <= end) {
    names.push(month.toLocaleDateString(undefined, { month: "short" }));
    month.setMonth(month.getMonth() + 1);
  }
  return names;
}
