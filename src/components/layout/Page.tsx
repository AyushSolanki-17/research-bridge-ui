import Link from "next/link";
import { type ReactNode, useContext, useEffect, useRef } from "react";
import { cx } from "@/components/cx";
import { Icon, type IconName } from "@/components/icons/Icon";
import { FrameContext } from "./frameContext";
import styles from "./Page.module.css";
import { SidePanel } from "./SidePanel";

export type Crumb = { label: string; href?: string };

type PageHeaderProps = {
  title: string;
  crumbs?: Crumb[];
  /** Where this screen stands on a longer way, above the title. */
  way?: ReactNode;
  /** Short facts beside the title, such as a ticket number. */
  meta?: ReactNode;
  summary?: ReactNode;
  actions?: ReactNode;
};

/** The top of a screen. The heading takes the focus, so keyboard and screen readers start here. */
export function PageHeader(props: PageHeaderProps) {
  const { title, crumbs = [], way, meta, summary, actions } = props;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = `${title} - Research Bridge`;
  }, [title]);
  useEffect(() => heading.current?.focus(), []);
  // Inside the app's frame the path is in the top bar. Alone, it stays above the title.
  const frame = useContext(FrameContext);
  const path = JSON.stringify(crumbs);
  useEffect(() => {
    frame?.setCrumbs(JSON.parse(path));
    return () => frame?.setCrumbs([]);
  }, [frame, path]);

  return (
    <header className={styles.header}>
      {!frame && crumbs.length > 0 && (
        <nav className={styles.crumbs} aria-label="Path">
          {crumbs.map((crumb) => (
            <span key={crumb.label}>
              {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}
            </span>
          ))}
        </nav>
      )}
      {way}
      <div className={styles.titleRow}>
        <div className={styles.titleBlock}>
          <div className={styles.titleLine}>
            <h1 ref={heading} tabIndex={-1}>
              {title}
            </h1>
            {meta}
          </div>
          {summary && <p className={styles.summary}>{summary}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </header>
  );
}

/** The main column, with details on the right. They stack on a narrow screen. */
export function Split({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <div className={styles.split}>
      <div className={styles.main}>{children}</div>
      <SidePanel label="Details">{aside}</SidePanel>
    </div>
  );
}

type SectionProps = {
  title: string;
  icon?: IconName | undefined;
  /** Hides the heading from view and keeps it for screen readers. */
  isTitleHidden?: boolean;
  count?: number;
  actions?: ReactNode;
  tone?: "plain" | "needs";
  children: ReactNode;
};

/** A part of a screen, divided from the next by a thin line. */
export function Section(props: SectionProps) {
  const { title, icon, count, actions, tone = "plain", isTitleHidden = false, children } = props;
  return (
    <section className={cx(styles.section, tone === "needs" && styles.needs)} aria-label={title}>
      <div className={cx(styles.sectionTop, isTitleHidden && "visuallyHidden")}>
        <h2>
          {icon && (
            <span className={styles.headingIcon}>
              <Icon name={icon} size={15} />
            </span>
          )}
          {title}{" "}
          {count !== undefined && count > 0 && <span className={styles.count}>{count}</span>}
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
