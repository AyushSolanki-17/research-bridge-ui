import type { ReactNode } from "react";
import styles from "./Rows.module.css";

/** A list divided by thin lines. */
export function Rows({ children }: { children: ReactNode }) {
  return <ul className={styles.rows}>{children}</ul>;
}

type RowProps = {
  title: ReactNode;
  detail?: ReactNode;
  /** Marks and buttons at the end of the row. */
  end?: ReactNode;
};

export function Row({ title, detail, end }: RowProps) {
  return (
    <li className={styles.row}>
      <div className={styles.body}>
        <div className={styles.title}>{title}</div>
        {detail && <div className={styles.detail}>{detail}</div>}
      </div>
      {end && <div className={styles.end}>{end}</div>}
    </li>
  );
}

type Fact = { name: string; value: ReactNode };

/** Names and values, side by side. */
export function KeyFacts({ facts }: { facts: Fact[] }) {
  return (
    <dl className={styles.facts}>
      {facts.map((fact) => (
        <div key={fact.name}>
          <dt>{fact.name}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
