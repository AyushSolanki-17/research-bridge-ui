import Link from "next/link";
import styles from "./Segmented.module.css";

export type Segment = { id: string; label: string; href?: string | undefined };

type SegmentedProps = {
  label: string;
  items: Segment[];
  chosen: string;
  onChoose?: (id: string) => void;
};

/** A few views of one thing, side by side. An item with an address is a link to it. */
export function Segmented({ label, items, chosen, onChoose }: SegmentedProps) {
  return (
    <fieldset className={styles.segmented}>
      <legend className="visuallyHidden">{label}</legend>
      {items.map((item) =>
        item.href ? (
          <Link
            key={item.id}
            href={item.href}
            className={styles.item}
            aria-current={item.id === chosen ? "page" : undefined}
          >
            {item.label}
          </Link>
        ) : (
          <button
            key={item.id}
            type="button"
            className={styles.item}
            aria-pressed={item.id === chosen}
            onClick={() => onChoose?.(item.id)}
          >
            {item.label}
          </button>
        ),
      )}
    </fieldset>
  );
}
