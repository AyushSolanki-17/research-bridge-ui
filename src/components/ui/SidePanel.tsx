import type { ReactNode } from "react";
import styles from "./SidePanel.module.css";

/** Facts, history and links of the open thing, always on the right of the main work. */
export function SidePanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <aside className={styles.panel} aria-label={label}>
      {children}
    </aside>
  );
}
