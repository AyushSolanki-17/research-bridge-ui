import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./Tag.module.css";

export type Tone = "plain" | "blue" | "green" | "orange" | "red" | "waiting" | "solid";

/** A status in words. Colour only repeats what the words say. */
export function Tag({ tone = "plain", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cx(styles.tag, styles[tone])}>{children}</span>;
}
