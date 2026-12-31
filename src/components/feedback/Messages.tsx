import type { ReactNode } from "react";
import styles from "./Messages.module.css";

export function Loading({ children }: { children: ReactNode }) {
  return (
    <p role="status" className={styles.quiet}>
      {children}
    </p>
  );
}

/** Nothing to show, a limit, or another thing worth knowing. */
export function Note({ children }: { children: ReactNode }) {
  return <p className={styles.quiet}>{children}</p>;
}

export function Warning({ children }: { children: ReactNode }) {
  return <p className={styles.warning}>{children}</p>;
}
