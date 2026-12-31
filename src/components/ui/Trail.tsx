import Link from "next/link";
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
      <b>Why this exists</b>
      {links.map((link) => (
        <Link key={link.href + link.label} href={link.href}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
