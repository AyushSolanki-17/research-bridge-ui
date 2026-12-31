import Link from "next/link";
import { KeyFacts } from "@/components/data/Rows";
import { Section } from "@/components/layout/Page";
import type { ActivityData } from "./activity";
import type { AgentPlaces } from "./agents";
import styles from "./agents.module.css";

export function ActivitySide({ log, places }: { log: ActivityData; places: AgentPlaces }) {
  const { read, reported, asked, refused } = log.today;
  return (
    <>
      <Section title="Today">
        <KeyFacts
          facts={[
            { name: "Read", value: read },
            { name: "Reported", value: reported },
            { name: "Asked", value: asked },
            { name: "Refused", value: refused },
          ]}
        />
      </Section>
      <Section title="Papers can carry hidden orders">
        <p>
          A paper or web page may contain text that tries to give an agent orders. We mark such text
          as content, but an agent can still be fooled.
        </p>
        <p className={styles.small}>So agents only suggest. You accept.</p>
      </Section>
      <Section title="Kept for">
        <p>{log.kept_days} days, without the text that was read.</p>
        {places.retention && <Link href={places.retention}>Change this</Link>}
      </Section>
    </>
  );
}
