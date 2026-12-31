import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { Icon } from "@/components/icons/Icon";
import type { Crumb } from "@/components/layout/Page";
import styles from "./TopBar.module.css";

export type TopBarProps = {
  crumbs: Crumb[];
  createHref: string;
  /** The organization that is open. Without one, the app runs for one person on this computer. */
  organization?: { initial: string; name: string } | undefined;
  account?: { initials: string; name: string; notices: number } | undefined;
  running?: number | undefined;
};

/** Where I am, search, create, what is running and who I am. */
export function TopBar(props: TopBarProps) {
  const { crumbs, createHref, organization, account, running } = props;
  return (
    <header className={styles.bar}>
      <nav aria-label="Where I am" className={styles.path}>
        <Where organization={organization} />
        {crumbs.map((crumb) => (
          <span key={crumb.label} className={styles.crumb}>
            {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}
          </span>
        ))}
      </nav>
      <span className={styles.search} aria-disabled="true" title="Not built yet">
        <Icon name="search" size={15} />
        <span>Search everything</span>
        <kbd>⌘K</kbd>
      </span>
      <ButtonLink href={createHref}>
        <Icon name="plus" size={16} />
        Create
      </ButtonLink>
      {running !== undefined && (
        <span className={styles.quiet} title="Not built yet" aria-disabled="true">
          <Icon name="loader" size={15} />
          {running} running
        </span>
      )}
      {account && <Account {...account} />}
    </header>
  );
}

function Where({ organization }: Pick<TopBarProps, "organization">) {
  if (!organization) {
    return (
      <span className={styles.where}>
        <Icon name="laptop" size={15} />
        On this computer
      </span>
    );
  }
  return (
    <span className={styles.where}>
      <span className={styles.avatar} aria-hidden="true">
        {organization.initial}
      </span>
      {organization.name}
      <Icon name="chevrons" size={13} />
    </span>
  );
}

function Account({ initials, name, notices }: NonNullable<TopBarProps["account"]>) {
  return (
    <>
      <span
        className={styles.bell}
        role="img"
        aria-label={`Notifications, ${notices} new. Not built yet`}
      >
        <Icon name="bell" size={16} />
        {notices > 0 && <span className={styles.dot} />}
      </span>
      <span className={`${styles.avatar} ${styles.big}`} role="img" aria-label={`Profile, ${name}`}>
        {initials}
      </span>
    </>
  );
}
