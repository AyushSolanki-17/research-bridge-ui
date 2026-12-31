import type { ReactNode } from "react";
import styles from "./Preview.module.css";

/** A preview page: a heading and its samples. Used only by pages that exist while developing. */
export function PreviewPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.page}>
      <h1>{title}</h1>
      {children}
    </div>
  );
}

/** One sample, in the light and in the dark colours. */
export function Sample({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.sample} aria-label={title}>
      <h2>{title}</h2>
      <div className={styles.pair}>
        {(["light", "dark"] as const).map((mode) => (
          <div key={mode} className={`${mode} ${styles.frame}`}>
            <p className={styles.mode}>{mode === "light" ? "Light" : "Dark"}</p>
            {children}
          </div>
        ))}
      </div>
    </section>
  );
}
