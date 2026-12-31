import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/components/cx";
import { Icon } from "@/components/icons/Icon";
import styles from "./AppShell.module.css";
import { type AreaId, FOOT, type Place, type PlaceGroup } from "./menus";
import { PlaceLink } from "./PlaceLink";
import { ProjectMenu } from "./ProjectMenu";
import { TopBar, type TopBarProps } from "./TopBar";

export type FrameData = {
  rail: Place[];
  area: AreaId;
  panel: { label: string; eyebrow?: string | undefined; title: string; groups: PlaceGroup[] };
  /** The address or id of the open place. */
  current: string;
  topBar: TopBarProps;
  /** News about the whole app, above the top bar. */
  banner?: ReactNode;
  className?: string | undefined;
};

/** The parts around every screen: the rail of areas, the side menu and the top bar. */
export function AppFrame({ data, children }: { data: FrameData; children: ReactNode }) {
  const { rail, area, panel, current, topBar, banner, className } = data;
  const link = (place: Place) => (
    <PlaceLink
      key={place.id}
      place={place}
      className={styles.railLink}
      countClass={styles.railCount}
      iconSize={18}
      current={place.id === area ? "true" : undefined}
    />
  );
  return (
    <div className={cx(styles.app, className)}>
      <nav className={`navd ${styles.rail}`} aria-label="Areas">
        <Link href="/" className={styles.logo} aria-label="Research Bridge, home">
          <Icon name="bridge" size={20} />
        </Link>
        {rail.filter((place) => !FOOT.includes(place.id as AreaId)).map(link)}
        <span className={styles.gap} />
        {rail.filter((place) => FOOT.includes(place.id as AreaId)).map(link)}
      </nav>
      <nav className={styles.panel} aria-label={panel.label}>
        <p className={styles.panelTitle}>
          {panel.eyebrow && <span className={styles.eyebrow}>{panel.eyebrow}</span>}
          {panel.title}
        </p>
        <ProjectMenu groups={panel.groups} path={current} />
      </nav>
      <div className={styles.column}>
        {banner}
        <TopBar {...topBar} />
        <main className={styles.work}>{children}</main>
      </div>
    </div>
  );
}
