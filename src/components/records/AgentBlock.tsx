import type { ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import styles from "./AgentBlock.module.css";

/** Which agent speaks on this screen: a picture, its name over its model, and what goes with it. */
export function AgentBlock(props: { name: string; model: string; children?: ReactNode }) {
  const { name, model, children } = props;
  return (
    <span className={styles.block}>
      <span className={styles.picture} aria-hidden="true">
        <Icon name="agent" size={18} />
      </span>
      <span className={styles.words}>
        <b>{name}</b>
        <small>{model}</small>
      </span>
      {children}
    </span>
  );
}
