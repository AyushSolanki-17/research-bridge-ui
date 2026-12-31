import { Icon } from "@/components/icons/Icon";
import { SourceChip } from "@/components/records/SourceChip";
import { StateTag } from "@/components/records/StateTag";
import type { Evidence } from "./research";
import styles from "./research.module.css";

/** What a source says, in its own words, with the place to read it. */
export function Quote({ evidence }: { evidence: Evidence }) {
  return (
    <figure className={styles.quote}>
      <span className={styles.says}>
        <Icon name="quote" />
        Author states
      </span>
      <blockquote>{evidence.quote}</blockquote>
      <figcaption className={styles.line}>
        <SourceChip source={evidence.source} />
        {evidence.stance && <StateTag kind="proof" state={evidence.stance} />}
      </figcaption>
    </figure>
  );
}
