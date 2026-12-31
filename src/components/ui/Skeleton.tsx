import { useEffect, useState } from "react";
import styles from "./Skeleton.module.css";

const SLOW_AFTER_MS = 5000;

type SkeletonProps = {
  /** What loads, such as "Loading 47 papers…". */
  label: string;
  rows?: number;
  /** What we wait for, shown when loading takes long. */
  slowNote?: string;
};

/** Keeps the shape of the page while it loads. */
export function Skeleton({ label, rows = 3, slowNote }: SkeletonProps) {
  const [isSlow, setIsSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status" className={styles.skeleton}>
      <p>{label}</p>
      {isSlow && slowNote && <p>{slowNote}</p>}
      {Array.from({ length: rows }, (_, row) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the bars are all alike and never move
        <div key={row} className={styles.row} aria-hidden="true">
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}
