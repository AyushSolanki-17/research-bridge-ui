import type { ReactNode } from "react";
import styles from "./DataTable.module.css";

export type Column<Item> = {
  heading: string;
  cell: (item: Item) => ReactNode;
  /** Keeps the heading for screen readers only, as over a column of buttons. */
  isHeadingHidden?: boolean;
};

type DataTableProps<Item> = {
  label: string;
  items: Item[];
  columns: Column<Item>[];
  keyOf: (item: Item) => string;
};

/** A table that scrolls sideways inside its box on a narrow screen. */
export function DataTable<Item>({ label, items, columns, keyOf }: DataTableProps<Item>) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable tables need keyboard access on narrow screens.
    <section className={styles.box} aria-label={label} tabIndex={0}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.heading} scope="col">
                <span className={column.isHeadingHidden ? "visuallyHidden" : undefined}>
                  {column.heading}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={keyOf(item)}>
              {columns.map((column) => (
                <td key={column.heading}>{column.cell(item)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
