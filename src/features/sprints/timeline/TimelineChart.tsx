import { cx } from "@/components/cx";
import { Icon } from "@/components/icons/Icon";
import { STATE_LOOKS } from "@/components/records/states";
import { placeOf, type TimelineItem } from "../data/plan";
import { headingsBetween, type Zoom } from "../data/timeline";
import styles from "../plan.module.css";

type Range = { first: string; last: string };

/** A picture of the dates. The list below it says the same, so this is hidden from readers. */
export function TimelineChart({ items, zoom }: { items: TimelineItem[]; zoom: Zoom }) {
  const days = items.flatMap((item) => [item.start, item.end]).filter((day) => day !== null);
  days.sort();
  const [first] = days;
  const last = days.at(-1);
  if (!first || !last) return null;
  const range = { first, last };
  const points = items.filter((item) => item.kind !== "sprint");
  return (
    <div className={styles.scroll} aria-hidden="true">
      <div className={cx(styles.chart, zoom === "week" && styles.weeks)}>
        <div className={styles.line}>
          <span />
          <span className={styles.months}>
            {headingsBetween(first, last, zoom).map((heading) => (
              <span key={heading.day} style={{ flexGrow: heading.days }}>
                {heading.label}
              </span>
            ))}
          </span>
        </div>
        <div className={styles.line}>
          <b>Milestones</b>
          <span className={styles.track}>
            {points.map((item) => (
              <Point key={item.id} item={item} {...range} />
            ))}
          </span>
        </div>
        {items
          .filter((item) => item.kind === "sprint")
          .map((item) => (
            <div key={item.id} className={styles.line}>
              <span>{item.title}</span>
              <span className={styles.track}>
                <Bar item={item} {...range} />
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}

function Point({ item, first, last }: { item: TimelineItem } & Range) {
  if (!item.end) return null;
  const at = placeOf(item.end, first, last);
  // Past the middle the words stand on the left, so they stay inside the picture.
  const side = at > 60 ? { right: `${100 - at}%` } : { left: `${at}%` };
  return (
    <span className={cx(styles.point, at > 60 && styles.before)} style={side}>
      <Icon name="diamond" size={13} />
      {item.title}
    </span>
  );
}

function Bar({ item, first, last }: { item: TimelineItem } & Range) {
  if (!item.start || !item.end) return null;
  const from = placeOf(item.start, first, last);
  const width = placeOf(item.end, first, last) - from;
  return (
    <span
      className={cx(styles.bar, item.state && styles[item.state])}
      style={{ left: `${from}%`, width: `${width}%` }}
    >
      {item.state && STATE_LOOKS.sprint[item.state][0]}
    </span>
  );
}
