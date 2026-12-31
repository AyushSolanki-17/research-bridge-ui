import Link from "next/link";
import { Fragment } from "react";
import { Icon } from "@/components/icons/Icon";
import styles from "./Trail.module.css";

export type TrailLink = { label: string; href: string };

/** Which decision this screen is, and the one after it. */
export function DecisionStrip(props: { index: number; total: number; next?: TrailLink }) {
  const { index, total, next } = props;
  return (
    <nav className={styles.strip} aria-label="Decisions waiting for me">
      <b>
        Decision {index} of {total}
      </b>
      <span className={styles.progress} aria-hidden="true">
        {Array.from({ length: total }, (_, place) => place + 1).map((step) => (
          <span key={step} className={step <= index ? styles.reached : undefined} />
        ))}
      </span>
      {next && (
        <span className={styles.next}>
          Next <Link href={next.href}>{next.label}</Link>
        </span>
      )}
    </nav>
  );
}

/** The goal and ticket that the open thing comes from. */
export function WhyStrip({ links }: { links: TrailLink[] }) {
  if (links.length === 0) return null;
  return (
    <nav className={styles.why} aria-label="Why this exists">
      <Icon name="commit" size={15} />
      <b>Why this exists</b>
      {links.map((link, index) => (
        <Fragment key={link.href + link.label}>
          {index > 0 && <Icon name="chevronRight" size={13} />}
          <Link href={link.href}>{link.label}</Link>
        </Fragment>
      ))}
    </nav>
  );
}
