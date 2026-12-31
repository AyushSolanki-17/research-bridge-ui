import type { ReactNode } from "react";
import { Button } from "@/components/actions/Button";
import styles from "./Bars.module.css";

type FilterBarProps = {
  /** `FilterMenu`, `SelectField` or `Choice` parts. */
  children: ReactNode;
  /** How much is shown, such as "3 of 12 tasks". It is read out when a filter changes it. */
  count?: ReactNode;
};

/** The filters above a list. */
export function FilterBar({ children, count }: FilterBarProps) {
  return (
    <div className={styles.bar}>
      {children}
      {count && (
        <span className={styles.count} role="status">
          {count}
        </span>
      )}
    </div>
  );
}

type PagingProps = {
  /** How many entries come before this page. */
  offset: number;
  pageSize: number;
  total: number;
  /** Gets the offset of the page to open. */
  onPage: (offset: number) => void;
};

/** Below a list that the server sends in pages. */
export function Paging({ offset, pageSize, total, onPage }: PagingProps) {
  const last = Math.min(offset + pageSize, total);
  return (
    <div className={styles.bar}>
      <span className={styles.shown}>{`${offset + 1} to ${last} of ${total}`}</span>
      <span className={styles.paging}>
        <Button
          size="small"
          disabled={offset === 0}
          onClick={() => onPage(Math.max(0, offset - pageSize))}
        >
          Previous
        </Button>
        <Button size="small" disabled={last >= total} onClick={() => onPage(last)}>
          Next
        </Button>
      </span>
    </div>
  );
}

/** Buttons that stand beside each other, and below each other when there is no room. */
export function ButtonRow({ children }: { children: ReactNode }) {
  return <div className={styles.buttons}>{children}</div>;
}
