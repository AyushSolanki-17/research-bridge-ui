import type { ReactNode } from "react";
import { cx } from "./cx";
import { Icon, type IconName } from "./Icon";
import styles from "./Tag.module.css";

export type Tone =
  "plain" | "blue" | "green" | "orange" | "red" | "waiting" | "solid" | "uncertain";

type TagProps = { tone?: Tone; icon?: IconName; children: ReactNode };

/** A status in words. Colour and icon only repeat what the words say. */
export function Tag({ tone = "plain", icon, children }: TagProps) {
  return (
    <span className={cx(styles.tag, styles[tone])}>
      {icon && <Icon name={icon} />}
      {children}
    </span>
  );
}
